import React, { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Activity, Zap } from 'lucide-react';

export default function HealthScore() {
  const score = useStore((state) => state.healthScore) || 0;
  const entries = useStore((state) => state.entries) || [];
  
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    setDisplayScore(score);
  }, [score]);

  const getStatusColor = (s) => {
    if (s >= 90) return 'text-emerald-500';
    if (s >= 70) return 'text-indigo-500';
    if (s >= 40) return 'text-amber-500';
    return 'text-slate-500';
  };

  const getStrokeColor = (s) => {
    if (s >= 90) return '#10b981';
    if (s >= 70) return '#6366f1';
    if (s >= 40) return '#f59e0b';
    return '#64748b';
  };

  const decisionDensity = Math.round((entries.filter(e => e.type === 'decision' || e.type === 'decisions').length / Math.max(1, entries.length)) * 100);
  const actionsWithAssignees = entries.filter(e => (e.type === 'action' || e.type === 'action items') && e.assignee && e.assignee !== 'Unassigned').length;
  const totalActions = entries.filter(e => e.type === 'action' || e.type === 'action items').length;
  const accountability = Math.round((actionsWithAssignees / Math.max(1, totalActions)) * 100);

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="premium-card p-8 flex flex-col items-center justify-center min-h-[400px] relative overflow-hidden group transform-gpu"
      style={{ perspective: '1000px', transformStyle: 'preserve-3d' }}
      whileHover={{ 
        rotateX: 12, 
        rotateY: -12, 
        translateZ: 50,
        boxShadow: "0 40px 80px rgba(0,0,0,0.3)"
      }}
      transition={{ type: "spring", stiffness: 200, damping: 20 }}
    >
      {/* Glossy Reflection Effect */}
      <div className="absolute inset-0 bg-gradient-to-tr from-white/5 to-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
      
      {/* Dynamic background glow */}
      <div 
        className="absolute inset-0 opacity-[0.03] dark:opacity-[0.07] transition-colors duration-1000"
        style={{ background: `radial-gradient(circle at center, ${getStrokeColor(displayScore)}, transparent)` }}
      />

      <h3 className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.4em] mb-14 flex items-center gap-2 relative z-10">
        <Activity size={14} className="text-primary animate-pulse" />
        Meeting Vitality
      </h3>

      <div className="relative w-52 h-52 flex items-center justify-center mb-10 transform-gpu" style={{ transform: 'translateZ(80px)' }}>
        {/* Shadow Ring */}
        <div className="absolute inset-0 rounded-full bg-black/5 dark:bg-white/5 blur-2xl transform scale-90" />
        
        <svg className="absolute inset-0 w-full h-full transform -rotate-90">
          <circle
            cx="96"
            cy="96"
            r="85"
            strokeWidth="14"
            fill="transparent"
            className="stroke-gray-100 dark:stroke-gray-800/50"
          />
          <motion.circle
            cx="96"
            cy="96"
            r="85"
            strokeWidth="14"
            fill="transparent"
            strokeLinecap="round"
            initial={{ strokeDasharray: '0 540' }}
            animate={{ 
              strokeDasharray: `${(displayScore / 100) * 534} 534`,
              stroke: getStrokeColor(displayScore)
            }}
            transition={{ duration: 2, ease: [0.34, 1.56, 0.64, 1] }}
            style={{ filter: `drop-shadow(0 0 12px ${getStrokeColor(displayScore)}88)` }}
          />
        </svg>
        
        <div className="flex flex-col items-center z-10 text-center">
          <motion.div
            key={Math.round(displayScore)}
            initial={{ opacity: 0, y: 15, scale: 0.5 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className={`text-6xl font-black tracking-tighter tabular-nums ${getStatusColor(displayScore)} drop-shadow-lg`}
          >
            {Math.round(displayScore)}<span className="text-2xl ml-0.5">%</span>
          </motion.div>
          
          <AnimatePresence>
            {displayScore >= 90 && (
              <motion.div
                initial={{ scale: 0, rotate: -30, y: 20 }}
                animate={{ scale: 1, rotate: 0, y: 0 }}
                exit={{ scale: 0 }}
                className="mt-4 bg-gradient-to-br from-amber-300 to-amber-500 text-white p-2.5 rounded-2xl shadow-xl shadow-amber-500/40"
              >
                <Trophy size={20} fill="currentColor" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="mt-8 w-full space-y-4">
        <div className="space-y-1">
          <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-gray-400">
            <span>Decision Density</span>
            <span className="text-primary">{decisionDensity}%</span>
          </div>
          <div className="h-1.5 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${decisionDensity}%` }}
              className="h-full bg-purple-500"
            />
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-gray-400">
            <span>Accountability</span>
            <span className="text-emerald-500">{accountability}%</span>
          </div>
          <div className="h-1.5 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${accountability}%` }}
              className="h-full bg-emerald-500"
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
