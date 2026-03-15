import { useState, useRef, useEffect, useCallback } from 'react';
import axios from 'axios';
import { 
  Upload, Camera, Leaf, AlertTriangle, ChefHat, Activity, 
  Flame, Droplets, X, PlayCircle, Sparkles, Clock, 
  TrendingDown, MessageSquare, ScanLine, ChevronRight, Package, Layers, Zap
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import CameraView from './components/CameraView';
import ScanControls from './components/ScanControls';
import ScanningOverlay from './components/ScanningOverlay';
import AIThinkingSteps from './components/AIThinkingSteps';
import AIInsightPanel from './components/AIInsightPanel';
import RecipeCard from './components/RecipeCard';
import SustainabilityBurst from './components/SustainabilityBurst';
import { motion, AnimatePresence } from 'framer-motion';

const MOCK_DETECTIONS = [
  { name: 'apple', category: 'fruit', confidence: 0.92, freshness: 'Fresh', box: [10, 20, 30, 45], quantity: 2 },
  { name: 'milk', category: 'dairy', confidence: 0.88, freshness: 'Expiring Soon', box: [40, 15, 60, 55], quantity: 1 },
  { name: 'spinach', category: 'vegetable', confidence: 0.85, freshness: 'Wilting', box: [65, 30, 90, 70], quantity: 1 }
];

const MOCK_RISK = {
  apple: { risk: 'low', confidence: 0.95, action: 'Keep in crisper drawer' },
  milk: { risk: 'high', confidence: 0.82, action: 'Consume within 24 hours' },
  spinach: { risk: 'medium', confidence: 0.78, action: 'Use for smoothie today' }
};

const MOCK_RECIPES = [
  { recipe: 'Green Glow Smoothie', ingredients: ['spinach', 'apple'], match_count: 2, total_needed: 3, waste_reduction: 45, time: '5m' },
  { recipe: 'Creamy Apple Oats', ingredients: ['apple', 'milk'], match_count: 2, total_needed: 4, waste_reduction: 30, time: '10m' }
];

const MOCK_SUSTAINABILITY = {
  score: 84, prevented_percent: 28.5, money_saved: 12.40, co2_reduced: 4.2,
  weekly_trend: [{name:'Mon',score:65}, {name:'Tue',score:70}, {name:'Wed',score:68}, {name:'Thu',score:75}, {name:'Fri',score:82}, {name:'Sat',score:84}, {name:'Sun',score:88}]
};

const MOCK_FEEDBACK = {
  urgency: 'high',
  messages: [
    "3 food items in your fridge may expire soon.",
    "Using your spinach today could reduce waste by 35%."
  ]
};

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// Category colors & icons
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

export default function App() {
  const [image, setImage] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);
  const [inputMode, setInputMode] = useState('upload');
  const [isDragging, setIsDragging] = useState(false);
  
  const [loadingStep, setLoadingStep] = useState(0);
  const [detectedItems, setDetectedItems] = useState([]);
  const [categorySummary, setCategorySummary] = useState({});
  const [rawCount, setRawCount] = useState(0);
  const [riskData, setRiskData] = useState({});
  const [recipes, setRecipes] = useState([]);
  const [sustainabilityData, setSustainabilityData] = useState(null);
  const [aiFeedback, setAiFeedback] = useState(null);
  
  const [demoMode, setDemoMode] = useState(false);
  const [demoDayOffset, setDemoDayOffset] = useState(0);
  
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  // ─── Drag & Drop ───
  const handleDragOver = useCallback((e) => { e.preventDefault(); setIsDragging(true); }, []);
  const handleDragLeave = useCallback(() => setIsDragging(false), []);
  const handleDrop = useCallback((e) => {
    e.preventDefault(); setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file?.type.startsWith('image/')) { setImage(file); setImageUrl(URL.createObjectURL(file)); resetDashboard(); }
  }, []);

  const handleImageUpload = (e) => {
    if (e.target.files?.[0]) { const f = e.target.files[0]; setImage(f); setImageUrl(URL.createObjectURL(f)); resetDashboard(); }
  };

  const resetDashboard = () => {
    setDetectedItems([]); setRiskData({}); setRecipes([]); setSustainabilityData(null);
    setAiFeedback(null); setLoadingStep(0); setDemoDayOffset(0); setCategorySummary({}); setRawCount(0);
  };
  const clearAll = () => { setImage(null); setImageUrl(null); setInputMode('upload'); resetDashboard(); };

  // ─── Camera ───
  const handleCameraCapture = async (base64Data) => {
    setInputMode('upload'); setImageUrl(base64Data); setImage(null); resetDashboard();
    try {
      setLoadingStep(1);
      const res = await axios.post(`${API_URL}/scan-image`, { frame: base64Data });
      setDetectedItems(res.data.detected_items);
      setCategorySummary(res.data.category_summary || {});
      setRawCount(res.data.raw_count || res.data.detected_items.length);
      await runRemainingPipeline(res.data.detected_items, res.data.category_summary || {});
    } catch (err) { console.error(err); setLoadingStep(0); }
  };

  // ─── Bounding Boxes with category labels ───
  const drawBoxes = (items, currentRiskData, imgSrc) => {
    const canvas = canvasRef.current;
    if (!canvas || !imgSrc) return;
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      canvas.width = img.width; canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      ctx.font = 'bold 16px Inter, system-ui, sans-serif';
      ctx.textBaseline = 'top';

      items.forEach((item, i) => {
        if (!item.box || item.box.length !== 4) return;
        const [x1, y1, x2, y2] = item.box;
        const riskObj = currentRiskData[item.name];
        let color = '#10B981';
        if (riskObj?.risk === 'high') color = '#EF4444';
        else if (riskObj?.risk === 'medium') color = '#F59E0B';

        setTimeout(() => {
          ctx.strokeStyle = color; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.roundRect(x1, y1, x2-x1, y2-y1, 5); ctx.stroke();
          
          const cat = item.category ? item.category.charAt(0).toUpperCase() + item.category.slice(1) : '';
          const qty = item.quantity > 1 ? ` x${item.quantity}` : '';
          const label = `${item.name}${qty} (${cat}) ${(item.confidence*100).toFixed(0)}%`;
          const tw = ctx.measureText(label).width;
          ctx.fillStyle = color;
          ctx.beginPath(); ctx.roundRect(x1, y1-24, tw+12, 24, 3); ctx.fill();
          ctx.fillStyle = '#FFF'; ctx.fillText(label, x1+6, y1-20);
        }, i * 200);
      });
    };
    img.src = imgSrc;
  };

  // ─── Pipeline Steps 2-5 ───
  const runRemainingPipeline = async (itemsInfo, catSummary) => {
    const itemNames = itemsInfo.map(i => i.name);
    const defaultDays = {"apple":7,"banana":4,"tomato":5,"milk":7,"spinach":3,"juice":5,"egg":10,"bread":5,"onion":14,"potato":14,"carrot":14,"cucumber":5,"cheese":14,"yogurt":10,"chicken":2,"orange":10,"canned_food":90,"tupperware":365};

    setLoadingStep(2);
    const expiry_dict = {};
    itemsInfo.forEach(item => {
      expiry_dict[item.name] = Math.max(0, (defaultDays[item.name] || 7) - demoDayOffset);
    });
    const riskRes = await axios.post(`${API_URL}/predict-waste`, {
      items: itemsInfo.map(i => ({name: i.name, freshness: i.freshness, category: i.category || 'fruit'})),
      expiry_dict
    });
    setRiskData(riskRes.data);
    drawBoxes(itemsInfo, riskRes.data, imageUrl);

    setLoadingStep(3);
    const expiringItems = Object.keys(riskRes.data).filter(k => riskRes.data[k].risk === 'high' || riskRes.data[k].risk === 'medium');
    const recipeRes = await axios.post(`${API_URL}/generate-recipe`, { ingredients: itemNames, expiring_ingredients: expiringItems });
    setRecipes(recipeRes.data.recipes);

    setLoadingStep(4);
    const scoreRes = await axios.post(`${API_URL}/sustainability-score`, {
      tracked_items: itemNames.length, expiring_used: expiringItems.length, waste_avoided: expiringItems.length
    });
    setSustainabilityData(scoreRes.data);

    const feedbackRes = await axios.post(`${API_URL}/ai-feedback`, {
      detected_items: itemNames, risk_data: riskRes.data, category_summary: catSummary
    });
    setAiFeedback(feedbackRes.data);
    setLoadingStep(5);
  };

  // ─── Pipeline Execution ───
  const processImage = async () => {
    if (!image && !demoMode) return;
    
    if (demoMode) {
      runDemoFlow();
      return;
    }

    try {
      setLoadingStep(1);
      const formData = new FormData();
      if (image) formData.append('file', image);
      const uploadRes = await axios.post(`${API_URL}/upload-image`, formData);
      const d = uploadRes.data;
      setDetectedItems(d.detected_items);
      setCategorySummary(d.category_summary || {});
      setRawCount(d.raw_count || d.detected_items.length);
      await runRemainingPipeline(d.detected_items, d.category_summary || {});
    } catch (err) { console.error(err); alert('Pipeline failed.'); setLoadingStep(0); }
  };

  const runDemoFlow = () => {
    resetDashboard();
    setLoadingStep(1);
    
    // Step 1: Detect (1.5s)
    setTimeout(() => {
      setLoadingStep(2);
      setDetectedItems(MOCK_DETECTIONS);
      setRawCount(3);
      setCategorySummary({ fruit: 1, dairy: 1, vegetable: 1 });
    }, 1500);

    // Step 2: Risk (3s)
    setTimeout(() => {
      setLoadingStep(3);
      setRiskData(MOCK_RISK);
    }, 3000);

    // Step 3: Recipes (4.5s)
    setTimeout(() => {
      setLoadingStep(4);
      setRecipes(MOCK_RECIPES);
      setAiFeedback(MOCK_FEEDBACK);
    }, 4500);

    // Step 4: Impact (6s)
    setTimeout(() => {
      setLoadingStep(5);
      setSustainabilityData(MOCK_SUSTAINABILITY);
    }, 6000);
  };

  useEffect(() => { if(loadingStep === 5 && demoMode) processImage(); }, [demoDayOffset]);

  const stepLabels = ['','Detecting food categories with YOLOv8...','Classifying foods & predicting waste...','Generating recipes from detected items...','Computing sustainability impact...'];

  // ─── Helpers ───
  const getRiskStyle = (risk) => {
    if (risk === 'high') return { bg: 'bg-rose-500/10', border: 'border-rose-500/20', text: 'text-rose-400', icon: <AlertTriangle className="w-3.5 h-3.5"/> };
    if (risk === 'medium') return { bg: 'bg-amber-500/10', border: 'border-amber-500/20', text: 'text-amber-400', icon: <Flame className="w-3.5 h-3.5"/> };
    return { bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', text: 'text-emerald-400', icon: <Leaf className="w-3.5 h-3.5"/> };
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 text-slate-200 font-sans">
      {/* ═══ Header ═══ */}
      <header className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-2xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="bg-gradient-to-br from-emerald-400 to-teal-500 p-2 rounded-xl shadow-lg shadow-emerald-500/20"><Leaf className="w-5 h-5 text-white" /></div>
              <div className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tight text-white">EcoFridge AI</h1>
              <p className="text-[9px] font-semibold text-emerald-400/80 uppercase tracking-widest">Multi-Stage Detection V6</p>
            </div>
          </div>
          <div className="flex items-center bg-white/5 rounded-full px-4 py-1.5 border border-white/10">
            <span className="text-slate-400 text-xs font-bold mr-3">Demo</span>
            <button onClick={() => {setDemoMode(!demoMode); if(!demoMode) setDemoDayOffset(0);}}
              className={`relative inline-flex h-5 w-10 items-center rounded-full transition-all ${demoMode ? 'bg-gradient-to-r from-amber-400 to-orange-500 shadow-md shadow-amber-500/30' : 'bg-slate-700'}`}>
              <span className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-all ${demoMode ? 'translate-x-5' : 'translate-x-1'}`} />
            </button>
          </div>
        </div>
      </header>

      {/* ═══ Landing Intro ═══ */}
      <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-blue-600 animate-gradient-shift py-12 px-6 border-b border-white/10 shadow-inner">
        <div className="max-w-7xl mx-auto text-center">
          <motion.h2 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-black text-white mb-4 tracking-tight"
          >
            EcoFridge AI
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-emerald-50/80 text-lg font-bold tracking-wide uppercase"
          >
            Smart Food Waste Prevention — Hackathon Edition
          </motion.p>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
          
          {/* ═══ LEFT: Scanner ═══ */}
          <div className="xl:col-span-5 space-y-6">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white/[0.04] backdrop-blur-xl rounded-[2.5rem] p-6 border border-white/[0.06] shadow-2xl sticky top-24"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-black text-white flex items-center gap-3">
                  <div className="p-2 bg-emerald-500/20 rounded-xl">
                    <ScanLine className="w-5 h-5 text-emerald-400" />
                  </div>
                  Food Scanner
                </h2>
                {(image || imageUrl) && (
                  <motion.button 
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={clearAll} 
                    className="p-2 hover:bg-white/10 rounded-xl text-slate-500 hover:text-rose-400 transition-colors"
                  >
                    <X className="w-5 h-5"/>
                  </motion.button>
                )}
              </div>
              
              <ScanControls activeMode={inputMode} onUploadClick={() => setInputMode('upload')} onCameraClick={() => setInputMode('camera')} />
              
              <div className="relative w-full aspect-[4/3] rounded-3xl overflow-hidden border border-white/10 bg-black/40 group mt-6">
                {inputMode === 'camera' && !imageUrl ? (
                  <CameraView onCapture={handleCameraCapture} onClose={() => setInputMode('upload')} />
                ) : !imageUrl ? (
                  <label className={`absolute inset-0 flex flex-col items-center justify-center cursor-pointer transition-all ${isDragging ? 'bg-emerald-500/20' : 'hover:bg-white/5'}`}
                    onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}>
                    <motion.div 
                      animate={isDragging ? { scale: 1.1, rotate: 5 } : {}}
                      className={`w-20 h-20 rounded-3xl flex items-center justify-center mb-4 shadow-2xl ${isDragging ? 'bg-emerald-500 text-white' : 'bg-white/5 text-slate-400'}`}
                    >
                      <Upload className="w-8 h-8" />
                    </motion.div>
                    <p className="text-lg font-black text-slate-200">{isDragging ? 'Drop Image Here' : 'Upload Fridge Photo'}</p>
                    <p className="text-xs text-slate-500 mt-2 font-bold uppercase tracking-widest">Supports JPEG, PNG</p>
                    <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                ) : (
                  <div className="relative w-full h-full flex items-center justify-center">
                    <img 
                      src={imageUrl} 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                      alt="Fridge"
                    />
                    <ScanningOverlay 
                      loadingStep={loadingStep} 
                      detectedItems={detectedItems} 
                      riskData={riskData}
                    />
                  </div>
                )}
              </div>

              <div className="mt-6">
                {loadingStep > 0 && loadingStep < 5 ? (
                  <div className="space-y-4">
                    <div className="flex justify-between items-end">
                      <div>
                        <p className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.2em] mb-1">AI Engine Processing</p>
                        <p className="text-base font-black text-white">{stepLabels[loadingStep]}</p>
                      </div>
                      <span className="text-lg font-black text-emerald-400">{loadingStep*25}%</span>
                    </div>
                    <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${loadingStep*25}%` }}
                        className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-500 rounded-full" 
                      />
                    </div>
                  </div>
                ) : (
                  <motion.button 
                    whileHover={{ scale: 1.02, boxShadow: '0 0 20px rgba(16,185,129,0.3)' }}
                    whileTap={{ scale: 0.98 }}
                    onClick={processImage} 
                    disabled={!image && !demoMode}
                    className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-black py-4 px-8 rounded-2xl transition-all disabled:opacity-20 disabled:cursor-not-allowed flex items-center justify-center gap-3 ripple group shadow-xl"
                  >
                    <PlayCircle className="w-6 h-6 group-hover:rotate-12 transition-transform" /> 
                    START SMART SCAN
                  </motion.button>
                )}
              </div>

              {demoMode && loadingStep === 5 && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center justify-between"
                >
                  <div>
                    <p className="font-black text-amber-400 text-xs flex items-center gap-2">
                      <Flame className="w-4 h-4"/> SPOILAGE SIMULATOR
                    </p>
                    <p className="text-[11px] text-amber-500/70 font-bold uppercase tracking-widest mt-1">Current Shift: +{demoDayOffset} Days</p>
                  </div>
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setDemoDayOffset(p => p+2)} 
                    className="bg-amber-500 text-white text-[11px] font-black py-2 px-5 rounded-xl shadow-lg shadow-amber-500/20"
                  >
                    FAST FORWARD
                  </motion.button>
                </motion.div>
              )}
            </motion.div>
          </div>

          {/* ═══ RIGHT: Dashboard ═══ */}
          <div className="xl:col-span-7">
            <AnimatePresence mode="wait">
              {loadingStep === 0 && (
                <motion.div 
                  key="empty"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="h-full bg-white/[0.02] rounded-[2.5rem] border border-white/[0.06] flex flex-col items-center justify-center p-12 text-center min-h-[600px] shadow-inner"
                >
                  <motion.div 
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    className="w-24 h-24 bg-emerald-500/10 rounded-[2rem] flex items-center justify-center mb-8 border border-emerald-500/20"
                  >
                    <Activity className="w-10 h-10 text-emerald-400" />
                  </motion.div>
                  <h3 className="text-2xl font-black text-white mb-3 tracking-tight">System Ready for Analysis</h3>
                  <p className="text-slate-400 text-base max-w-sm leading-relaxed">
                    EcoFridge AI uses neural networks to detect freshness levels and optimize your consumption flow.
                  </p>
                </motion.div>
              )}

              {loadingStep > 0 && loadingStep < 5 && (
                <motion.div 
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-6"
                >
                  <div className="bg-white/5 rounded-3xl p-8 border border-white/10">
                    <h3 className="text-xl font-black text-white mb-6 flex items-center gap-3">
                      <Zap className="w-6 h-6 text-amber-400" />
                      AI Core Workflow
                    </h3>
                    <AIThinkingSteps currentStep={loadingStep} />
                  </div>
                </motion.div>
              )}

              {loadingStep === 5 && (
                <motion.div 
                  key="results"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  {/* Sustainability Burst */}
                  <SustainabilityBurst data={sustainabilityData} />

                  {/* AI Deep Insights */}
                  <AIInsightPanel aiFeedback={aiFeedback} />

                  {/* Detection Grid */}
                  <div className="bg-white/[0.04] backdrop-blur-xl rounded-[2.5rem] border border-white/[0.06] p-8 shadow-xl">
                    <div className="flex items-center justify-between mb-8">
                      <div>
                        <h2 className="text-xl font-black text-white flex items-center gap-3">
                          <Package className="w-6 h-6 text-teal-400" /> 
                          Detected Inventory
                        </h2>
                        <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.2rem] mt-1 ml-9">
                          {rawCount} total items identified
                        </p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {detectedItems.map((item, idx) => {
                        const rData = riskData[item.name] || { risk: 'low', action: 'Stable' };
                        const rs = getRiskStyle(rData.risk);
                        const catStyle = CATEGORY_STYLES[item.category] || CATEGORY_STYLES.container;

                        return (
                          <motion.div 
                            key={idx} 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            className={`p-5 rounded-3xl border ${rs.bg} ${rs.border} group transition-all duration-300 hover:shadow-lg relative overflow-hidden`}
                          >
                            <div className="flex justify-between items-start mb-4">
                              <span className={`text-[9px] font-black uppercase px-2.5 py-1 rounded-full ${catStyle.bg} ${catStyle.text} border border-white/5`}>
                                {catStyle.badge} {item.category}
                              </span>
                              <div className={`p-1.5 rounded-lg ${rs.bg} border ${rs.border}`}>
                                {rs.icon}
                              </div>
                            </div>
                            
                            <h4 className="text-lg font-black text-white capitalize mb-1">{item.name}</h4>
                            <p className={`text-[11px] font-black uppercase tracking-widest ${rs.text}`}>{item.freshness}</p>
                            
                            <div className="mt-4 flex items-center justify-between">
                              <span className="text-[10px] font-bold text-slate-500">{(item.confidence*100).toFixed(0)}% Match</span>
                              {item.quantity > 1 && <span className="text-[10px] font-black bg-white/5 px-2 py-0.5 rounded-lg">QTY: {item.quantity}</span>}
                            </div>
                            
                            <div className={`mt-4 pt-4 border-t ${rs.border}`}>
                              <p className="text-xs text-slate-300/80 font-medium leading-relaxed italic">
                                "{rData.action}"
                              </p>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Recipes */}
                  <div className="space-y-4">
                    <h2 className="text-xl font-black text-white flex items-center gap-3 px-4">
                      <ChefHat className="w-6 h-6 text-violet-400" /> 
                      Smart Kitchen Recommendations
                    </h2>
                    <motion.div 
                      className="grid grid-cols-1 md:grid-cols-2 gap-4"
                      initial="hidden"
                      animate="visible"
                      variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
                    >
                      {recipes.map((r, i) => <RecipeCard key={i} recipe={r} index={i} />)}
                    </motion.div>
                  </div>

                  {/* Trends */}
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="bg-slate-900 shadow-2xl rounded-[2.5rem] border border-white/5 p-8 h-[300px] flex flex-col"
                  >
                    <div className="flex justify-between items-center mb-6">
                      <h2 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em]">Efficiency Trend</h2>
                      <div className="flex gap-2">
                        <div className="w-3 h-3 bg-emerald-500 rounded-full" />
                        <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Sustainability Index</span>
                      </div>
                    </div>
                    <div className="flex-grow w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={sustainabilityData.weekly_trend}>
                          <defs>
                            <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#10B981" stopOpacity={0.4}/>
                              <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.02)" />
                          <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill:'#475569',fontSize:10,fontWeight:800}} />
                          <YAxis axisLine={false} tickLine={false} tick={{fill:'#475569',fontSize:10,fontWeight:800}} />
                          <Tooltip 
                            contentStyle={{borderRadius:'20px',border:'1px solid rgba(255,255,255,0.1)',background:'rgba(15,23,42,0.95)',backdropBlur:'10px',color:'#e2e8f0'}} 
                            itemStyle={{fontWeight:'900',fontSize:'12px',color:'#10B981'}}
                          />
                          <Area type="monotone" dataKey="score" stroke="#10B981" strokeWidth={4} fillOpacity={1} fill="url(#cg)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}
