
import React, { useState, useRef, useEffect } from 'react';
import { GameScenario, GameQuestion, GameState, GradingResponse } from '../types';
import { evaluateAction, askQuestionDoubt } from '../services/geminiService';
import { ArrowUp, ArrowDown, Shield, Activity, Terminal, AlertTriangle, Send, Loader2, MessageCircle, X, HelpCircle } from 'lucide-react';

interface GameInterfaceProps {
  mode: 'defense' | 'attack';
  scenario: GameScenario;
  initialQuestionIndex?: number;
  onComplete: (topics: string[]) => void;
  onProgress?: (progress: number) => void;
}

export const GameInterface: React.FC<GameInterfaceProps> = ({ mode, scenario, initialQuestionIndex = 0, onComplete, onProgress }) => {
  const [currentQIndex, setCurrentQIndex] = useState(initialQuestionIndex);
  const [gameState, setGameState] = useState<GameState>({
    health: 100, // Integrity or Stealth
    resource: 50, // Trust or Intel
    log: ["System Initialized..."]
  });
  
  const [answer, setAnswer] = useState<any>("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<GradingResponse | null>(null);
  
  // Chat State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatQuery, setChatQuery] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState<{role: 'user' | 'ai', text: string}[]>([]);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const question = scenario.questions[currentQIndex];
  const isDefense = mode === 'defense';

  // --- Handlers ---

  const toggleMulti = (opt: string) => {
    const current = Array.isArray(answer) ? answer : [];
    if (current.includes(opt)) setAnswer(current.filter((i: string) => i !== opt));
    else setAnswer([...current, opt]);
  };

  const moveOrder = (idx: number, dir: -1 | 1) => {
    if (!Array.isArray(answer)) return;
    const newArr = [...answer];
    const swapIdx = idx + dir;
    if (swapIdx >= 0 && swapIdx < newArr.length) {
      [newArr[idx], newArr[swapIdx]] = [newArr[swapIdx], newArr[idx]];
      setAnswer(newArr);
    }
  };

  // Reset state on new question
  useEffect(() => {
    if (question.type === 'MULTI') setAnswer([]);
    else if (question.type === 'ORDER') setAnswer(question.options || []);
    else setAnswer("");
    setFeedback(null);
    setChatHistory([]); // Clear chat for new question context
  }, [question]);

  useEffect(() => {
    if (isChatOpen && chatEndRef.current) {
        chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatHistory, isChatOpen]);

  const handleSubmit = async () => {
    if (!answer || (Array.isArray(answer) && answer.length === 0) || (typeof answer === 'string' && !answer.trim())) return;
    setLoading(true);

    try {
      const result = await evaluateAction(mode, question, answer);
      
      setGameState(prev => ({
        health: Math.max(0, Math.min(100, prev.health + result.consequences.healthChange)),
        resource: Math.max(0, Math.min(100, prev.resource + result.consequences.resourceChange)),
        log: [result.consequences.narrative, ...prev.log]
      }));

      setFeedback(result);
    } catch (e) {
      console.error("Evaluation failed", e);
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    const progress = Math.round(((currentQIndex + 1) / scenario.questions.length) * 100);
    if (onProgress) onProgress(progress);

    if (currentQIndex < scenario.questions.length - 1) {
      setCurrentQIndex(prev => prev + 1);
    } else {
      onComplete([scenario.id]);
    }
  };

  const handleAskDoubt = async () => {
    if (!chatQuery.trim()) return;
    setChatLoading(true);
    const userMsg = chatQuery;
    setChatHistory(prev => [...prev, { role: 'user', text: userMsg }]);
    setChatQuery("");

    const aiResponse = await askQuestionDoubt(question.text, userMsg);
    setChatHistory(prev => [...prev, { role: 'ai', text: aiResponse }]);
    setChatLoading(false);
  };

  return (
    <div className="flex flex-col md:flex-row gap-6 w-full max-w-7xl mx-auto p-4 relative">
      
      {/* --- Left: Status Panel --- */}
      <div className="w-full md:w-1/4 space-y-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
          <h3 className="text-slate-500 font-bold mb-4 uppercase tracking-wider text-xs flex items-center gap-2">
            <Activity size={14} /> Mission Metrics
          </h3>
          
          {/* Health Bar */}
          <div className="mb-6">
            <div className="flex justify-between mb-2">
              <span className={`text-xs font-bold ${isDefense ? 'text-blue-400' : 'text-purple-400'}`}>
                {isDefense ? 'INTEGRITY' : 'STEALTH'}
              </span>
              <span className="text-white text-xs font-mono">{gameState.health}%</span>
            </div>
            <div className="h-2 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
              <div 
                className={`h-full transition-all duration-500 ${gameState.health < 30 ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)]' : (isDefense ? 'bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.6)]' : 'bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.6)]')}`}
                style={{ width: `${gameState.health}%` }}
              />
            </div>
          </div>

          {/* Resource Bar */}
          <div>
            <div className="flex justify-between mb-2">
              <span className={`text-xs font-bold ${isDefense ? 'text-emerald-400' : 'text-amber-400'}`}>
                {isDefense ? 'TRUST' : 'INTEL'}
              </span>
              <span className="text-white text-xs font-mono">{gameState.resource}%</span>
            </div>
            <div className="h-2 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
              <div 
                className={`h-full transition-all duration-500 ${isDefense ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.6)]' : 'bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.6)]'}`}
                style={{ width: `${gameState.resource}%` }}
              />
            </div>
          </div>
        </div>

        {/* Console Log */}
        <div className="bg-black font-mono text-[10px] p-4 rounded-xl border border-slate-800 h-64 overflow-y-auto flex flex-col-reverse opacity-80">
          {gameState.log.map((entry, i) => (
            <div key={i} className="mb-2 border-b border-white/5 pb-2 text-slate-400 last:border-0">
              <span className="text-emerald-600 mr-2">➜</span>
              {entry}
            </div>
          ))}
        </div>
      </div>

      {/* --- Right: Interaction Area --- */}
      <div className="w-full md:w-3/4 relative">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 min-h-[600px] flex flex-col relative overflow-hidden">
            
            {/* Header */}
            <div className="mb-8 flex justify-between items-start">
               <div>
                  <div className="text-slate-500 text-xs font-mono mb-2 uppercase tracking-widest">
                    Sector {currentQIndex + 1} / {scenario.questions.length}
                  </div>
                  <h2 className="text-2xl md:text-3xl font-bold text-white leading-tight">{question.text}</h2>
               </div>
               
               <button 
                 onClick={() => setIsChatOpen(!isChatOpen)}
                 className="p-3 bg-slate-800 hover:bg-slate-700 rounded-full text-emerald-400 transition-colors"
                 title="Ask Tutor"
               >
                 <HelpCircle size={20} />
               </button>
            </div>

            {/* Content Body */}
            <div className="flex-1 relative z-10">
                {question.type === 'MCQ' && question.options?.map(opt => (
                  <button
                    key={opt}
                    onClick={() => setAnswer(opt)}
                    className={`w-full p-5 mb-3 text-left rounded-xl border transition-all duration-300 font-medium ${answer === opt ? 'bg-emerald-500/10 border-emerald-500 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.1)]' : 'bg-slate-950 border-slate-800 hover:border-slate-600 text-slate-300'}`}
                  >
                    {opt}
                  </button>
                ))}

                {question.type === 'MULTI' && question.options?.map(opt => (
                  <button
                    key={opt}
                    onClick={() => toggleMulti(opt)}
                    className={`w-full p-5 mb-3 text-left rounded-xl border transition-all duration-300 flex justify-between items-center ${Array.isArray(answer) && answer.includes(opt) ? 'bg-emerald-500/10 border-emerald-500 text-emerald-300' : 'bg-slate-950 border-slate-800 hover:border-slate-600 text-slate-300'}`}
                  >
                    {opt}
                    {Array.isArray(answer) && answer.includes(opt) && <Activity className="w-4 h-4 text-emerald-500" />}
                  </button>
                ))}

                {question.type === 'TEXT' && (
                  <textarea
                    className="w-full h-48 bg-slate-950 border border-slate-800 rounded-xl p-5 text-slate-200 focus:border-emerald-500 outline-none font-mono text-sm leading-relaxed"
                    placeholder="Input terminal command or tactical analysis..."
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                  />
                )}

                {question.type === 'ORDER' && Array.isArray(answer) && answer.map((opt, idx) => (
                  <div key={opt} className="flex items-center gap-4 bg-slate-950 p-4 mb-3 rounded-xl border border-slate-800">
                    <div className="flex flex-col gap-1">
                      <button onClick={() => moveOrder(idx, -1)} disabled={idx === 0} className="text-slate-500 hover:text-emerald-400 disabled:opacity-20"><ArrowUp size={18} /></button>
                      <button onClick={() => moveOrder(idx, 1)} disabled={idx === answer.length - 1} className="text-slate-500 hover:text-emerald-400 disabled:opacity-20"><ArrowDown size={18} /></button>
                    </div>
                    <span className="text-slate-300 font-medium">{opt}</span>
                  </div>
                ))}
            </div>

            {/* Bottom Controls */}
            <div className="mt-8 pt-6 border-t border-slate-800 flex justify-end">
              <button 
                onClick={handleSubmit} 
                disabled={loading || !answer || !!feedback}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 px-10 rounded-xl shadow-lg shadow-emerald-900/20 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95"
              >
                {loading ? <Loader2 className="animate-spin" /> : <Send size={18} />}
                EXECUTE COMMAND
              </button>
            </div>
        </div>

        {/* --- Feedback Overlay (Consequence Modal) --- */}
        {feedback && (
          <div className="absolute inset-0 z-50 bg-slate-900/95 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center p-8 animate-in fade-in zoom-in duration-300">
             <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-6 shadow-2xl ${feedback.isAcceptable ? 'bg-emerald-500/20 text-emerald-400 shadow-emerald-500/30' : 'bg-red-500/20 text-red-400 shadow-red-500/30'}`}>
                {feedback.isAcceptable ? <Shield size={40} /> : <AlertTriangle size={40} />}
             </div>
             
             <h2 className={`text-3xl font-bold mb-2 ${feedback.isAcceptable ? 'text-emerald-400' : 'text-red-400'}`}>
               {feedback.ungraded ? 'PRACTICE STEP (UNGRADED)' : feedback.isAcceptable ? 'THREAT NEUTRALIZED' : 'BREACH DETECTED'}
             </h2>
             
             <p className="text-slate-300 text-center max-w-lg text-lg leading-relaxed mb-8">
               {feedback.feedback}
             </p>

             {/* Stat Changes Visualization */}
             <div className="flex gap-8 mb-8 p-4 bg-black/40 rounded-lg border border-white/5">
                <div className="text-center">
                   <div className="text-xs text-slate-500 mb-1">INTEGRITY</div>
                   <div className={`font-mono font-bold ${feedback.consequences.healthChange >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {feedback.consequences.healthChange > 0 ? '+' : ''}{feedback.consequences.healthChange}
                   </div>
                </div>
                <div className="w-px bg-white/10"></div>
                <div className="text-center">
                   <div className="text-xs text-slate-500 mb-1">RESOURCES</div>
                   <div className={`font-mono font-bold ${feedback.consequences.resourceChange >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {feedback.consequences.resourceChange > 0 ? '+' : ''}{feedback.consequences.resourceChange}
                   </div>
                </div>
             </div>

             <div className="flex gap-4">
                {!feedback.isAcceptable && !feedback.ungraded && (
                   <button onClick={() => setFeedback(null)} className="px-6 py-3 rounded-lg border border-slate-600 text-slate-300 hover:bg-slate-800 transition-colors font-bold">
                      RETRY
                   </button>
                )}
                {(feedback.ungraded || feedback.isAcceptable || gameState.health <= 0) && (
                   <button onClick={handleNext} className="px-8 py-3 rounded-lg bg-white text-slate-900 font-bold hover:bg-slate-200 transition-colors">
                      CONTINUE MISSION
                   </button>
                )}
             </div>
          </div>
        )}

        {/* --- Chat / Tutor Modal --- */}
        {isChatOpen && (
          <div className="absolute top-4 right-4 bottom-4 w-80 bg-slate-950 border border-slate-700 shadow-2xl rounded-xl z-40 flex flex-col animate-in slide-in-from-right duration-300">
             <div className="p-3 border-b border-slate-800 flex justify-between items-center bg-slate-900 rounded-t-xl">
               <span className="text-emerald-400 font-mono text-sm flex items-center gap-2">
                 <MessageCircle size={14} /> AI MENTOR UPLINK
               </span>
               <button onClick={() => setIsChatOpen(false)} className="text-slate-500 hover:text-white">
                 <X size={16} />
               </button>
             </div>
             
             <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {chatHistory.length === 0 && (
                   <div className="text-slate-600 text-xs text-center mt-4 italic">
                      Ask any technical doubt about this question. I will explain the concept without giving the direct answer.
                   </div>
                )}
                {chatHistory.map((msg, idx) => (
                  <div key={idx} className={`text-sm p-3 rounded-lg ${msg.role === 'user' ? 'bg-slate-800 text-white ml-4' : 'bg-emerald-900/20 text-emerald-100 mr-4 border border-emerald-500/20'}`}>
                     {msg.text}
                  </div>
                ))}
                {chatLoading && (
                  <div className="flex justify-start"><Loader2 size={16} className="text-emerald-500 animate-spin" /></div>
                )}
                <div ref={chatEndRef} />
             </div>

             <div className="p-3 border-t border-slate-800 bg-slate-900 rounded-b-xl">
               <div className="flex gap-2">
                 <input 
                   className="flex-1 bg-black border border-slate-700 rounded px-3 py-2 text-sm text-white focus:border-emerald-500 outline-none"
                   placeholder="Type your question..."
                   value={chatQuery}
                   onChange={(e) => setChatQuery(e.target.value)}
                   onKeyDown={(e) => e.key === 'Enter' && handleAskDoubt()}
                 />
                 <button onClick={handleAskDoubt} disabled={chatLoading} className="text-emerald-500 hover:text-emerald-400">
                   <Send size={16} />
                 </button>
               </div>
             </div>
          </div>
        )}

      </div>
    </div>
  );
};
