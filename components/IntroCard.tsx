import React from 'react';
import { Lock, ChevronRight } from 'lucide-react';

interface IntroCardProps {
  onStart: () => void;
}

export const IntroCard: React.FC<IntroCardProps> = ({ onStart }) => {
  return (
    <div className="bg-slate-800/50 backdrop-blur-md border border-slate-700 rounded-2xl p-8 shadow-xl text-center">
      <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
        <Lock className="w-10 h-10 text-emerald-400" />
      </div>
      
      <h1 className="text-3xl font-bold text-white mb-4">Security Baseline Check</h1>
      <p className="text-slate-400 mb-8 leading-relaxed">
        Test your knowledge against common cyber threats. 
        Our AI engine will analyze your responses and provide a personalized security score.
      </p>

      <div className="flex flex-col gap-3 text-sm text-slate-500 mb-8">
        <div className="flex items-center justify-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          3 Core Questions
        </div>
        <div className="flex items-center justify-center gap-2">
          <span className="w-2 h-2 rounded-full bg-blue-500"></span>
          AI Powered Analysis
        </div>
      </div>

      <button 
        onClick={onStart}
        className="group relative w-full py-4 bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-bold rounded-xl transition-all flex items-center justify-center gap-2 overflow-hidden"
      >
        <span className="relative z-10">Start Assessment</span>
        <ChevronRight className="w-5 h-5 relative z-10 group-hover:translate-x-1 transition-transform" />
      </button>
    </div>
  );
};