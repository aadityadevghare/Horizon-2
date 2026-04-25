import React, { useState, useRef, useEffect, forwardRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';
import { useStore } from '../store/useStore';
import { Trash2, CheckCircle, Clock, User, AlertCircle, MessageCircle, Gavel, Edit3, Check } from 'lucide-react';
import { format } from 'date-fns';

const EntryCard = forwardRef(({ entry }, ref) => {
  const removeEntry = useStore((state) => state.removeEntry);
  const updateEntry = useStore((state) => state.updateEntry);
  
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(entry.text);
  const editInputRef = useRef(null);

  useEffect(() => {
    if (isEditing && editInputRef.current) {
      editInputRef.current.focus();
    }
  }, [isEditing]);

  const handleEditSubmit = () => {
    if (editText.trim()) {
      updateEntry(entry.id, { text: editText.trim() });
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      if (isEditing) {
        handleEditSubmit();
      } else {
        setIsEditing(true);
      }
    } else if (e.key === 'Escape') {
      setIsEditing(false);
      setEditText(entry.text);
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      if (!isEditing) {
        removeEntry(entry.id);
      }
    }
  };

  const getTheme = () => {
    switch (entry.type) {
      case 'decision': return {
        color: 'text-purple-500',
        bg: 'bg-purple-500/5',
        border: 'border-purple-500/20',
        icon: <Gavel size={16} />
      };
      case 'action': return {
        color: 'text-emerald-500',
        bg: 'bg-emerald-500/5',
        border: 'border-emerald-500/20',
        icon: <CheckCircle size={16} />
      };
      case 'discussion': return {
        color: 'text-blue-500',
        bg: 'bg-blue-500/5',
        border: 'border-blue-500/20',
        icon: <MessageCircle size={16} />
      };
      default: return {
        color: 'text-gray-500',
        bg: 'bg-gray-500/5',
        border: 'border-gray-500/20',
        icon: <Clock size={16} />
      };
    }
  };

  const theme = getTheme();

  return (
    <motion.div
      ref={ref}
      layout
      tabIndex={0}
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
      whileHover={{ 
        y: -5, 
        rotateX: 2, 
        rotateY: 2, 
        scale: 1.01,
        boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04)"
      }}
      whileTap={{ 
        scale: 0.98, 
        rotateX: 0,
        rotateY: 0
      }}
      onKeyDown={handleKeyDown}
      onDoubleClick={() => setIsEditing(true)}
      className={clsx(
        "group relative w-full premium-card p-6 mb-8 border-l-4 transition-all focus:outline-none focus:ring-4 focus:ring-primary/30 cursor-grab active:cursor-grabbing overflow-visible",
        entry?.priority === 'high' 
          ? "border-l-rose-500 ring-1 ring-rose-500/50 shadow-[0_0_30px_rgba(244,63,94,0.15)] bg-gradient-to-r from-rose-500/10 to-transparent" 
          : "border-l-primary"
      )}
      style={{ 
        transformStyle: 'preserve-3d',
        perspective: '1000px',
        borderLeftColor: entry?.priority === 'high' ? '#f43f5e' : 'currentColor'
      }}
    >
      {/* Holographic overlay */}
      <motion.div 
        className="absolute inset-0 holographic-glow opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-[24px]"
        animate={{
          backgroundPosition: ["0% 0%", "100% 100%"]
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          repeatType: "reverse"
        }}
      />

      {/* Glossy overlay effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
      {/* Urgent Highlight Overlay (fixes CSS cascade override) */}
      {entry?.priority === 'high' && (
        <>
          <div className="absolute inset-0 bg-gradient-to-r from-rose-500/10 to-transparent rounded-[24px] pointer-events-none" />
          <div className="absolute inset-0 rounded-[24px] pointer-events-none ring-2 ring-rose-500/50 shadow-[0_0_30px_rgba(244,63,94,0.3)]" />
        </>
      )}

      <div className="flex justify-between items-start mb-4 relative z-10">
        <div className={`flex items-center gap-2 ${theme.color} font-bold text-[10px] uppercase tracking-widest`}>
          <span className={`p-1.5 rounded-lg ${theme.bg}`}>
            {theme.icon}
          </span>
          {entry.type}
        </div>
        
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            onClick={() => setIsEditing(!isEditing)}
            className="p-2 text-gray-400 hover:text-primary hover:bg-primary/5 rounded-xl transition-all"
            aria-label="Edit entry"
          >
            {isEditing ? <Check size={16} /> : <Edit3 size={16} />}
          </button>
          <button 
            onClick={() => removeEntry(entry.id)} 
            className="p-2 text-gray-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-all"
            aria-label="Delete entry"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
      
      {isEditing ? (
        <textarea
          ref={editInputRef}
          value={editText}
          onChange={(e) => setEditText(e.target.value)}
          onBlur={handleEditSubmit}
          className="w-full bg-transparent text-gray-800 dark:text-gray-100 font-semibold leading-relaxed p-0 border-none focus:ring-0 resize-none overflow-hidden"
          rows={2}
        />
      ) : (
        <p className="text-gray-800 dark:text-gray-100 font-semibold leading-relaxed mb-4">
          {entry.text}
        </p>
      )}
      
      {entry.type === 'action' && (
        <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t border-gray-100 dark:border-gray-800/50">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-gray-500 dark:text-gray-400">
            <User size={12} className="text-primary" />
            {entry.assignee}
          </div>
          {entry.dueDate && (
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-gray-500 dark:text-gray-400">
              <Clock size={12} className="text-primary" />
              {format(new Date(entry.dueDate), 'MMM d')}
            </div>
          )}
          {entry.priority === 'high' && (
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-rose-500 bg-rose-500/10 px-2 py-0.5 rounded-full">
              <AlertCircle size={12} />
              URGENT
            </div>
          )}
        </div>
      )}
      
      <div className="text-[10px] font-medium text-gray-400 dark:text-gray-600 absolute bottom-5 right-5">
        {format(new Date(entry.timestamp), 'h:mm a')}
      </div>
    </motion.div>
  );
});

EntryCard.displayName = 'EntryCard';

export default EntryCard;
