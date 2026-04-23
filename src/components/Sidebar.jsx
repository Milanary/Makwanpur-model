import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, User, Users, Heart, Activity, 
  Shield, Thermometer, Settings, LogOut, ChevronDown 
} from 'lucide-react';

const Sidebar = ({ activeView, onNavigate }) => {
  const [expandedItem, setExpandedItem] = useState(null);

  const menuItems = [
    { id: 'dashboard', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
    { 
      id: 'Patient', 
      icon: <User size={20} />, 
      label: 'Patient',
      subMenus: ['Pain Management', 'Psychosocial Support', 'Home Care Services']
    },
    { 
      id: 'Family', 
      icon: <Users size={20} />, 
      label: 'Family',
      subMenus: ['Caregiver Training', 'Bereavement Support', 'Counseling']
    },
    { 
      id: 'Community Volunteer', 
      icon: <Heart size={20} />, 
      label: 'Community Volunteer',
      subMenus: ['Awareness Programs', 'Patient Visits', 'Advocacy']
    },
    { 
      id: 'Health Officer', 
      icon: <Activity size={20} />, 
      label: 'Health Officer',
      subMenus: ['Referral System', 'Medication Audit', 'Field Reports']
    },
    { 
      id: 'Local Leader', 
      icon: <Shield size={20} />, 
      label: 'Local Leader',
      subMenus: ['Policy Integration', 'Resource Allocation', 'Governance']
    },
    { 
      id: 'Disease', 
      icon: <Thermometer size={20} />, 
      label: 'Disease',
      subMenus: ['Cancer Care', 'Organ Failure', 'Neurological', 'Palliative Needs']
    },
  ];

  const handleToggle = (id) => {
    setExpandedItem(expandedItem === id ? null : id);
    onNavigate(id); // Clicking parent also navigates to main page
  };

  return (
    <div className="w-80 h-full bg-white border-r border-slate-100 flex flex-col p-6 shadow-sm z-50">
      <nav className="flex-grow space-y-1 overflow-y-auto pr-2 custom-scrollbar">
        {menuItems.map((item) => (
          <div key={item.id} className="space-y-1">
            <button
              onClick={() => item.subMenus ? handleToggle(item.id) : onNavigate(item.id)}
              className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl transition-all duration-300 group ${
                activeView === item.id 
                  ? 'bg-sky-50 text-sky-600 shadow-sm shadow-sky-100' 
                  : 'text-slate-400 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-4">
                <div className={`${activeView === item.id ? 'text-sky-600' : 'text-slate-300 group-hover:text-slate-900'} transition-colors`}>
                  {item.icon}
                </div>
                <span className="text-sm font-black tracking-tight">{item.label}</span>
              </div>
              
              {item.subMenus && (
                <ChevronDown 
                  size={16} 
                  className={`transition-transform duration-300 ${expandedItem === item.id ? 'rotate-180 text-sky-600' : 'text-slate-300'}`} 
                />
              )}
            </button>

            <AnimatePresence>
              {item.subMenus && expandedItem === item.id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="pl-14 py-2 space-y-2">
                    {item.subMenus.map((sub, sIdx) => (
                      <button 
                        key={sIdx}
                        onClick={() => onNavigate(item.id)}
                        className="w-full text-left py-2 text-[11px] font-bold text-slate-400 hover:text-sky-500 transition-colors flex items-center gap-3 group/sub"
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
      </nav>

      <div className="mt-auto space-y-2 border-t border-slate-50 pt-6">
        <button className="w-full flex items-center gap-4 px-4 py-3 text-slate-400 hover:text-slate-900 transition-colors">
          <Settings size={20} />
          <span className="text-sm font-bold">Settings</span>
        </button>
        <button className="w-full flex items-center gap-4 px-4 py-3 text-rose-400 hover:text-rose-600 transition-colors">
          <LogOut size={20} />
          <span className="text-sm font-bold">Logout</span>
        </button>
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
