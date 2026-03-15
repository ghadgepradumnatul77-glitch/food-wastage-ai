import { motion } from 'framer-motion';
import { Sparkles, MessageSquare } from 'lucide-react';

export default function AIInsightPanel({ aiFeedback }) {
  if (!aiFeedback) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 100, damping: 15 }}
      className={`rounded-3xl p-6 border backdrop-blur-2xl shadow-2xl relative overflow-hidden ${
        aiFeedback.urgency === 'high' ? 'bg-rose-500/10 border-rose-500/20 shadow-rose-500/10' : 
        aiFeedback.urgency === 'medium' ? 'bg-amber-500/10 border-amber-500/20 shadow-amber-500/10' : 
        'bg-emerald-500/10 border-emerald-500/20 shadow-emerald-500/10'
      }`}
    >
      <div className="absolute -right-8 -top-8 opacity-10">
        <Sparkles className="w-32 h-32" />
      </div>

      <div className="flex items-start gap-5 relative z-10">
        <div className={`p-3 rounded-2xl shrink-0 ${
          aiFeedback.urgency === 'high' ? 'bg-rose-500/20' : 
          aiFeedback.urgency === 'medium' ? 'bg-amber-500/20' : 
          'bg-emerald-500/20'
        }`}>
          <MessageSquare className={`w-6 h-6 ${
            aiFeedback.urgency === 'high' ? 'text-rose-400' : 
            aiFeedback.urgency === 'medium' ? 'text-amber-400' : 
            'text-emerald-400'
          }`} />
        </div>
        
        <div>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">AI Deep Analysis</p>
          <div className="space-y-3">
            {aiFeedback.messages.map((m, i) => (
              <motion.p 
                key={i}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.1 }}
                className="text-base text-slate-200 leading-relaxed font-medium"
              >
                {m}
              </motion.p>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
