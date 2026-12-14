const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const PORT = Number(process.env.PORT) || 3001;
const HOST = process.env.HOST || '127.0.0.1';
const ROLES = ['super_admin', 'admin', 'user'];
const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const TOKEN_LIFETIME_MS = 7 * ONE_DAY_MS;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILED_LOGINS = 10;
const MAX_FILES_PER_UPLOAD = 20;

const AUTH_SECRET = process.env.AUTH_SECRET || crypto.randomBytes(32).toString('hex');
if (!process.env.AUTH_SECRET) {
    console.warn('AUTH_SECRET is not set: using a temporary secret (sessions end on restart).');
}

const uploadsDir = process.env.UPLOADS_DIR || path.join(__dirname, 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

const app = express();
app.set('trust proxy', 'loopback');
app.use(cors(process.env.CORS_ORIGIN ? { origin: process.env.CORS_ORIGIN.split(',') } : undefined));
app.use(express.json());
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});
app.use('/uploads', express.static(uploadsDir));

const pool = new Pool({ database: process.env.PGDATABASE || 'makwanpur' });

const createTables = async () => {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS locations (
            id SERIAL PRIMARY KEY,
            name VARCHAR(255) UNIQUE NOT NULL,
            lat DOUBLE PRECISION NOT NULL,
            lng DOUBLE PRECISION NOT NULL
        )
    `);
    await pool.query(`
        CREATE TABLE IF NOT EXISTS categories (
            id SERIAL PRIMARY KEY,
            location_id INTEGER REFERENCES locations(id) ON DELETE CASCADE,
            title VARCHAR(255) NOT NULL,
            is_general BOOLEAN DEFAULT false,
            sort_order INT DEFAULT 0
        )
    `);
    await pool.query(`
        CREATE TABLE IF NOT EXISTS content (
            id SERIAL PRIMARY KEY,
            category_id INTEGER REFERENCES categories(id) ON DELETE CASCADE,
            title VARCHAR(255) NOT NULL,
            description TEXT,
            type VARCHAR(50) NOT NULL DEFAULT 'video',
            file_url TEXT,
            sort_order INT DEFAULT 0
        )
    `);
    await pool.query(`
        CREATE TABLE IF NOT EXISTS users (
            id SERIAL PRIMARY KEY,
            username VARCHAR(100) UNIQUE NOT NULL,
            password_hash VARCHAR(255) NOT NULL,
            role VARCHAR(50) NOT NULL DEFAULT 'user'
        )
    `);
};

createTables()
    .then(() => console.log('Connected to PostgreSQL; tables are ready.'))
    .catch((err) => console.error('Database setup failed:', err));

const upload = multer({
    storage: multer.diskStorage({
        destination: (req, file, cb) => cb(null, uploadsDir),
        filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
    }),
});

const hashPassword = (password) => {
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(password, salt, 64).toString('hex');
    return `scrypt$${salt}$${hash}`;
};

const isScryptHash = (stored) => stored.startsWith('scrypt$');

const safeEqual = (a, b) => {
    const bufferA = Buffer.from(a);
    const bufferB = Buffer.from(b);
    return bufferA.length === bufferB.length && crypto.timingSafeEqual(bufferA, bufferB);
};

const verifyPassword = (password, stored) => {
    if (isScryptHash(stored)) {
        const [, salt, hash] = stored.split('$');
        return safeEqual(crypto.scryptSync(password, salt, 64).toString('hex'), hash);
    }
    const legacySha256 = crypto.createHash('sha256').update(password).digest('hex');
    return safeEqual(legacySha256, stored);
};

const sign = (data) => crypto.createHmac('sha256', AUTH_SECRET).update(data).digest('base64url');

const createToken = (userId) => {
    const payload = Buffer.from(JSON.stringify({ uid: userId, exp: Date.now() + TOKEN_LIFETIME_MS })).toString('base64url');
    return `${payload}.${sign(payload)}`;
};

const readToken = (token) => {
    const [payload, signature] = (token || '').split('.');
    if (!payload || !signature || !safeEqual(sign(payload), signature)) {
        return null;
    }
    try {
        const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
        return data.exp > Date.now() ? data : null;
    } catch {
        return null;
    }
};

const route = (handler) => async (req, res, next) => {
    try {
        await handler(req, res, next);
    } catch (err) {
        console.error(`[${req.method} ${req.url}]`, err);
        res.status(500).json({ error: err.message });
    }
};

const requireRole = (allowedRoles, deniedMessage) => route(async (req, res, next) => {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : '';
    const session = readToken(token);
    if (!session) {
        return res.status(401).json({ error: 'Please log in again.' });
    }

    const result = await pool.query('SELECT id, username, role FROM users WHERE id = $1', [session.uid]);
    const user = result.rows[0];
    if (!user) {
        return res.status(401).json({ error: 'Please log in again.' });
    }
    if (!allowedRoles.includes(user.role)) {
        return res.status(403).json({ error: deniedMessage });
    }

    req.user = user;
    next();
});

const requireSuperAdmin = requireRole(['super_admin'], 'Access Denied. Super Admin access required.');
const requireAdmin = requireRole(['admin', 'super_admin'], 'Access Denied. Admin access required.');

const failedLogins = new Map();

const recentFailures = (ip) => {
    const now = Date.now();
    return (failedLogins.get(ip) || []).filter((time) => now - time < LOGIN_WINDOW_MS);
};

setInterval(() => {
    for (const ip of failedLogins.keys()) {
        if (recentFailures(ip).length === 0) {
            failedLogins.delete(ip);
        }
    }
}, LOGIN_WINDOW_MS).unref();

const isSameUser = (req) => String(req.user.id) === String(req.params.id);

const saveSortOrder = async (table, orders) => {
    for (const { id, sort_order } of orders) {
        await pool.query(`UPDATE ${table} SET sort_order = $1 WHERE id = $2`, [sort_order, id]);
    }
};

app.get('/', (req, res) => {
    res.send('Makwanpur Admin PostgreSQL API is running!');
});

app.post('/api/auth/login', route(async (req, res) => {
    const { username, password } = req.body || {};
    const failures = recentFailures(req.ip);

    if (failures.length >= MAX_FAILED_LOGINS) {
        return res.status(429).json({ error: 'Too many failed attempts. Try again in 15 minutes.' });
    }
    if (typeof username !== 'string' || typeof password !== 'string') {
        return res.status(400).json({ error: 'Username and password are required' });
    }

    const result = await pool.query(
        'SELECT id, username, role, password_hash FROM users WHERE username = $1',
        [username]
    );
    const user = result.rows[0];

    if (!user || !verifyPassword(password, user.password_hash)) {
        failedLogins.set(req.ip, [...failures, Date.now()]);
        return res.status(401).json({ error: 'Invalid username or password' });
    }

    failedLogins.delete(req.ip);
    if (!isScryptHash(user.password_hash)) {
        await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [hashPassword(password), user.id]);
    }

    res.json({ id: user.id, username: user.username, role: user.role, token: createToken(user.id) });
}));

app.get('/api/users', requireSuperAdmin, route(async (req, res) => {
    const result = await pool.query('SELECT id, username, role FROM users ORDER BY username ASC');
    res.json(result.rows);
}));

app.post('/api/users', requireSuperAdmin, route(async (req, res) => {
    const { username, password, role } = req.body || {};
    const validUsername = typeof username === 'string' && username.trim();
    const validPassword = typeof password === 'string' && password.length >= 8;

    if (!validUsername || !validPassword) {
        return res.status(400).json({ error: 'Username is required and the password must be at least 8 characters' });
    }
    if (!ROLES.includes(role)) {
        return res.status(400).json({ error: 'Invalid role' });
    }

    const result = await pool.query(
        'INSERT INTO users (username, password_hash, role) VALUES ($1, $2, $3) RETURNING id, username, role',
        [username.trim(), hashPassword(password), role]
    );
    res.json(result.rows[0]);
}));

app.put('/api/users/:id/role', requireSuperAdmin, route(async (req, res) => {
    const { role } = req.body || {};
    if (!ROLES.includes(role)) {
        return res.status(400).json({ error: 'Invalid role' });
    }
    if (isSameUser(req) && role !== 'super_admin') {
        return res.status(400).json({ error: 'You cannot remove your own Super Admin role' });
    }

    const result = await pool.query(
        'UPDATE users SET role = $1 WHERE id = $2 RETURNING id, username, role',
        [role, req.params.id]
    );
    res.json(result.rows[0]);
}));

app.delete('/api/users/:id', requireSuperAdmin, route(async (req, res) => {
    if (isSameUser(req)) {
        return res.status(400).json({ error: 'You cannot delete your own account' });
    }
    await pool.query('DELETE FROM users WHERE id = $1', [req.params.id]);
    res.json({ success: true });
}));

app.get('/api/locations', route(async (req, res) => {
    const result = await pool.query('SELECT * FROM locations');
    res.json(result.rows);
}));

app.post('/api/locations', requireAdmin, route(async (req, res) => {
    const { name, lat, lng } = req.body;
    const result = await pool.query(
        'INSERT INTO locations (name, lat, lng) VALUES ($1, $2, $3) RETURNING *',
        [name, lat, lng]
    );
    res.json(result.rows[0]);
}));

app.delete('/api/locations/:id', requireSuperAdmin, route(async (req, res) => {
    await pool.query('DELETE FROM locations WHERE id = $1', [req.params.id]);
    res.json({ success: true, message: 'Location deleted successfully' });
}));

app.get('/api/categories/general', route(async (req, res) => {
    const result = await pool.query(
        'SELECT * FROM categories WHERE is_general = true ORDER BY sort_order ASC, id ASC'
    );
    res.json(result.rows);
}));

app.get('/api/categories/location/:locationId', route(async (req, res) => {
    const result = await pool.query(
        'SELECT * FROM categories WHERE location_id = $1 AND is_general = false ORDER BY sort_order ASC, id ASC',
        [req.params.locationId]
    );
    res.json(result.rows);
}));

app.post('/api/categories', requireAdmin, route(async (req, res) => {
    const { location_id, title, is_general } = req.body;
    const highest = await pool.query('SELECT COALESCE(MAX(sort_order), 0) AS max_order FROM categories');
    const nextOrder = highest.rows[0].max_order + 1;

    const result = await pool.query(
        'INSERT INTO categories (location_id, title, is_general, sort_order) VALUES ($1, $2, $3, $4) RETURNING *',
        [location_id || null, title, is_general || false, nextOrder]
    );
    res.json(result.rows[0]);
}));

app.put('/api/categories/reorder', requireAdmin, route(async (req, res) => {
    await saveSortOrder('categories', req.body.orders);
    res.json({ success: true });
}));

app.delete('/api/categories/:id', requireAdmin, route(async (req, res) => {
    await pool.query('DELETE FROM categories WHERE id = $1', [req.params.id]);
    res.json({ success: true, message: 'Category deleted successfully' });
}));

app.get('/api/content/:categoryId', route(async (req, res) => {
    const categoryResult = await pool.query('SELECT * FROM categories WHERE id = $1', [req.params.categoryId]);
    const category = categoryResult.rows[0];
    if (!category) {
        return res.json([]);
    }

    if (!category.is_general) {
        const result = await pool.query(
            'SELECT * FROM content WHERE category_id = $1 ORDER BY sort_order ASC, id ASC',
            [category.id]
        );
        return res.json(result.rows);
    }

    const result = await pool.query(
        `SELECT content.*, locations.name AS location_name
         FROM content
         JOIN categories ON content.category_id = categories.id
         LEFT JOIN locations ON categories.location_id = locations.id
         WHERE LOWER(categories.title) = LOWER($1)
         ORDER BY content.sort_order ASC, content.id ASC`,
        [category.title]
    );
    res.json(result.rows);
}));

app.put('/api/content/reorder', requireAdmin, route(async (req, res) => {
    await saveSortOrder('content', req.body.orders);
    res.json({ success: true });
}));

app.post('/api/content/upload', requireAdmin, upload.array('file', MAX_FILES_PER_UPLOAD), route(async (req, res) => {
    const { category_id, title, description, type } = req.body;
    const files = req.files || [];
    if (files.length === 0) {
        return res.status(400).json({ error: 'No file provided!' });
    }

    const urls = files.map((file) => `/uploads/${file.filename}`);
    const fileUrl = type === 'gallery' ? JSON.stringify(urls) : urls[0];

    const result = await pool.query(
        'INSERT INTO content (category_id, title, description, type, file_url) VALUES ($1, $2, $3, $4, $5) RETURNING *',
        [category_id, title, description, type || 'video', fileUrl]
    );
    res.json(result.rows[0]);
}));

app.put('/api/content/:id', requireAdmin, route(async (req, res) => {
    const { title, description } = req.body;
    const result = await pool.query(
        'UPDATE content SET title = $1, description = $2 WHERE id = $3 RETURNING *',
        [title, description, req.params.id]
    );
    res.json(result.rows[0]);
}));

app.delete('/api/content/:id', requireAdmin, route(async (req, res) => {
    await pool.query('DELETE FROM content WHERE id = $1', [req.params.id]);
    res.json({ success: true, message: 'Content deleted successfully' });
}));

app.listen(PORT, HOST, () => {
    console.log(`Server is running on http://${HOST}:${PORT}`);
});
