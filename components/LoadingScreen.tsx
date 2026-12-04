import React from 'react';
import { Loader2 } from 'lucide-react';

export const LoadingScreen: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center">
      <div className="relative mb-6">
        <div className="absolute inset-0 bg-emerald-500/20 rounded-full blur-xl animate-pulse"></div>
        <Loader2 className="w-16 h-16 text-emerald-400 animate-spin relative z-10" />
      </div>
      <h3 className="text-xl font-bold text-white mb-2">Analyzing Responses</h3>
      <p className="text-slate-400 max-w-sm animate-pulse">
        Gemini AI is reviewing your security protocols...
      </p>
    </div>
  );
};