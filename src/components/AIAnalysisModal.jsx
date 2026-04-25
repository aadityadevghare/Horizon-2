import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, BrainCircuit, Loader2, FileText, CheckCircle2 } from 'lucide-react';
import { useStore } from '../store/useStore';

export default function AIAnalysisModal() {
  const isAnalyzing = useStore((state) => state.isAnalyzing);
  const healthScore = useStore((state) => state.healthScore) || 0;
  
  const [step, setStep] = React.useState(0);

  React.useEffect(() => {
    if (isAnalyzing) {
      setStep(0);
      const timeouts = [
        setTimeout(() => setStep(1), 800),
        setTimeout(() => setStep(2), 1600),
        setTimeout(() => setStep(3), 2400)
      ];
      return () => timeouts.forEach(clearTimeout);
    }
  }, [isAnalyzing]);

  if (!isAnalyzing) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/80 backdrop-blur-xl"
      />
      
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 40 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="relative w-full max-w-lg bg-gray-900 rounded-[32px] shadow-[0_0_100px_rgba(79,70,229,0.3)] overflow-hidden border border-white/10"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-purple-500/20 opacity-50" />
        
        <div className="relative p-10 flex flex-col items-center text-center">
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            className="w-24 h-24 mb-8 rounded-full border-2 border-primary/30 border-t-primary border-r-primary flex items-center justify-center relative shadow-[0_0_40px_rgba(79,70,229,0.5)]"
          >
            <motion.div 
               animate={{ scale: [1, 1.2, 1] }}
               transition={{ duration: 2, repeat: Infinity }}
            >
              <BrainCircuit className="text-primary w-10 h-10" />
            </motion.div>
          </motion.div>

          <h2 className="text-3xl font-black text-white tracking-tight mb-2 flex items-center gap-2">
            <Sparkles className="text-primary" /> AI Analysis
          </h2>
          <p className="text-sm text-gray-400 font-medium mb-10">
            Generating intelligent meeting debrief...
          </p>

          <div className="w-full space-y-4">
            <StepItem active={step >= 0} completed={step > 0} icon={<FileText size={18} />} text="Synthesizing discussions..." />
            <StepItem active={step >= 1} completed={step > 1} icon={<CheckCircle2 size={18} />} text="Extracting key decisions..." />
            <StepItem active={step >= 2} completed={step > 2} icon={<BrainCircuit size={18} />} text="Evaluating team alignment..." />
          </div>
          
          <div className="mt-10 w-full h-1.5 bg-gray-800 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: '0%' }}
              animate={{ width: '100%' }}
              transition={{ duration: 3, ease: "linear" }}
              className="h-full bg-gradient-to-r from-primary to-purple-500"
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function StepItem({ active, completed, icon, text }) {
  return (
    <motion.div 
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: active ? 1 : 0.3, x: 0 }}
      className={`flex items-center gap-4 p-3 rounded-xl transition-colors ${completed ? 'bg-emerald-500/10 border border-emerald-500/20' : active ? 'bg-primary/10 border border-primary/20' : 'bg-white/5 border border-white/5'}`}
    >
      <div className={`${completed ? 'text-emerald-400' : active ? 'text-primary animate-pulse' : 'text-gray-500'}`}>
        {completed ? <CheckCircle2 size={18} /> : icon}
      </div>
      <span className={`text-sm font-bold tracking-wide ${completed ? 'text-emerald-100' : active ? 'text-white' : 'text-gray-500'}`}>
        {text}
      </span>
      {active && !completed && (
        <Loader2 className="ml-auto w-4 h-4 text-primary animate-spin" />
      )}
    </motion.div>
  );
}
