import { Camera, Upload } from 'lucide-react';

export default function ScanControls({ onUploadClick, onCameraClick, activeMode }) {
  return (
    <div className="flex gap-3 mb-4">
      <button
        onClick={onUploadClick}
        className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-sm transition-all ${
          activeMode === 'upload'
            ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
        }`}
      >
        <Upload className="w-4 h-4" /> Upload Image
      </button>
      <button
        onClick={onCameraClick}
        className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-sm transition-all ${
          activeMode === 'camera'
            ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/30'
            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
        }`}
      >
        <Camera className="w-4 h-4" /> Scan Fridge
      </button>
    </div>
  );
}
