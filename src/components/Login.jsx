import { useState } from 'react';
import { Lock, User } from 'lucide-react';
import { loginUser } from '../utils/api';
import { saveStoredUser } from '../utils/storedUser';

const Login = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const user = await loginUser(username, password);
      saveStoredUser(user);
      onLoginSuccess(user);
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    }
  };

  return (
    <div className="w-full h-screen bg-slate-50 flex items-center justify-center p-6 font-sans">
       <div className="w-full max-w-md bg-white border border-slate-200 shadow-2xl rounded-[32px] p-8 space-y-6">
          <div className="flex flex-col items-center text-center space-y-3">
             <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-[22px] flex items-center justify-center shadow-inner">
                <Lock size={32} />
             </div>
             <div>
                <h1 className="text-2xl font-black text-slate-900 tracking-tight leading-none mb-1.5 font-display">PAHS Nepal</h1>
                <p className="text-xs font-black text-indigo-500 tracking-widest uppercase">Palliative Care Portal</p>
             </div>
          </div>

          {error && (
             <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl text-xs font-bold text-rose-600 leading-relaxed animate-fade-in">
                {error}
             </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
             <div className="relative">
                <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Username"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 text-slate-900 font-semibold text-sm p-4 pl-12 rounded-2xl outline-none transition-all"
                  required
                />
             </div>

             <div className="relative">
                <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 text-slate-900 font-semibold text-sm p-4 pl-12 rounded-2xl outline-none transition-all"
                  required
                />
             </div>

             <button
               type="submit"
               className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-2xl shadow-lg transition-all"
             >
               Sign In
             </button>
          </form>
       </div>
    </div>
  );
};

export default Login;
