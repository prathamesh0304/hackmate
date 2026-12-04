import React from 'react';
import { GradingResult } from '../types';
import { RotateCcw, ShieldAlert, ShieldCheck } from 'lucide-react';

interface ResultCardProps {
  result: GradingResult;
  onRetry: () => void;
}

export const ResultCard: React.FC<ResultCardProps> = ({ result, onRetry }) => {
  // Determine color theme based on score
  const isGood = result.score >= 70;
  const scoreColor = isGood ? 'text-emerald-400' : 'text-amber-400';
  const borderColor = isGood ? 'border-emerald-500/30' : 'border-amber-500/30';
  const Icon = isGood ? ShieldCheck : ShieldAlert;

  return (
    <div className="space-y-6">
      <div className="bg-slate-800/80 backdrop-blur-xl border border-slate-700 rounded-2xl p-8 shadow-2xl text-center">
        <div className="flex justify-center mb-4">
          <Icon className={`w-16 h-16 ${scoreColor}`} />
        </div>
        
        <h2 className="text-slate-400 font-medium tracking-wide uppercase text-sm mb-2">Security Score</h2>
        <div className={`text-6xl font-bold ${scoreColor} mb-6`}>
          {result.score}<span className="text-3xl text-slate-600">/100</span>
        </div>
        
        <p className="text-slate-200 text-lg leading-relaxed mb-8 border-t border-slate-700 pt-6">
          "{result.feedback}"
        </p>
      </div>

      <div className="space-y-4">
        <h3 className="text-slate-400 font-semibold px-2">Detailed Analysis</h3>
        {result.details.map((detail, idx) => (
          <div 
            key={idx} 
            className={`p-4 rounded-xl border ${detail.correct ? 'bg-emerald-900/10 border-emerald-500/20' : 'bg-red-900/10 border-red-500/20'} flex gap-4 items-start`}
          >
            <div className={`mt-1 w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${detail.correct ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
              {detail.correct ? '✓' : '✗'}
            </div>
            <div>
              <div className="text-slate-300 font-medium mb-1">
                Question {detail.questionId}
              </div>
              <p className="text-sm text-slate-400">
                {detail.explanation}
              </p>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={onRetry}
        className="w-full py-4 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2 mt-8"
      >
        <RotateCcw className="w-4 h-4" />
        Retake Assessment
      </button>
    </div>
  );
};