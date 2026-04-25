import React, { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { Settings, Moon, Sun, Filter, Search, Copy, CheckCircle2, Zap, Plus } from 'lucide-react';
import { motion } from 'framer-motion';

export default function FiltersPanel({ onOpenSettings }) {
  const theme = useStore((state) => state.theme);
  const setTheme = useStore((state) => state.setTheme);
  const filters = useStore((state) => state.filters);
  const toggleFilter = useStore((state) => state.toggleFilter);
  const searchTerm = useStore((state) => state.searchTerm);
  const setSearchTerm = useStore((state) => state.setSearchTerm);
  const entries = useStore((state) => state.entries);
  
  const [copied, setCopied] = useState(false);

  const copySummary = () => {
    const summary = entries.map(e => {
      const type = e.type.toUpperCase();
      return `[${type}] ${e.text}${e.assignee ? ` (@${e.assignee})` : ''}`;
    }).join('\n');
    
    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAltM = (e) => {
    if (e.altKey && e.key.toLowerCase() === 'm') {
      e.preventDefault();
      toggleFilter('myItems');
    }
  };

  const handleCmdK = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      document.getElementById('search-input')?.focus();
    }
  };

  useEffect(() => {
    window.addEventListener('keydown', handleAltM);
    window.addEventListener('keydown', handleCmdK);
    return () => {
      window.removeEventListener('keydown', handleAltM);
      window.removeEventListener('keydown', handleCmdK);
    };
  }, []);

  return (
    <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-xl w-full mb-8 border border-gray-100 dark:border-gray-700/50 transition-all z-20 relative">
      <div className="flex flex-1 items-center gap-4 w-full md:w-auto">
        <div className="relative flex-1 max-w-md group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={18} />
          <input 
            id="search-input"
            type="text"
            placeholder="Search entries... (Cmd+K)"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-800 rounded-xl py-2 pl-10 pr-4 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
          />
        </div>
        
        <div className="flex gap-2">
          <motion.button
            whileHover={{ scale: 1.05, y: -2, rotateX: 5 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => toggleFilter('myItems')}
            className={`flex items-center gap-2 px-4 py-2 text-sm rounded-xl font-bold transition-all whitespace-nowrap
              ${filters.myItems 
                ? 'bg-primary text-white shadow-lg shadow-primary/30' 
                : 'bg-gray-50 dark:bg-gray-900/50 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 border border-transparent hover:border-gray-200 dark:hover:border-gray-700'}`}
            aria-pressed={filters.myItems}
          >
            <Filter size={16} /> 
            My Items 
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05, y: -2, rotateX: 5 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => toggleFilter('highPriority')}
            className={`flex items-center gap-2 px-4 py-2 text-sm rounded-xl font-bold transition-all whitespace-nowrap
              ${filters.highPriority 
                ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/30' 
                : 'bg-gray-50 dark:bg-gray-900/50 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 border border-transparent hover:border-gray-200 dark:hover:border-gray-700'}`}
            aria-pressed={filters.highPriority}
          >
            <Zap size={16} /> 
            Urgent
          </motion.button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={copySummary}
          className="flex items-center gap-2 px-4 py-2 text-sm font-bold bg-gray-50 dark:bg-gray-900/50 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl border border-transparent hover:border-gray-200 dark:hover:border-gray-700 transition-all"
        >
          {copied ? <CheckCircle2 size={16} className="text-emerald-500" /> : <Copy size={16} />}
          {copied ? 'Copied' : 'Export'}
        </button>

        <motion.button
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          onClick={onOpenSettings}
          className="flex items-center gap-2 px-4 py-2 text-sm font-bold bg-primary/10 text-primary hover:bg-primary/20 rounded-xl border border-primary/20 transition-all"
        >
          <Plus size={16} />
          Add Heading
        </motion.button>

        <div className="w-px h-6 bg-gray-100 dark:bg-gray-800 mx-1" />

        <button
          className="p-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/50 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 border border-transparent hover:border-gray-200 dark:hover:border-gray-700 transition-all"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        <button
          className="p-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/50 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 border border-transparent hover:border-gray-200 dark:hover:border-gray-700 transition-all"
          aria-label="Settings"
          onClick={onOpenSettings}
        >
          <Settings size={20} />
        </button>
      </div>
    </div>
  );
}
