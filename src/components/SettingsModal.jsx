import React from 'react';
import { useStore } from '../store/useStore';
import { X, User, Trash2, Shield, Eye, Palette, Star, Flag, Bookmark, Lightbulb, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function SettingsModal({ onClose }) {
  const clearToday = useStore((state) => state.clearToday);
  const currentUser = useStore((state) => state.currentUser);
  const customHeadings = useStore((state) => state.customHeadings) || [];
  const addCustomHeading = useStore((state) => state.addCustomHeading);
  const removeCustomHeading = useStore((state) => state.removeCustomHeading);

  const [selectedIcon, setSelectedIcon] = React.useState('Star');
  
  const iconOptions = {
    Star: <Star size={14} />,
    Flag: <Flag size={14} />,
    Bookmark: <Bookmark size={14} />,
    Lightbulb: <Lightbulb size={14} />,
    Calendar: <Calendar size={14} />,
    Shield: <Shield size={14} />
  };
  
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-md"
      />
      
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, rotateY: 20 }}
        animate={{ scale: 1, opacity: 1, rotateY: 0 }}
        exit={{ scale: 0.9, opacity: 0, rotateY: -20 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md bg-white dark:bg-gray-900 rounded-[32px] shadow-2xl overflow-hidden border border-gray-100 dark:border-white/10"
      >
        <div className="p-8">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-black tracking-tight text-gray-900 dark:text-white flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-xl text-primary">
                <Palette size={24} />
              </div>
              Settings
            </h2>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-white/5 rounded-full transition-colors"
            >
              <X size={20} className="text-gray-400" />
            </button>
          </div>

          <div className="space-y-6">
            <div className="p-4 rounded-2xl bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/10">
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                <Palette size={14} /> Command Settings
              </h3>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-gray-400">Key</label>
                    <input 
                      id="new-heading-key"
                      placeholder="e.g. N"
                      className="w-full bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl px-3 py-2 text-xs font-bold outline-none focus:ring-2 focus:ring-primary/20"
                      maxLength={1}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-gray-400">Label</label>
                    <input 
                      id="new-heading-label"
                      placeholder="e.g. Note"
                      className="w-full bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl px-3 py-2 text-xs font-bold outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-gray-400">Select Symbol</label>
                  <div className="flex gap-2 flex-wrap">
                    {Object.keys(iconOptions).map(iconName => (
                      <button
                        key={iconName}
                        onClick={() => setSelectedIcon(iconName)}
                        className={`p-2 rounded-lg border transition-all ${selectedIcon === iconName ? 'bg-primary border-primary text-white shadow-lg shadow-primary/20' : 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700 text-gray-400'}`}
                      >
                        {iconOptions[iconName]}
                      </button>
                    ))}
                  </div>
                </div>
                
                <button 
                  onClick={() => {
                    const key = document.getElementById('new-heading-key').value.toUpperCase();
                    const label = document.getElementById('new-heading-label').value;
                    if (key && label) {
                      addCustomHeading({ 
                        key, 
                        label, 
                        type: label.toLowerCase().replace(/\s+/g, '_'), 
                        icon: selectedIcon || 'Star' 
                      });
                      document.getElementById('new-heading-key').value = '';
                      document.getElementById('new-heading-label').value = '';
                    }
                  }}
                  className="w-full py-2 bg-primary text-white text-[10px] font-black uppercase tracking-widest rounded-xl shadow-lg shadow-primary/20 hover:scale-105 transition-transform"
                >
                  Add Heading
                </button>

                <div className="space-y-2 mt-4 max-h-32 overflow-y-auto custom-scrollbar">
                  {customHeadings.map((h) => (
                    <div key={h.key} className="flex items-center justify-between p-2 rounded-lg bg-white/50 dark:bg-black/20 border border-gray-100 dark:border-white/5">
                      <div className="flex items-center gap-3">
                        <kbd className="px-1.5 py-0.5 bg-primary/10 text-primary rounded text-[10px] font-black tracking-tight">{h.key}</kbd>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{h.label}</span>
                      </div>
                      {!['D', 'A', 'I'].includes(h.key) && (
                        <button onClick={() => removeCustomHeading(h.key)} className="text-rose-500 hover:text-rose-600 transition-colors">
                          <Trash2 size={12} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/10">
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                <User size={14} /> Profile
              </h3>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-black">
                    {currentUser[0]}
                  </div>
                  <div>
                    <p className="text-sm font-bold">{currentUser}</p>
                    <p className="text-[10px] text-gray-400 font-medium">Session Facilitator</p>
                  </div>
                </div>
                <button className="text-[10px] font-black uppercase text-primary tracking-widest">Edit</button>
              </div>
            </div>

            <button 
              onClick={() => {
                clearToday();
                onClose();
              }}
              className="w-full py-4 rounded-2xl bg-rose-500/10 text-rose-500 border border-rose-500/20 text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-rose-500 hover:text-white transition-all shadow-lg shadow-rose-500/5"
            >
              <Trash2 size={18} />
              Reset Workspace
            </button>
          </div>
        </div>

        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-gray-50 dark:bg-black/20 p-4 border-t border-gray-100 dark:border-white/10 flex items-center justify-center gap-4"
        >
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">
            Horizon'26 Project Debrief v1.2
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
}
