import { useRef, useState, useCallback, useEffect } from 'react';
import { Camera, X, FlipHorizontal } from 'lucide-react';

export default function CameraView({ onCapture, onClose }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [facingMode, setFacingMode] = useState('environment');
  const [isReady, setIsReady] = useState(false);

  const startCamera = useCallback(async () => {
    try {
      if (stream) {
        stream.getTracks().forEach(t => t.stop());
      }
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.onloadedmetadata = () => setIsReady(true);
      }
    } catch (err) {
      console.error('Camera access denied:', err);
      alert('Camera access is required for scanning. Please allow camera permissions.');
    }
  }, [facingMode]);

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) stream.getTracks().forEach(t => t.stop());
    };
  }, [facingMode]);

  const captureFrame = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);
    const base64 = canvas.toDataURL('image/jpeg', 0.85);
    
    // Stop camera after capture
    if (stream) stream.getTracks().forEach(t => t.stop());
    onCapture(base64);
  };

  const switchCamera = () => {
    setFacingMode(prev => prev === 'environment' ? 'user' : 'environment');
  };

  return (
    <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-black">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="w-full h-full object-cover"
      />
      <canvas ref={canvasRef} className="hidden" />
      
      {/* Scan Overlay Grid */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-4 border-2 border-white/30 rounded-xl" />
        <div className="absolute top-1/2 left-4 right-4 h-px bg-gradient-to-r from-transparent via-emerald-400/60 to-transparent animate-scan-line" />
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-black/50 backdrop-blur-sm rounded-full px-4 py-1.5 text-white/80 text-xs font-semibold">
          Point camera at fridge contents
        </div>
      </div>
      
      {/* Controls */}
      <div className="absolute top-3 right-3 flex gap-2">
        <button onClick={switchCamera} className="p-2 bg-black/40 backdrop-blur-sm rounded-full text-white hover:bg-black/60 transition-colors">
          <FlipHorizontal className="w-5 h-5" />
        </button>
        <button onClick={onClose} className="p-2 bg-black/40 backdrop-blur-sm rounded-full text-white hover:bg-red-500/80 transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Capture Button */}
      {isReady && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 mt-8">
          <button
            onClick={captureFrame}
            className="w-16 h-16 rounded-full bg-white border-4 border-emerald-400 shadow-xl shadow-emerald-500/30 hover:scale-110 active:scale-95 transition-transform flex items-center justify-center"
          >
            <Camera className="w-7 h-7 text-emerald-600" />
          </button>
        </div>
      )}
    </div>
  );
}
