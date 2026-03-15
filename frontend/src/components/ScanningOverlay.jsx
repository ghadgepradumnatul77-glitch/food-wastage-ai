import { motion, AnimatePresence } from 'framer-motion';

const CATEGORY_STYLES = {
  fruit:          { bg: 'bg-pink-500/15', border: 'border-pink-500/25', text: 'text-pink-400', badge: '🍎' },
  vegetable:      { bg: 'bg-green-500/15', border: 'border-green-500/25', text: 'text-green-400', badge: '🥬' },
  dairy:          { bg: 'bg-blue-500/15', border: 'border-blue-500/25', text: 'text-blue-400', badge: '🥛' },
  drink:          { bg: 'bg-cyan-500/15', border: 'border-cyan-500/25', text: 'text-cyan-400', badge: '🧃' },
  meat:           { bg: 'bg-red-500/15', border: 'border-red-500/25', text: 'text-red-400', badge: '🥩' },
  bread:          { bg: 'bg-amber-500/15', border: 'border-amber-500/25', text: 'text-amber-400', badge: '🍞' },
  packaged_food:  { bg: 'bg-violet-500/15', border: 'border-violet-500/25', text: 'text-violet-400', badge: '📦' },
  container:      { bg: 'bg-slate-500/15', border: 'border-slate-500/25', text: 'text-slate-400', badge: '🫙' },
};

export default function ScanningOverlay({ loadingStep, detectedItems, riskData, imageRef }) {
  if (loadingStep === 0) return null;

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl">
      {/* Moving Scan Line */}
      {loadingStep > 0 && loadingStep < 5 && (
        <motion.div 
          className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent z-10 shadow-[0_0_15px_rgba(16,185,129,0.5)]"
          initial={{ top: '-5%' }}
          animate={{ top: '105%' }}
          transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
        />
      )}

      {/* Heatmap effect (Part 5) */}
      <AnimatePresence>
        {loadingStep >= 3 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.2 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0"
          >
            {detectedItems.map((item, idx) => {
              const risk = riskData[item.name]?.risk || 'low';
              const color = risk === 'high' ? 'rgba(239, 68, 68, 0.4)' : 
                           risk === 'medium' ? 'rgba(245, 158, 11, 0.4)' : 
                           'rgba(16, 185, 129, 0.4)';
              if (!item.box) return null;
              const [x1, y1, x2, y2] = item.box;
              return (
                <div 
                  key={`heatmap-${idx}`}
                  className="absolute blur-3xl rounded-full"
                  style={{
                    left: `${x1}%`,
                    top: `${y1}%`,
                    width: `${x2-x1}%`,
                    height: `${y2-y1}%`,
                    background: color,
                    transform: 'translate(-10%, -10%) scale(1.5)'
                  }}
                />
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scanning Text */}
      {loadingStep > 0 && loadingStep < 5 && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-slate-900/80 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 z-20">
          <motion.p 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs font-bold text-emerald-400 flex items-center gap-2"
          >
            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
            AI analyzing fridge contents...
          </motion.p>
        </div>
      )}

      {/* Bounding Boxes (Part 3) */}
      <div className="absolute inset-0">
        <AnimatePresence>
          {loadingStep >= 2 && detectedItems.map((item, idx) => {
            if (!item.box) return null;
            const [x1, y1, x2, y2] = item.box;
            const risk = riskData[item.name]?.risk || 'low';
            const colorClass = risk === 'high' ? 'border-rose-500 shadow-rose-500/30' : 
                               risk === 'medium' ? 'border-amber-500 shadow-amber-500/30' : 
                               'border-emerald-500 shadow-emerald-500/30';
            const textColorClass = risk === 'high' ? 'text-rose-400' : 
                                   risk === 'medium' ? 'text-amber-400' : 
                                   'text-emerald-400';
            const bgColorClass = risk === 'high' ? 'bg-rose-500' : 
                                 risk === 'medium' ? 'bg-amber-500' : 
                                 'bg-emerald-500';
            
            const catStyle = CATEGORY_STYLES[item.category] || CATEGORY_STYLES.container;

            return (
              <motion.div
                key={`box-${idx}`}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.15, duration: 0.4 }}
                className={`absolute border-2 rounded-lg ${colorClass} shadow-[0_0_10px_inset]`}
                style={{
                  left: `${x1}%`,
                  top: `${y1}%`,
                  width: `${x2-x1}%`,
                  height: `${y2-y1}%`
                }}
              >
                {/* Tag */}
                <div className={`absolute -top-7 left-0 flex items-center gap-1.5 whitespace-nowrap`}>
                  <div className={`${bgColorClass} text-white px-2 py-0.5 rounded text-[10px] font-black shadow-lg`}>
                    {catStyle.badge} {item.name}
                  </div>
                  <div className="bg-slate-900/90 backdrop-blur-sm border border-white/10 px-1.5 py-0.5 rounded text-[9px] font-bold text-white shadow-lg">
                    {(item.confidence * 100).toFixed(0)}%
                  </div>
                </div>
                
                {/* Freshness Indicator */}
                <div className={`absolute -bottom-6 left-0 ${textColorClass} text-[8px] font-black uppercase tracking-widest drop-shadow-md`}>
                   {item.freshness}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
