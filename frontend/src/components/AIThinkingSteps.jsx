import { motion } from 'framer-motion';
import { Database, Zap, Search, ChefHat, CheckCircle2 } from 'lucide-react';

const steps = [
  { id: 1, label: 'Detecting food objects', icon: Search, color: 'text-blue-400', bg: 'bg-blue-500/10' },
  { id: 2, label: 'Analyzing freshness & spoilage', icon: Zap, color: 'text-amber-400', bg: 'bg-amber-500/10' },
  { id: 3, label: 'Predicting food waste risk', icon: Database, color: 'text-rose-400', bg: 'bg-rose-500/10' },
  { id: 4, label: 'Generating zero-waste recipes', icon: ChefHat, color: 'text-violet-400', bg: 'bg-violet-500/10' },
];

export default function AIThinkingSteps({ currentStep }) {
  return (
    <div className="space-y-4">
      {steps.map((step, idx) => {
        const isActive = currentStep === step.id;
        const isCompleted = currentStep > step.id;
        const isWaiting = currentStep < step.id;

        return (
          <motion.div
            key={step.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.1 }}
            className={`p-4 rounded-2xl border transition-all duration-500 ${
              isActive ? 'bg-white/5 border-white/20 shadow-xl' : 
              isCompleted ? 'bg-emerald-500/5 border-emerald-500/20 opacity-80' : 
              'bg-transparent border-white/5 opacity-40'
            }`}
          >
            <div className="flex items-center gap-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                isCompleted ? 'bg-emerald-500/20' : step.bg
              }`}>
                {isCompleted ? (
                   <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                ) : (
                   <step.icon className={`w-5 h-5 ${step.color}`} />
                )}
              </div>
              
              <div className="flex-1">
                <div className="flex justify-between items-center mb-1.5">
                  <p className={`text-xs font-bold ${isActive ? 'text-white' : 'text-slate-400'}`}>
                    {step.label}
                  </p>
                  {isActive && (
                    <span className="text-[10px] font-black text-emerald-400 animate-pulse uppercase tracking-widest">Processing</span>
                  )}
                </div>
                
                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: isCompleted ? '100%' : isActive ? '60%' : '0%' }}
                    transition={{ duration: isActive ? 2 : 0.5 }}
                    className={`h-full rounded-full ${
                      isCompleted ? 'bg-emerald-500' : 
                      isActive ? 'bg-gradient-to-r from-blue-500 to-teal-500' : 
                      'bg-slate-700'
                    }`}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
