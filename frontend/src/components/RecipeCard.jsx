import { motion } from 'framer-motion';
import { Clock, TrendingDown, ChevronRight } from 'lucide-react';

const cardVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  visible: { 
    opacity: 1, y: 0, scale: 1,
    transition: { type: "spring", stiffness: 100, damping: 12 }
  }
};

export default function RecipeCard({ recipe, index }) {
  // Generate a procedural gradient background based on recipe name hash
  const getGradient = (name) => {
    const colors = [
      'from-violet-500/20 to-indigo-500/20',
      'from-emerald-500/20 to-teal-500/20',
      'from-rose-500/20 to-pink-500/20',
      'from-amber-500/20 to-orange-500/20',
      'from-blue-500/20 to-cyan-500/20'
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return colors[Math.abs(hash) % colors.length];
  };

  return (
    <motion.div
      variants={cardVariants}
      whileHover={{ 
        scale: 1.02, 
        backgroundColor: 'rgba(255,255,255,0.08)',
        boxShadow: '0 0 30px rgba(139,92,246,0.15)',
        borderColor: 'rgba(139,92,246,0.3)'
      }}
      className="bg-white/[0.04] border border-white/[0.06] rounded-3xl p-5 transition-colors cursor-pointer group relative overflow-hidden"
    >
      {/* Recipe Image Placeholder */}
      <div className={`w-full h-32 rounded-2xl mb-4 bg-gradient-to-br ${getGradient(recipe.recipe)} flex items-center justify-center relative overflow-hidden border border-white/5`}>
         <div className="absolute inset-0 opacity-20 grayscale scale-150 blur-xl">🥗</div>
         <span className="text-4xl filter drop-shadow-lg scale-125 group-hover:scale-150 transition-transform duration-500">
           {recipe.recipe.toLowerCase().includes('salad') ? '🥗' : 
            recipe.recipe.toLowerCase().includes('soup') ? '🥣' : 
            recipe.recipe.toLowerCase().includes('juice') ? '🥤' : 
            recipe.recipe.toLowerCase().includes('toast') ? '🍞' : '🍳'}
         </span>
         <div className="absolute top-3 right-3 bg-violet-500 text-white text-[10px] font-black px-2 py-1 rounded-full shadow-lg">
           {(recipe.match_count / recipe.total_needed * 100).toFixed(0)}% MATCH
         </div>
      </div>

      <div className="space-y-3">
        <h3 className="font-bold text-white text-lg group-hover:text-violet-300 transition-colors leading-tight">
          {recipe.recipe}
        </h3>
        
        <p className="text-xs text-slate-400 capitalize line-clamp-2">
          {recipe.ingredients.join(' • ')}
        </p>
        
        <div className="pt-2 flex items-center justify-between">
          <div className="flex gap-3">
            <span className="flex items-center gap-1 text-[11px] text-emerald-400 font-black">
              <TrendingDown className="w-3.5 h-3.5" />
              -{recipe.waste_reduction}% WASTE
            </span>
            <span className="flex items-center gap-1 text-[11px] text-slate-500 font-bold uppercase">
              <Clock className="w-3.5 h-3.5" />
              {recipe.time}
            </span>
          </div>
          
          <button className="bg-violet-500/20 hover:bg-violet-500 text-violet-400 hover:text-white text-[11px] font-black py-2 px-4 rounded-xl transition-all flex items-center gap-1 ripple">
            COOK NOW <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
