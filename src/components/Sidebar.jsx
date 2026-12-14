import { useState, useEffect } from 'react';
import { LayoutDashboard, Folder, FolderOpen } from 'lucide-react';
import { fetchGeneralCategories } from '../utils/api';

const Sidebar = ({ activeCategory, onNavigate }) => {
  const [generalCategories, setGeneralCategories] = useState([]);

  useEffect(() => {
    fetchGeneralCategories()
      .then(data => setGeneralCategories(data || []))
      .catch(err => console.error("Error loading general categories:", err));
  }, []);

  return (
    <div className="w-80 h-full bg-white border-r border-slate-100 flex flex-col p-6 shadow-sm z-50">
      <div className="mb-6 px-4">
        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">
          General Network
        </h3>
      </div>
      <nav className="flex-grow space-y-1 overflow-y-auto pr-2 custom-scrollbar">
        <button
          onClick={() => onNavigate('dashboard')}
          className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl transition-all duration-300 group ${
            !activeCategory
              ? 'bg-sky-50 text-sky-600 shadow-sm shadow-sky-100'
              : 'text-slate-400 hover:bg-slate-50 hover:text-slate-900'
          }`}
        >
          <div className="flex items-center gap-4">
            <LayoutDashboard size={20} />
            <span className="text-sm font-black tracking-tight">District Map</span>
          </div>
        </button>

        {generalCategories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => onNavigate(cat)}
            className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl transition-all duration-300 group ${
              activeCategory?.id === cat.id
                ? 'bg-indigo-50 text-indigo-600 shadow-sm shadow-indigo-100'
                : 'text-slate-400 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <div className="flex items-center gap-4 text-left">
              {activeCategory?.id === cat.id ? <FolderOpen size={20} className="text-indigo-600" /> : <Folder size={20} className="text-slate-300 group-hover:text-slate-900" />}
              <span className="text-sm font-black tracking-tight">{cat.title}</span>
            </div>
          </button>
        ))}
      </nav>

      <div className="mt-auto pt-6 border-t border-slate-100 flex flex-col items-center">
        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3.5 select-none text-center">
          In Collaboration With
        </span>
        <div className="flex items-center justify-around w-full gap-3 bg-slate-50/50 p-3 rounded-2xl border border-slate-100/50">
          <img
            src="/Logo copy.png"
            alt="Logo Copy"
            className="h-12 max-w-[75px] object-contain"
          />
          <img
            src="/PAHS_logo.png"
            alt="PAHS Nepal"
            className="h-12 max-w-[75px] object-contain"
          />
          <img
            src="/images-5.png"
            alt="Images 5"
            className="h-12 max-w-[75px] object-contain"
          />
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #f1f5f9; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #e2e8f0; }
      `}} />
    </div>
  );
};

export default Sidebar;
