import React from 'react';
import { useStore } from '../store/useStore';
import { Target, Zap, MessageSquare, Plus, Star, Flag, Bookmark, Lightbulb, Calendar, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import EntryCard from './EntryCard';

const iconMap = {
  Star: <Star size={20} />,
  Flag: <Flag size={20} />,
  Bookmark: <Bookmark size={20} />,
  Lightbulb: <Lightbulb size={20} />,
  Calendar: <Calendar size={20} />,
  Shield: <Shield size={20} />,
  Decision: <Target size={20} />,
  Action: <Zap size={20} />,
  Discussion: <MessageSquare size={20} />
};

const getIcon = (heading) => {
  if (heading.icon && iconMap[heading.icon]) return iconMap[heading.icon];
  
  const l = heading.label.toLowerCase();
  if (l.includes('decision')) return iconMap.Decision;
  if (l.includes('action')) return iconMap.Action;
  if (l.includes('discussion')) return iconMap.Discussion;
  return <Plus size={20} />;
};

const getColorClass = (label) => {
  const l = label.toLowerCase();
  if (l.includes('decision')) return 'purple';
  if (l.includes('action')) return 'emerald';
  if (l.includes('discussion')) return 'blue';
  return 'indigo';
};

const DynamicList = ({ heading }) => {
  const entries = useStore((state) => state.entries);
  const filters = useStore((state) => state.filters);
  const searchTerm = useStore((state) => state.searchTerm);
  
  const filteredEntries = entries.filter((e) => {
    const eType = e.type?.toLowerCase() || '';
    const hType = heading.type?.toLowerCase() || '';
    const hLabel = heading.label?.toLowerCase() || '';
    
    const isDecision = hType === 'decision' || hLabel.includes('decision');
    const isAction = hType === 'action' || hLabel.includes('action');
    const isDiscussion = hType === 'discussion' || hLabel.includes('discussion');

    let typeMatch = eType === hType || eType === hLabel || eType + 's' === hLabel || eType === hLabel + 's';
    
    if (isDecision && ['decision', 'decisions'].includes(eType)) typeMatch = true;
    if (isAction && ['action', 'actions', 'action items'].includes(eType)) typeMatch = true;
    if (isDiscussion && ['discussion', 'discussions'].includes(eType)) typeMatch = true;
    
    const searchMatch = e.text.toLowerCase().includes(searchTerm.toLowerCase()) || 
                       (e.assignee && e.assignee.toLowerCase().includes(searchTerm.toLowerCase()));
    const priorityMatch = filters.highPriority ? e.priority === 'high' : true;
    const myItemsMatch = filters.myItems ? e.assignee === 'CurrentUser' : true;
    
    return typeMatch && searchMatch && priorityMatch && myItemsMatch;
  });

  const totalInCategory = entries.filter(e => {
    const eType = e.type?.toLowerCase() || '';
    const hType = heading.type?.toLowerCase() || '';
    const hLabel = heading.label?.toLowerCase() || '';
    
    const isDecision = hType === 'decision' || hLabel.includes('decision');
    const isAction = hType === 'action' || hLabel.includes('action');
    const isDiscussion = hType === 'discussion' || hLabel.includes('discussion');

    let typeMatch = eType === hType || eType === hLabel || eType + 's' === hLabel || eType === hLabel + 's';
    
    if (isDecision && ['decision', 'decisions'].includes(eType)) typeMatch = true;
    if (isAction && ['action', 'actions', 'action items'].includes(eType)) typeMatch = true;
    if (isDiscussion && ['discussion', 'discussions'].includes(eType)) typeMatch = true;
    
    return typeMatch;
  }).length;

  const color = getColorClass(heading.label);
  const colorHex = color === 'purple' ? '#a855f7' : color === 'emerald' ? '#10b981' : color === 'blue' ? '#3b82f6' : '#6366f1';

  return (
    <motion.div 
      layout
      className={`flex flex-col flex-1 min-w-[340px] premium-card p-6 overflow-hidden border-t-4 border-${color}-500/50 transform-gpu`}
      whileHover={{ translateZ: 15, rotateX: 3, boxShadow: `0 20px 40px ${colorHex}15` }}
    >
      <div className={`flex items-center justify-between mb-8 p-4 rounded-[24px] bg-${color}-500/5 border border-${color}-500/10 shadow-sm relative overflow-hidden group`}>
        <div className={`absolute inset-0 bg-gradient-to-br from-${color}-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity`} />
        
        <h2 className={`text-sm font-black text-${color}-600 dark:text-${color}-400 uppercase tracking-widest flex items-center gap-5 relative z-10`}>
          <div className="relative w-14 h-14 flex items-center justify-center">
            <svg className={`absolute inset-0 w-full h-full -rotate-90 filter drop-shadow-md`}>
              <circle cx="28" cy="28" r="24" fill="transparent" stroke="currentColor" strokeWidth="5" className={`text-${color}-500/10`} />
              <motion.circle 
                cx="28" cy="28" r="24" fill="transparent" stroke="currentColor" strokeWidth="5" 
                strokeDasharray="150" initial={{ strokeDashoffset: 150 }} 
                animate={{ strokeDashoffset: 150 - (Math.min(100, filteredEntries.length * 15) / 100) * 150 }}
                transition={{ duration: 2, ease: [0.34, 1.56, 0.64, 1] }}
                className={`text-${color}-500`}
                style={{ filter: `drop-shadow(0 0 8px ${colorHex}44)` }}
              />
            </svg>
            <span className={`text-${color}-500 relative z-10 group-hover:scale-110 transition-transform`}>
              {getIcon(heading)}
            </span>
          </div>
          {heading.label}
        </h2>
        <span className={`bg-${color}-500 text-white text-[11px] font-black px-4 py-1.5 rounded-full shadow-lg shadow-${color}-500/30 border border-white/20 relative z-10`}>
          {filteredEntries.length}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-4">
        <AnimatePresence mode="popLayout">
          {filteredEntries.map((entry) => (
            <EntryCard key={entry.id} entry={entry} />
          ))}
        </AnimatePresence>
        
        {filteredEntries.length === 0 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="h-32 flex flex-col items-center justify-center border-2 border-dashed border-gray-100 dark:border-gray-800 rounded-2xl p-4 text-center"
          >
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
              {totalInCategory > 0 ? 'Items Hidden by Filters' : `No ${heading.label} yet`}
            </p>
            {totalInCategory > 0 && (
              <button 
                onClick={() => {
                  useStore.setState({ 
                    searchTerm: '', 
                    filters: { myItems: false, overdue: false, highPriority: false } 
                  });
                }}
                className="text-[10px] font-bold text-primary hover:text-primary/80 bg-primary/10 px-3 py-1.5 rounded-lg transition-colors uppercase tracking-widest"
              >
                Clear Filters
              </button>
            )}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default function ListsGrid() {
  const customHeadings = useStore((state) => state.customHeadings) || [];
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full h-full min-h-[60vh]">
      <AnimatePresence mode="popLayout">
        {customHeadings.map((heading) => (
          <DynamicList key={heading.key} heading={heading} />
        ))}
      </AnimatePresence>
    </div>
  );
}
