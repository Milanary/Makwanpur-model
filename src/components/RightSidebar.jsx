import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MapPin, X, Folder, ChevronRight } from 'lucide-react';
import { fetchLocationCategories } from '../utils/api';

const RightSidebar = ({ selectedLocation, onSelectCategory, onClose }) => {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    if (selectedLocation) {
      fetchLocationCategories(selectedLocation.id)
        .then(data => setCategories(data || []))
        .catch(err => console.error("Error loading location categories:", err));
    }
  }, [selectedLocation]);

  return (
    <motion.div
      initial={{ x: 380, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 380, opacity: 0 }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="w-[380px] h-full bg-slate-50/50 backdrop-blur-xl border-l border-slate-200/60 p-8 flex flex-col relative z-20 overflow-y-auto"
    >
      <div className="flex items-start justify-between mb-8">
        <div>
          <span className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.25em] mb-1 block">Selected Location</span>
          <h2 className="text-2xl font-black text-slate-900 tracking-tighter flex items-center gap-2">
            <MapPin size={22} className="text-indigo-500" />
            {selectedLocation.name}
          </h2>
        </div>
        <button
          onClick={onClose}
          className="p-2 rounded-xl bg-white hover:bg-slate-100 text-slate-400 hover:text-slate-900 transition-all border border-slate-200"
        >
          <X size={16} />
        </button>
      </div>

      <div className="flex-grow flex flex-col justify-start">
        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Specific Categories</h3>

        {categories.length === 0 ? (
          <div className="bg-white/40 rounded-[24px] border-2 border-dashed border-slate-200 p-6 text-center">
             <p className="text-xs font-bold text-slate-400 uppercase tracking-widest leading-relaxed">
               No categories assigned to this location yet.
             </p>
          </div>
        ) : (
          <div className="space-y-3">
             {categories.map(cat => (
               <button
                 key={cat.id}
                 onClick={() => onSelectCategory(cat)}
                 className="w-full bg-white border border-slate-200/80 p-4 rounded-2xl shadow-sm hover:border-indigo-500 hover:shadow-md cursor-pointer transition-all flex items-center justify-between group text-left"
               >
                 <div className="flex items-center gap-3">
                    <Folder className="text-indigo-400 group-hover:text-indigo-500 transition-colors" size={18} />
                    <span className="font-bold text-slate-800 text-sm">{cat.title}</span>
                 </div>
                 <ChevronRight className="text-slate-300 group-hover:text-indigo-500 transition-colors" size={16} />
               </button>
             ))}
          </div>
        )}
      </div>

      <div className="mt-auto pt-8 border-t border-slate-200/50">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">
          Makwanpur Model Network
        </p>
      </div>
    </motion.div>
  );
};

export default RightSidebar;
