
import React from 'react';
import { Power, Shield } from 'lucide-react';

interface IntroScreenProps {
  onEnter: () => void;
}

export const IntroScreen: React.FC<IntroScreenProps> = ({ onEnter }) => {
  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background Grid */}
      <div className="absolute inset-0 opacity-20" 
           style={{
             backgroundImage: 'linear-gradient(rgba(16, 185, 129, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(16, 185, 129, 0.1) 1px, transparent 1px)',
             backgroundSize: '40px 40px'
           }} 
      />
      
      {/* Central Content */}
      <div className="z-10 text-center space-y-8 animate-in zoom-in duration-700">
        <div className="relative inline-block group">
           <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500 to-blue-600 rounded-full blur opacity-25 group-hover:opacity-75 transition duration-1000 group-hover:duration-200"></div>
           <div className="relative w-32 h-32 bg-slate-900 rounded-full flex items-center justify-center border border-slate-700">
             <Shield className="w-16 h-16 text-emerald-500" />
           </div>
        </div>
        
        <h1 className="text-6xl md:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white to-slate-500 tracking-tighter">
          HACK<span className="text-emerald-500">MATE</span>
        </h1>
        
        <p className="text-slate-400 font-mono tracking-widest text-sm md:text-base">
          TACTICAL CYBERSECURITY SIMULATION
        </p>

        <button 
          onClick={onEnter}
          className="mt-12 group relative px-8 py-4 bg-transparent overflow-hidden rounded-md transition-all hover:bg-emerald-500/10"
        >
          <div className="absolute inset-0 w-3 border-r-2 border-emerald-500 transition-all duration-[250ms] ease-out group-hover:w-full opacity-50"></div>
          <span className="relative text-xl font-bold text-white flex items-center gap-3">
             <Power className="w-5 h-5" />
             INITIALIZE SYSTEM
          </span>
        </button>
      </div>
      
      <div className="absolute bottom-8 text-slate-600 font-mono text-xs">
        V.2.0.4 :: EDUCATIONAL SIMULATION
      </div>
    </div>
  );
};
