import React from 'react';
import { Layout } from 'lucide-react';

const Header = () => {
  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center px-6 z-50 shadow-sm shrink-0">
      <div className="flex items-center gap-3">
        <div className="bg-sky-600 p-2 rounded-lg text-white">
          <Layout size={20} />
        </div>
        <h1 className="text-xl font-bold text-slate-800 tracking-tight font-display">Community based palliative care</h1>
      </div>
      <div className="ml-auto flex items-center gap-6">
        <div className="hidden md:flex items-center gap-4 text-sm font-medium text-slate-500">
          <span className="text-sky-600">Overview</span>
        </div>
        <div className="flex items-center gap-3 border-l border-slate-200 pl-6">
          <div className="text-right">
            <p className="text-sm font-bold text-slate-900 leading-none">PAHS Nepal</p>
            <p className="text-[10px] text-slate-400 font-medium uppercase mt-1">Institutional Access</p>
          </div>
          <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden">
            <img src="https://ui-avatars.com/api/?name=PAHS&background=0ea5e9&color=fff" alt="User" />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
