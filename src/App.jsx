import React, { useEffect } from 'react';
import { useStore } from './store/useStore';
import InputBar from './components/InputBar';
import FiltersPanel from './components/FiltersPanel';
import ListsGrid from './components/Lists';
import HealthScore from './components/HealthScore';
import HistoryTimeline from './components/HistoryTimeline';
import ConfettiAnimation from './components/ConfettiAnimation';
import { ShieldAlert, Sparkles, CheckCircle2, RotateCcw, Trophy } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import SettingsModal from './components/SettingsModal';
import AIAnalysisModal from './components/AIAnalysisModal';

function App() {
  const theme = useStore((state) => state.theme);
  const isComplete = useStore((state) => state.isComplete);
  const completeSession = useStore((state) => state.completeSession);
  const clearToday = useStore((state) => state.clearToday);
  const healthScore = useStore((state) => state.healthScore) || 0;

  const [isSettingsOpen, setIsSettingsOpen] = React.useState(false);
  
  useEffect(() => {
    if (theme === 'dark') {
      document.body.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
    }
  }, [theme]);

  return (
    <div className="min-h-screen text-text-light dark:text-text-dark font-sans p-4 sm:p-6 md:p-8 flex flex-col transition-colors duration-500 max-w-[1600px] mx-auto relative overflow-x-hidden">
      <div className="mesh-bg" />
      
      <AnimatePresence>
        {isSettingsOpen && (
          <SettingsModal onClose={() => setIsSettingsOpen(false)} />
        )}
      </AnimatePresence>

      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#030712]">
        <div className="absolute -top-[40%] -left-[20%] w-[80%] h-[80%] rounded-full bg-primary/20 mix-blend-screen filter blur-[120px] animate-blob" />
        <div className="absolute top-[20%] -right-[20%] w-[70%] h-[70%] rounded-full bg-purple-600/20 mix-blend-screen filter blur-[120px] animate-blob animation-delay-2000" />
        <div className="absolute -bottom-[40%] left-[20%] w-[80%] h-[80%] rounded-full bg-emerald-500/20 mix-blend-screen filter blur-[120px] animate-blob animation-delay-4000" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBmaWxsPSIjZmZmIiBmaWxsLW9wYWNpdHk9IjAuMDUiLz4KPC9zdmc+')] opacity-20" />
      </div>

      <AnimatePresence>
        <AIAnalysisModal />
      </AnimatePresence>
      <ConfettiAnimation />
      
      <div className="flex-1 flex flex-col relative z-10">
        <motion.header 
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 100, damping: 15 }}
          className="mb-8 flex flex-col md:flex-row justify-between items-center gap-6 relative z-10"
        >
          <motion.div 
            whileHover={{ scale: 1.02, rotateX: 5, rotateY: 5 }}
            className="flex items-center gap-4 group cursor-pointer perspective-1000"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <motion.div 
              whileHover={{ rotate: 360, scale: 1.2 }}
              transition={{ duration: 0.8, ease: "backOut" }}
              className="bg-white dark:bg-gray-800 p-3 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 group-hover:border-primary/50 transition-colors shadow-primary/10 group-hover:shadow-primary/30"
            >
              <Sparkles className="text-primary animate-pulse" size={32} />
            </motion.div>
            <div style={{ transform: 'translateZ(20px)' }}>
              <h1 className="text-4xl font-black tracking-tight text-gradient drop-shadow-sm">
                Project Debrief
              </h1>
              <p className="text-xs font-medium text-gray-400 uppercase tracking-[0.3em] mt-1 group-hover:text-primary/70 transition-colors">
                Intelligent Meeting Intelligence
              </p>
            </div>
          </motion.div>

          <div className="flex items-center gap-3">
            <motion.button
              whileHover={{ scale: 1.1, y: -4, rotate: -2, boxShadow: "0 10px 20px rgba(0,0,0,0.1)" }}
              whileTap={{ scale: 0.9 }}
              onClick={clearToday}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
            >
              <RotateCcw size={18} />
              Reset
            </motion.button>
            
            <motion.button
              whileHover={{ 
                scale: 1.05, 
                y: -5,
                boxShadow: "0 20px 40px rgba(79, 70, 229, 0.5), 0 0 20px rgba(79, 70, 229, 0.5) inset" 
              }}
              whileTap={{ scale: 0.95 }}
              onClick={completeSession}
              disabled={isComplete}
              className={`relative overflow-hidden flex items-center gap-2 px-8 py-3 rounded-2xl text-sm font-black tracking-widest uppercase transition-all duration-300 ${
                isComplete 
                  ? 'bg-emerald-500 text-white opacity-80 cursor-default' 
                  : 'bg-primary text-white hover:bg-primary/90 border border-primary/50'
              }`}
            >
              {!isComplete && (
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 translate-x-[-150%] group-hover:animate-[shimmer_1.5s_infinite]" />
              )}
              {isComplete ? <CheckCircle2 size={18} /> : <Sparkles size={18} className="animate-pulse" />}
              {isComplete ? 'Session Finalized' : 'Finish & Analyze'}
            </motion.button>
          </div>
        </motion.header>

        <FiltersPanel onOpenSettings={() => setIsSettingsOpen(true)} />
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="flex flex-col lg:flex-row gap-8 flex-1"
        >
          <div className="flex flex-col flex-[3] gap-8 w-full min-w-0">
            <div className="sticky top-4 z-20">
              <InputBar />
            </div>
            
            <ListsGrid />
          </div>

          <div className="flex flex-col flex-1 gap-8 w-full lg:max-w-sm">
            <HealthScore />
            <HistoryTimeline />
            
            {isComplete && healthScore >= 90 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="premium-card p-6 border-emerald-500/30 bg-emerald-500/5 dark:bg-emerald-500/10 text-center relative overflow-hidden"
              >
                <div className="absolute -right-4 -top-4 text-emerald-500/10 rotate-12">
                  <Trophy size={80} />
                </div>
                <h4 className="text-emerald-500 font-bold text-lg mb-1 flex items-center justify-center gap-2">
                  <Trophy size={20} /> Exceptional Session!
                </h4>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  This meeting had incredible momentum. All decisions captured and actions assigned.
                </p>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default App;
