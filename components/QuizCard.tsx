import React, { useState } from 'react';
import { Question } from '../types';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

interface QuizCardProps {
  questions: Question[];
  onComplete: (answers: Record<number, string>) => void;
}

export const QuizCard: React.FC<QuizCardProps> = ({ questions, onComplete }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  const currentQuestion = questions[currentIndex];
  const isLastQuestion = currentIndex === questions.length - 1;

  const handleSelect = (option: string) => {
    setSelectedOption(option);
  };

  const handleNext = () => {
    if (!selectedOption) return;

    const newAnswers = { ...answers, [currentQuestion.id]: selectedOption };
    setAnswers(newAnswers);
    setSelectedOption(null);

    if (isLastQuestion) {
      onComplete(newAnswers);
    } else {
      setCurrentIndex(prev => prev + 1);
    }
  };

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 md:p-8 shadow-2xl w-full">
      {/* Progress Bar */}
      <div className="w-full bg-slate-700 h-1.5 rounded-full mb-8 overflow-hidden">
        <div 
          className="bg-emerald-500 h-full transition-all duration-500 ease-out" 
          style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
        />
      </div>

      <div className="mb-2 text-emerald-400 text-sm font-semibold tracking-wide">
        QUESTION {currentIndex + 1} OF {questions.length}
      </div>
      
      <h2 className="text-2xl font-semibold text-white mb-8 leading-snug">
        {currentQuestion.text}
      </h2>

      <div className="space-y-3 mb-8">
        {currentQuestion.options.map((option, idx) => (
          <button
            key={idx}
            onClick={() => handleSelect(option)}
            className={`w-full text-left p-4 rounded-xl border transition-all duration-200 flex items-center justify-between group ${
              selectedOption === option 
                ? 'bg-emerald-500/10 border-emerald-500 text-emerald-100' 
                : 'bg-slate-900/50 border-slate-700 text-slate-300 hover:border-slate-500 hover:bg-slate-700/50'
            }`}
          >
            <span className="flex-1">{option}</span>
            {selectedOption === option && (
              <CheckCircle2 className="w-5 h-5 text-emerald-500 animate-in zoom-in duration-200" />
            )}
          </button>
        ))}
      </div>

      <div className="flex justify-end">
        <button
          onClick={handleNext}
          disabled={!selectedOption}
          className={`px-8 py-3 rounded-lg font-semibold flex items-center gap-2 transition-all ${
            selectedOption 
              ? 'bg-white text-slate-900 hover:bg-slate-200 translate-y-0 opacity-100' 
              : 'bg-slate-700 text-slate-500 cursor-not-allowed opacity-50'
          }`}
        >
          {isLastQuestion ? 'Submit Analysis' : 'Next Question'}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};