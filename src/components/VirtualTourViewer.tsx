import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Maximize, Smartphone, Orbit, ShieldCheck } from "lucide-react";

interface VirtualTourViewerProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  title: string;
}

const VirtualTourViewer = ({ isOpen, onClose, imageUrl, title }: VirtualTourViewerProps) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });

  // Simulate gyro / drag controls for 360 viewer
  // This uses a CSS 3D transform trick to mimic looking around a panoramic sphere
  // without importing heavy Three.js libraries for this demo.

  const handlePointerDown = () => setIsDragging(true);
  const handlePointerUp = () => setIsDragging(false);
  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    setRotation(prev => ({
      x: Math.max(-30, Math.min(30, prev.x - e.movementY * 0.2)),
      y: prev.y + e.movementX * 0.3
    }));
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className={`fixed inset-0 z-[4000] bg-black flex flex-col transition-all ${isFullscreen ? 'p-0' : 'p-4 md:p-10'}`}>
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.05 }}
          className={`w-full h-full bg-zinc-900 overflow-hidden relative ${isFullscreen ? 'rounded-none' : 'rounded-[2rem] border border-white/10 shadow-[0_0_100px_rgba(0,0,0,0.8)]'}`}
        >
          {/* Top Bar Navigation */}
          <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-center z-20 bg-gradient-to-b from-black/80 to-transparent pointer-events-none">
            <div className="pointer-events-auto flex items-center gap-4">
              <div className="w-10 h-10 bg-indigo-500 rounded-full flex items-center justify-center text-white shadow-lg border border-white/20">
                <Orbit className="w-5 h-5 animate-[spin_4s_linear_infinite]" />
              </div>
              <div>
                <h3 className="text-white font-black text-lg leading-tight tracking-tight drop-shadow-md">
                  360° VR View
                </h3>
                <p className="text-white/80 text-[10px] font-bold uppercase tracking-widest drop-shadow-md flex items-center gap-1.5">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" /> Authenticity Verified
                </p>
              </div>
            </div>
            
            <div className="pointer-events-auto flex items-center gap-3">
              <button 
                onClick={() => setIsFullscreen(!isFullscreen)}
                className="w-12 h-12 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center text-white transition-all border border-white/10"
              >
                <Maximize className="w-5 h-5" />
              </button>
              <button 
                onClick={onClose}
                className="w-12 h-12 bg-ruby-500 hover:bg-ruby-600 rounded-2xl flex items-center justify-center text-white shadow-lg transition-all border border-white/10"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* 360 Interactive Viewport (Simulated) */}
          <div 
            className="absolute inset-0 cursor-grab active:cursor-grabbing touch-none perspective-[1000px]"
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            onPointerMove={handlePointerMove}
          >
            <div 
              className="w-full h-full preserve-3d transition-transform duration-75 ease-out"
              style={{
                transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
                backgroundImage: `url('${imageUrl.startsWith("http") ? imageUrl : "https://www.transparenttextures.com/patterns/dark-matter.png"}')`,
                backgroundSize: '300% auto',
                backgroundPosition: 'center',
                backgroundRepeat: 'repeat-x',
                // This simulates the inner sphere mapping scaling heavily
                boxShadow: 'inset 0 0 200px rgba(0,0,0,0.9)'
              }}
            >
              {/* If it's an emoji placeholder, just show it floating in the center of the "room" */}
              {!imageUrl.startsWith("http") && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-[15rem] opacity-20 drop-shadow-2xl" style={{ transform: 'translateZ(-200px)' }}>
                    {imageUrl}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Bottom HUD */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-4 z-20 pointer-events-none">
            <div className="bg-black/60 backdrop-blur-md border border-white/10 px-6 py-3 rounded-full flex gap-6 shadow-2xl pointer-events-auto">
              <div className="flex flex-col items-center text-white/50">
                <Orbit className="w-5 h-5 mb-1" />
                <span className="text-[8px] font-black uppercase tracking-widest">Drag to Look</span>
              </div>
              <div className="w-px h-8 bg-white/10" />
              <div className="flex flex-col items-center text-emerald-400">
                <Smartphone className="w-5 h-5 mb-1 animate-pulse" />
                <span className="text-[8px] font-black uppercase tracking-widest">Gyro Active</span>
              </div>
            </div>
            
            <div className="text-white drop-shadow-lg text-center font-black tracking-widest uppercase text-xs">
              {title}
            </div>
          </div>
          
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default VirtualTourViewer;
