import React, { useState } from 'react';
import { User, Users, Activity, Heart, Shield, ChevronRight, Thermometer, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const PopupCard = ({ location, onNavigate }) => {
  const [activeCategory, setActiveCategory] = useState(null);

  const menuItems = [
    { 
      id: 'Patient',
      icon: <User size={18} />, 
      label: 'Patient', 
      color: 'bg-sky-50 text-sky-600 border-sky-100',
      subMenus: ['Pain Management', 'Psychosocial Support', 'Home Care Services']
    },
    { 
      id: 'Family',
      icon: <Users size={18} />, 
      label: 'Family', 
      color: 'bg-emerald-50 text-emerald-600 border-emerald-100',
      subMenus: ['Caregiver Training', 'Bereavement Support', 'Counseling']
    },
    { 
      id: 'Community Volunteer',
      icon: <Heart size={18} />, 
      label: 'Community Volunteer', 
      color: 'bg-rose-50 text-rose-600 border-rose-100',
      subMenus: ['Awareness Programs', 'Patient Visits', 'Advocacy']
    },
    { 
      id: 'Health Officer',
      icon: <Activity size={18} />, 
      label: 'Health Officer', 
      color: 'bg-amber-50 text-amber-600 border-amber-100',
      subMenus: ['Referral System', 'Medication Audit', 'Field Reports']
    },
    { 
      id: 'Local Leader',
      icon: <Shield size={18} />, 
      label: 'Local Leader', 
      color: 'bg-purple-50 text-purple-600 border-purple-100',
      subMenus: ['Policy Integration', 'Resource Allocation', 'Governance']
    },
    { 
      id: 'Disease',
      icon: <Thermometer size={18} />, 
      label: 'Disease', 
      color: 'bg-slate-50 text-slate-600 border-slate-100',
      subMenus: ['Cancer Care', 'Organ Failure', 'Neurological', 'Palliative Needs']
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="w-full bg-white rounded-[32px] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] border border-slate-100 overflow-hidden"
    >
      {/* Header */}
      <div className="p-6 border-b border-slate-50 bg-slate-50/30">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-2 h-2 rounded-full bg-sky-500 animate-pulse" />
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Active Facility Node</span>
        </div>
        <h3 className="text-2xl font-black text-slate-900 tracking-tight mb-1">{location.name}</h3>
        <p className="text-xs text-slate-500 font-medium">{location.description}</p>
      </div>
      
      {/* Menu Section */}
      <div className="p-4 space-y-2">
        {menuItems.map((item) => (
          <div key={item.id} className="group">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveCategory(activeCategory === item.id ? null : item.id)}
                className={`flex-grow flex items-center justify-between p-4 rounded-2xl transition-all duration-300 border ${activeCategory === item.id ? 'bg-white shadow-xl shadow-slate-100 border-slate-100' : 'bg-transparent border-transparent hover:bg-slate-50'}`}
              >
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-xl transition-transform group-hover:scale-110 ${item.color}`}>
                    {item.icon}
                  </div>
                  <span className="text-xs font-black text-slate-700 uppercase tracking-wider">{item.label}</span>
                </div>
                <ChevronDown 
                  size={16} 
                  className={`text-slate-300 transition-transform duration-300 ${activeCategory === item.id ? 'rotate-180 text-slate-900' : ''}`} 
                />
              </button>
              
              {/* External Link Button to open the page directly */}
              <button 
                onClick={() => onNavigate(item.id)}
                className="p-4 text-slate-300 hover:text-sky-600 transition-colors"
                title={`Open ${item.label} Management`}
              >
                <ChevronRight size={18} />
              </button>
            </div>

            <AnimatePresence>
              {activeCategory === item.id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="px-14 pb-4 pt-1 flex flex-col gap-2">
                    {item.subMenus.map((sub, sIdx) => (
                      <button 
                        key={sIdx} 
                        onClick={() => onNavigate(item.id)}
                        className="text-left text-[11px] font-bold text-slate-400 hover:text-sky-500 transition-colors py-1 flex items-center gap-2 group/sub"
                      >
                        <div className="w-1.5 h-1.5 rounded-full bg-slate-200 group-hover/sub:bg-sky-400 transition-colors" />
                        {sub}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
      
      {/* Footer CTA */}
      <div className="p-4 bg-slate-50/50">
        <button className="w-full p-4 bg-slate-900 hover:bg-sky-600 transition-colors rounded-2xl flex items-center justify-between group">
          <span className="text-[10px] font-black text-white uppercase tracking-[0.2em] ml-2">Open Management Suite</span>
          <ChevronRight size={16} className="text-white group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </motion.div>
  );
};

export default PopupCard;
