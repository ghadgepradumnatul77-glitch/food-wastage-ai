import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, TrendingUp, DollarSign, CloudRain } from 'lucide-react';

const Particle = ({ i }) => (
  <motion.div
    initial={{ x: 0, y: 0, opacity: 1, scale: 0 }}
    animate={{ 
      x: (Math.random() - 0.5) * 400, 
      y: (Math.random() - 0.5) * 400,
      opacity: 0,
      scale: Math.random() * 2
    }}
    transition={{ duration: 1.5, delay: Math.random() * 0.2 }}
    className="absolute w-2 h-2 rounded-full bg-emerald-400 pointer-events-none"
  />
);

const AnimatedCounter = ({ value, prefix = "", suffix = "" }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = parseFloat(value);
    const duration = 2000;
    const startTime = performance.now();

    const update = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out expo
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      
      const current = eased * end;
      setDisplayValue(current);

      if (progress < 1) requestAnimationFrame(update);
    };

    requestAnimationFrame(update);
  }, [value]);

  return (
    <span className="tabular-nums font-black">
      {prefix}{Number.isInteger(parseFloat(value)) ? Math.round(displayValue) : displayValue.toFixed(1)}{suffix}
    </span>
  );
};

export default function SustainabilityBurst({ data }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShow(true), 500);
    return () => clearTimeout(timer);
  }, []);

  if (!data) return null;

  return (
    <AnimatePresence>
      {show && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-br from-emerald-600 to-teal-700 rounded-3xl p-8 text-white relative overflow-hidden shadow-2xl shadow-emerald-500/20"
        >
          {/* Confetti Particles */}
          <div className="absolute inset-0 flex items-center justify-center">
            {[...Array(20)].map((_, i) => <Particle key={i} i={i} />)}
          </div>

          <div className="relative z-10 flex flex-col items-center text-center">
            <motion.div
              initial={{ rotate: -20, scale: 0 }}
              animate={{ rotate: 0, scale: 1 }}
              className="bg-white/20 p-3 rounded-2xl mb-4 backdrop-blur-md"
            >
              <Sparkles className="w-8 h-8 text-emerald-200" />
            </motion.div>

            <motion.h2 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="text-2xl font-black mb-2 leading-tight"
            >
              Eco Impact Celebration!
            </motion.h2>
            
            <motion.p 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="text-emerald-100/80 text-sm font-bold uppercase tracking-widest mb-8"
            >
              You just prevented <AnimatedCounter value={data.prevented_percent} suffix="%" /> food waste
            </motion.p>

            <div className="grid grid-cols-3 gap-4 w-full">
              {[
                { label: 'Money Saved', value: data.money_saved, icon: DollarSign, prefix: '$' },
                { label: 'CO₂ Reduced', value: data.co2_reduced, icon: CloudRain, suffix: 'kg' },
                { label: 'Eco Index', value: data.score, icon: TrendingUp }
              ].map((item, idx) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + idx * 0.1 }}
                  className="bg-white/10 border border-white/5 rounded-2xl p-4 backdrop-blur-md"
                >
                  <item.icon className="w-4 h-4 text-emerald-300 mx-auto mb-2 opacity-60" />
                  <p className="text-[10px] font-black text-emerald-200/50 uppercase tracking-wider mb-1">
                    {item.label}
                  </p>
                  <p className="text-xl font-black">
                    <AnimatedCounter value={item.value} prefix={item.prefix} suffix={item.suffix} />
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
