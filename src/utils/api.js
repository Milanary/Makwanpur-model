import { getStoredUser, clearStoredUser } from './storedUser';

export const API_ORIGIN = import.meta.env.VITE_API_ORIGIN ?? 'http://localhost:3001';
const BASE_URL = `${API_ORIGIN}/api`;

export const fileUrl = (path) => `${API_ORIGIN}${path}`;

const handleResponse = async (res) => {
    const isLoginRequest = res.url.endsWith('/auth/login');
    if (res.status === 401 && !isLoginRequest) {
        clearStoredUser();
        window.location.reload();
    }

    if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || body.message || 'Request failed');
    }

    return res.json();
};

const request = async (path, { method = 'GET', json, formData } = {}) => {
    const headers = {};
    const user = getStoredUser();
    if (user) {
        headers.Authorization = `Bearer ${user.token}`;
    }

    let body;
    if (json !== undefined) {
        headers['Content-Type'] = 'application/json';
        body = JSON.stringify(json);
    } else if (formData) {
        body = formData;
    }

    const res = await fetch(`${BASE_URL}${path}`, { method, headers, body });
    return handleResponse(res);
};

export const loginUser = (username, password) =>
    request('/auth/login', { method: 'POST', json: { username, password } });

export const fetchUsers = () => request('/users');
export const createUser = (userData) => request('/users', { method: 'POST', json: userData });
export const updateUserRole = (id, role) => request(`/users/${id}/role`, { method: 'PUT', json: { role } });
export const deleteUser = (id) => request(`/users/${id}`, { method: 'DELETE' });

export const fetchLocations = () => request('/locations');
export const createLocation = (location) => request('/locations', { method: 'POST', json: location });
export const deleteLocation = (id) => request(`/locations/${id}`, { method: 'DELETE' });

export const fetchGeneralCategories = () => request('/categories/general');
export const fetchLocationCategories = (locationId) => request(`/categories/location/${locationId}`);
export const createCategory = (category) => request('/categories', { method: 'POST', json: category });
export const deleteCategory = (id) => request(`/categories/${id}`, { method: 'DELETE' });
export const reorderCategories = (orders) => request('/categories/reorder', { method: 'PUT', json: { orders } });

export const fetchContent = (categoryId) => request(`/content/${categoryId}`);
export const uploadContent = (formData) => request('/content/upload', { method: 'POST', formData });
export const updateContent = (id, data) => request(`/content/${id}`, { method: 'PUT', json: data });
export const deleteContent = (id) => request(`/content/${id}`, { method: 'DELETE' });
export const reorderContent = (orders) => request('/content/reorder', { method: 'PUT', json: { orders } });
