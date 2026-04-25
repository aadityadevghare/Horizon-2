import React, { useState, useRef, useEffect } from 'react';
import { INPUT_MODES, ACTION_STEPS, ASSIGNEES, PRIORITIES, generateId } from '../utils/constants';
import { useStore } from '../store/useStore';
import { clsx } from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Target, Zap, MessageSquare, CornerDownLeft, Command, Shield } from 'lucide-react';

export default function InputBar() {
  const customHeadings = useStore((state) => state.customHeadings) || [];
  const [mode, setMode] = useState(INPUT_MODES.IDLE);
  const [activeHeading, setActiveHeading] = useState(null);
  const [text, setText] = useState('');
  const [actionState, setActionState] = useState(ACTION_STEPS.TEXT);
  const [assignee, setAssignee] = useState(ASSIGNEES[0]);
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState(PRIORITIES[1]); // medium
  
  const addEntry = useStore((state) => state.addEntry);
  const isComplete = useStore((state) => state.isComplete);

  const textInputRef = useRef(null);
  const assigneeRef = useRef(null);
  const dueDateRef = useRef(null);
  const priorityRef = useRef(null);

  // Real-time prefix detection (Improved for instant feedback)
  useEffect(() => {
    if (mode === INPUT_MODES.IDLE && text.length > 0) {
      const t = text.trim().toUpperCase();
      const customHeading = customHeadings.find(h => h.key === t);
      
      // Auto-trigger on key + space OR just the key if it's a primary one
      if (text.endsWith(' ')) {
        if (customHeading) {
          setActiveHeading(customHeading);
          if (customHeading.type === 'action') {
            setMode(INPUT_MODES.ACTION);
            setActionState(ACTION_STEPS.TEXT);
          } else if (customHeading.type === 'decision') {
            setMode(INPUT_MODES.DECISION);
          } else {
            setMode(INPUT_MODES.DISCUSSION);
          }
          setText('');
        }
      } else if (t === 'D' || t === 'A' || t === 'I') {
        // Direct transition for primary keys
        if (t === 'D') setMode(INPUT_MODES.DECISION);
        if (t === 'A') {
          setMode(INPUT_MODES.ACTION);
          setActionState(ACTION_STEPS.TEXT);
        }
        if (t === 'I') setMode(INPUT_MODES.DISCUSSION);
        setText('');
      }
    }
  }, [text, mode, customHeadings]);

  // FSM Logic for focus
  useEffect(() => {
    if (mode === INPUT_MODES.IDLE && textInputRef.current) {
      textInputRef.current.focus();
    }
  }, [mode]);

  useEffect(() => {
    if (mode === INPUT_MODES.ACTION) {
      if (actionState === ACTION_STEPS.TEXT && textInputRef.current) textInputRef.current.focus();
      if (actionState === ACTION_STEPS.ASSIGNEE && assigneeRef.current) assigneeRef.current.focus();
      if (actionState === ACTION_STEPS.DUE_DATE && dueDateRef.current) dueDateRef.current.focus();
      if (actionState === ACTION_STEPS.PRIORITY && priorityRef.current) priorityRef.current.focus();
    }
  }, [actionState, mode]);

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      resetFSM();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      
      // Dynamic Prefix Detection on Enter (in case useEffect hasn't triggered)
      if (mode === INPUT_MODES.IDLE) {
        const t = text.trim();
        const firstSpaceIndex = t.indexOf(' ');
        const prefix = firstSpaceIndex !== -1 ? t.substring(0, firstSpaceIndex).toUpperCase() : t.toUpperCase();
        const content = firstSpaceIndex !== -1 ? t.substring(firstSpaceIndex + 1) : '';

        const customHeading = customHeadings.find(h => h.key === prefix);
        if (customHeading) {
          setActiveHeading(customHeading);
          const newMode = customHeading.type === 'action' ? INPUT_MODES.ACTION : 
                         customHeading.type === 'decision' ? INPUT_MODES.DECISION : INPUT_MODES.DISCUSSION;
          
          if (newMode === INPUT_MODES.ACTION) {
            setMode(newMode);
            if (content) {
              setText(content);
              setActionState(ACTION_STEPS.ASSIGNEE);
            } else {
              setText('');
              setActionState(ACTION_STEPS.TEXT);
            }
            return;
          } else if (content) {
            // Immediate add for decision/discussion
            addEntry({ 
              id: generateId(), 
              type: customHeading.type || customHeading.label.toLowerCase(), 
              text: content, 
              timestamp: new Date().toISOString() 
            });
            resetFSM();
            return;
          } else {
            // Just switch mode if no content
            setMode(newMode);
            setText('');
            return;
          }
        }
      }
      
      handleEnter();
    }
  };

  const handleEnter = () => {
    if (!text.trim()) return;

    const entryType = activeHeading 
      ? activeHeading.type || activeHeading.label.toLowerCase() 
      : mode.toLowerCase();

    const finalType = mode === INPUT_MODES.IDLE ? 'discussion' : entryType;

    if (mode === INPUT_MODES.DECISION || mode === INPUT_MODES.DISCUSSION || mode === INPUT_MODES.IDLE) {
      addEntry({ id: generateId(), type: finalType, text, timestamp: new Date().toISOString() });
      resetFSM();
    } else if (mode === INPUT_MODES.ACTION) {
      if (actionState === ACTION_STEPS.TEXT) {
        setActionState(ACTION_STEPS.ASSIGNEE);
      } else if (actionState === ACTION_STEPS.ASSIGNEE) {
        setActionState(ACTION_STEPS.DUE_DATE);
      } else if (actionState === ACTION_STEPS.DUE_DATE) {
        setActionState(ACTION_STEPS.PRIORITY);
      } else if (actionState === ACTION_STEPS.PRIORITY) {
        addEntry({
          id: generateId(),
          type: 'action',
          text,
          assignee,
          dueDate: dueDate || new Date().toISOString().split('T')[0],
          priority,
          status: 'open',
          timestamp: new Date().toISOString()
        });
        resetFSM();
      }
    }
  };

  const resetFSM = () => {
    setMode(INPUT_MODES.IDLE);
    setActiveHeading(null);
    setText('');
    setActionState(ACTION_STEPS.TEXT);
    setAssignee(ASSIGNEES[0]);
    setDueDate('');
    setPriority(PRIORITIES[1]);
  };

  const getModeBadge = () => {
    if (activeHeading) {
      const color = activeHeading.type === 'action' ? 'emerald' : activeHeading.type === 'decision' ? 'purple' : 'blue';
      const iconName = activeHeading.icon || 'Plus';
      return (
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className={`flex items-center gap-3 bg-${color}-600 text-white px-4 py-2 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-xl shadow-${color}-600/30 border border-white/20`}>
          {iconName === 'Star' && <Star size={18} />}
          {iconName === 'Flag' && <Flag size={18} />}
          {iconName === 'Bookmark' && <Bookmark size={18} />}
          {iconName === 'Lightbulb' && <Lightbulb size={18} />}
          {iconName === 'Calendar' && <Calendar size={18} />}
          {iconName === 'Shield' && <Shield size={18} />}
          {iconName === 'Plus' && <Plus size={18} />}
          {activeHeading.label}
        </motion.div>
      );
    }
    
    if (mode === INPUT_MODES.DECISION) return (
      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex items-center gap-3 bg-purple-600 text-white px-4 py-2 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-xl shadow-purple-600/30 border border-white/20">
        <Target size={18} /> Decision
      </motion.div>
    );
    if (mode === INPUT_MODES.ACTION) return (
      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex items-center gap-3 bg-emerald-600 text-white px-4 py-2 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-xl shadow-emerald-600/30 border border-white/20">
        <Zap size={18} /> Action
      </motion.div>
    );
    if (mode === INPUT_MODES.DISCUSSION) return (
      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex items-center gap-3 bg-blue-600 text-white px-4 py-2 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-xl shadow-blue-600/30 border border-white/20">
        <MessageSquare size={18} /> Discussion
      </motion.div>
    );
    return null;
  };

  return (
    <motion.div 
      whileHover={{ scale: 1.01, y: -5, boxShadow: "0 30px 60px rgba(0,0,0,0.15)" }}
      className={clsx(
        "w-full premium-card p-4 transition-all duration-700 perspective-1000 transform-gpu",
        mode !== INPUT_MODES.IDLE && "rotate-x-[15deg] rotate-y-[5deg] shadow-2xl -translate-y-6 ring-2 ring-primary/20",
        isComplete && "opacity-50 pointer-events-none"
      )} 
      style={{ transformStyle: 'preserve-3d' }}
    >
      {mode !== INPUT_MODES.IDLE && (
        <div className="absolute inset-0 animate-aura opacity-[0.05] rounded-[24px] pointer-events-none" />
      )}
      <div className="p-4">
        <AnimatePresence mode="wait">
          {mode === INPUT_MODES.IDLE ? (
            <motion.div 
              key="idle-shortcuts"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="flex flex-wrap gap-x-6 gap-y-3 mb-4 px-2"
            >
              {customHeadings.map(item => (
                <div key={item.key} className="flex items-center gap-2">
                  <kbd className="flex items-center justify-center w-6 h-6 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-[10px] font-black shadow-sm transition-colors">
                    {item.key}
                  </kbd>
                  <span className={`text-[10px] font-bold uppercase tracking-widest text-gray-500 flex items-center gap-1`}>
                    {item.label}
                  </span>
                </div>
              ))}
            </motion.div>
          ) : (
            <motion.div 
              key="active-indicator"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mb-4 flex items-center gap-3 px-2"
            >
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                <Command size={10} /> Mode Active
              </div>
              <div className="h-px flex-1 bg-gray-100 dark:bg-gray-800/50" />
            </motion.div>
          )}
        </AnimatePresence>
        
        <div className="flex flex-col gap-6">
          <div className="flex items-center w-full gap-4 relative">
            <AnimatePresence mode="popLayout">
              {mode !== INPUT_MODES.IDLE && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  {getModeBadge()}
                </motion.div>
              )}
            </AnimatePresence>
            
            <div className="relative flex-1 flex items-center">
              {mode === INPUT_MODES.IDLE && (
                <div className="absolute left-0 text-primary opacity-50 animate-pulse">
                  <Command size={20} />
                </div>
              )}
              <input
                ref={textInputRef}
                type="text"
                className={clsx(
                  "w-full bg-transparent border-none focus:ring-0 text-2xl font-black text-gray-900 dark:text-white placeholder-gray-300 dark:placeholder-gray-700 focus:outline-none transition-all",
                  mode === INPUT_MODES.IDLE ? "pl-8" : "pl-0"
                )}
                placeholder={mode === INPUT_MODES.IDLE ? "Type 'D ', 'A ', or 'I ' to begin..." : "Start typing here..."}
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={handleKeyDown}
                tabIndex={mode === INPUT_MODES.IDLE || actionState === ACTION_STEPS.TEXT ? 0 : -1}
                style={{ textShadow: mode !== INPUT_MODES.IDLE ? '0 0 20px rgba(255,255,255,0.2)' : 'none' }}
              />
            </div>
            
            {text.trim() && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-2 text-[10px] font-bold text-primary bg-primary/5 px-3 py-1.5 rounded-full border border-primary/20"
              >
                <CornerDownLeft size={12} />
                ENTER TO SAVE
              </motion.div>
            )}
          </div>

          <AnimatePresence>
            {mode === INPUT_MODES.ACTION && actionState !== ACTION_STEPS.TEXT && (
              <motion.div 
                initial={{ height: 0, opacity: 0, y: -10 }} 
                animate={{ height: 'auto', opacity: 1, y: 0 }} 
                exit={{ height: 0, opacity: 0, y: -10 }}
                className="grid grid-cols-3 gap-6 overflow-hidden border-t dark:border-gray-800/50 pt-6"
              >
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest flex items-center gap-2">
                    <div className={clsx("w-2 h-2 rounded-full", actionState === ACTION_STEPS.ASSIGNEE ? "bg-emerald-500 animate-pulse" : "bg-gray-200 dark:bg-gray-700")} />
                    Assignee
                  </label>
                  <select
                    ref={assigneeRef}
                    value={assignee}
                    onChange={(e) => setAssignee(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="bg-gray-50/50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-800 rounded-xl p-3 text-sm font-semibold dark:text-gray-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                    tabIndex={actionState === ACTION_STEPS.ASSIGNEE ? 0 : -1}
                  >
                    {ASSIGNEES.map(a => <option key={a} value={a}>{a}</option>)}
                  </select>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest flex items-center gap-2">
                    <div className={clsx("w-2 h-2 rounded-full", actionState === ACTION_STEPS.DUE_DATE ? "bg-emerald-500 animate-pulse" : "bg-gray-200 dark:bg-gray-700")} />
                    Due Date
                  </label>
                  <input
                    type="date"
                    ref={dueDateRef}
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="bg-gray-50/50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-800 rounded-xl p-3 text-sm font-semibold dark:text-gray-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                    tabIndex={actionState === ACTION_STEPS.DUE_DATE ? 0 : -1}
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest flex items-center gap-2">
                    <div className={clsx("w-2 h-2 rounded-full", actionState === ACTION_STEPS.PRIORITY ? "bg-emerald-500 animate-pulse" : "bg-gray-200 dark:bg-gray-700")} />
                    Priority
                  </label>
                  <select
                    ref={priorityRef}
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="bg-gray-50/50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-800 rounded-xl p-3 text-sm font-semibold dark:text-gray-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                    tabIndex={actionState === ACTION_STEPS.PRIORITY ? 0 : -1}
                  >
                    {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <div className="flex items-center justify-between px-6 py-3 border-t border-gray-100 dark:border-white/5 bg-gray-50/30 dark:bg-black/20 rounded-b-[24px]">
        <div className="flex flex-wrap items-center gap-6">
          {customHeadings.map(h => (
            <div key={h.key} className="flex items-center gap-2">
              <kbd className="px-2 py-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md text-[10px] font-black shadow-sm">{h.key}</kbd>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{h.label}</span>
            </div>
          ))}
        </div>
        
        <div className="text-[10px] font-bold text-primary/60 uppercase tracking-widest flex items-center gap-2">
          <Shield size={10} />
          Real-time Prefix Detection
        </div>
      </div>
    </motion.div>
  );
}
