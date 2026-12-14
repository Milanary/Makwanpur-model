import { Layout, LogOut } from 'lucide-react';

const Header = ({ currentUser, onLogout }) => {
  const showAdminLink = currentUser && (currentUser.role === 'super_admin' || currentUser.role === 'admin');

  return (
    <header className="relative h-16 bg-white border-b border-slate-200 flex items-center px-6 z-50 shadow-sm shrink-0">
      <div className="flex items-center gap-3">
        <div className="bg-blue-600 p-2 rounded-lg text-white">
          <Layout size={20} />
        </div>
        <h1 className="text-base font-bold text-slate-900 tracking-tight font-display hidden md:block">
          Community based palliative care
        </h1>
      </div>

      <div className="absolute left-1/2 -translate-x-1/2 flex items-center justify-center pointer-events-none">
        <div className="bg-slate-50 px-4 py-1.5 rounded-xl border border-slate-200 flex items-center gap-2">
          <span className="text-xs font-black tracking-widest text-slate-900 uppercase">
            Makwanpur Model
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse"></span>
        </div>
      </div>

      <div className="ml-auto flex items-center gap-4">
        {showAdminLink && (
          <a
            href="/admin"
            className="text-xs font-black uppercase tracking-wider text-slate-500 hover:text-blue-600 border border-slate-200 hover:border-blue-500/30 px-3.5 py-1.5 rounded-xl transition-all"
          >
            Admin Panel
          </a>
        )}

        <button
          onClick={onLogout}
          className="text-xs font-black uppercase tracking-wider text-rose-500 hover:bg-rose-50 border border-transparent hover:border-rose-100 px-3.5 py-1.5 rounded-xl transition-all flex items-center gap-1.5"
          title="Log Out"
        >
          <LogOut size={14} /> <span className="hidden sm:inline">Log Out</span>
        </button>

        <div className="flex items-center gap-3 border-l border-slate-200 pl-4">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-slate-900 leading-none">{currentUser?.username || 'PAHS Nepal'}</p>
            <p className="text-[9px] text-slate-400 font-bold uppercase mt-1">
              {currentUser?.role === 'super_admin' ? 'Super Admin' : currentUser?.role === 'admin' ? 'Content Admin' : 'Public User'}
            </p>
          </div>
          <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden">
            <img src={`https://ui-avatars.com/api/?name=${currentUser?.username || 'PAHS'}&background=2563eb&color=fff`} alt="User" />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
