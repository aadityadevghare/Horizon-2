import React from 'react';
import { useStore } from '../store/useStore';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { TrendingUp } from 'lucide-react';

export default function HistoryTimeline() {
  const sessions = useStore((state) => state.sessions) || [];
  
  if (!sessions || sessions.length === 0) return null;

  const width = 300;
  const height = 80;
  const paddingX = 20;
  const paddingY = 20;
  
  const minScore = Math.min(...sessions.map(s => s.healthScore), 40);
  const maxScore = 100;
  
  const sortedSessions = [...sessions].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  
  const points = sortedSessions.map((session, i) => {
    const x = paddingX + (i / (sortedSessions.length - 1)) * (width - 2 * paddingX);
    const normalizedY = (session.healthScore - minScore) / (maxScore - minScore || 1);
    const y = height - paddingY - normalizedY * (height - 2 * paddingY);
    return `${x},${y}`;
  }).join(' ');

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="premium-card p-6 flex flex-col justify-center flex-1"
    >
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] flex items-center gap-2">
          <TrendingUp size={14} className="text-primary" />
          Momentum Trend
        </h3>
      </div>
      
      <div className="relative w-full flex flex-col justify-center items-center">
        <svg width="100%" height="100" viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
          <defs>
            <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8b5cf6" />
              <stop offset="100%" stopColor="#3b82f6" />
            </linearGradient>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          
          <motion.polyline
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.5, ease: 'easeInOut' }}
            fill="none"
            stroke="url(#lineGradient)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={points}
            style={{ filter: 'drop-shadow(0 0 4px rgba(139, 92, 246, 0.3))' }}
          />
          
          {sortedSessions.map((session, i) => {
            const x = paddingX + (i / (sortedSessions.length - 1)) * (width - 2 * paddingX);
            const normalizedY = (session.healthScore - minScore) / (maxScore - minScore || 1);
            const y = height - paddingY - normalizedY * (height - 2 * paddingY);
            return (
              <motion.g key={session.date}>
                <motion.circle
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  whileHover={{ scale: 1.8, strokeWidth: 5 }}
                  transition={{ type: "spring", stiffness: 300, delay: 1 + i * 0.1 }}
                  cx={x}
                  cy={y}
                  r="5"
                  className="fill-white dark:fill-gray-900 stroke-primary stroke-[3px] cursor-pointer"
                />
                <motion.text
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.5 + i * 0.1 }}
                  x={x}
                  y={y - 12}
                  textAnchor="middle"
                  className="text-[10px] font-bold fill-gray-400 dark:fill-gray-500"
                >
                  {session.healthScore}
                </motion.text>
              </motion.g>
            );
          })}
        </svg>
        
        <div className="flex justify-between w-full mt-4 px-1 text-[10px] text-gray-400 font-bold uppercase tracking-widest">
          <span>{format(new Date(sortedSessions[0].date), 'MMM d')}</span>
          <div className="h-px flex-1 mx-4 bg-gray-100 dark:bg-gray-800 self-center" />
          <span>{format(new Date(sortedSessions[sortedSessions.length - 1].date), 'MMM d')}</span>
        </div>
      </div>
    </motion.div>
  );
}
