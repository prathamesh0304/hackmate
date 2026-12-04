
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { readProgress } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { DEFENSE_SCENARIOS, ATTACK_SCENARIOS } from '../data/scenarios';
import { CheckCircle, Play, ArrowLeft, Lock } from 'lucide-react';

export const MissionSelect: React.FC = () => {
  const { type } = useParams<{ type: string }>();
  const { user } = useAuth();
  const [mastery, setMastery] = useState<any[]>([]);
  
  const isDefense = type === 'defense';
  const scenarios = isDefense ? DEFENSE_SCENARIOS : ATTACK_SCENARIOS;
  const themeColor = isDefense ? 'blue' : 'purple';

  useEffect(() => {
    if (user) {
      readProgress(user.id).then(setMastery).catch(() => setMastery([]));
    }
  }, [user]);

  const getProgress = (id: string) => mastery.find(m => m.topickey === id)?.score || 0;

  return (
    <div className="min-h-screen bg-slate-950 p-6">
      <div className="max-w-5xl mx-auto">
        <Link to="/dashboard" className="flex items-center text-slate-400 hover:text-white mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Return to Hub
        </Link>
        
        <h1 className={`text-4xl font-bold text-white mb-2 capitalize`}>{type} Operations</h1>
        <p className="text-slate-400 mb-12">Select a mission to begin simulation.</p>

        <div className="grid gap-6">
          {scenarios.map((scenario) => {
            const progress = getProgress(scenario.id);
            const isComplete = progress === 100;

            return (
              <div key={scenario.id} className="group relative bg-slate-900 border border-slate-800 rounded-2xl p-8 hover:border-slate-600 transition-all">
                <div className={`absolute top-0 left-0 w-1 h-full rounded-l-2xl transition-colors ${isComplete ? 'bg-emerald-500' : (isDefense ? 'bg-blue-600' : 'bg-purple-600')}`} />
                
                <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-2xl font-bold text-white">{scenario.title}</h3>
                      {isComplete && <CheckCircle className="text-emerald-500 w-6 h-6" />}
                    </div>
                    <p className="text-slate-400 mb-4">{scenario.description}</p>
                    
                    {/* Skills Tags */}
                    <div className="flex flex-wrap gap-2">
                      {scenario.skills?.map(skill => (
                        <span key={skill} className="text-xs font-mono px-2 py-1 rounded bg-slate-800 text-slate-300 border border-slate-700">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="w-full md:w-48 space-y-3">
                     <div className="flex justify-between text-xs font-mono text-slate-500">
                       <span>COMPLETION</span>
                       <span>{progress}%</span>
                     </div>
                     <div className="h-2 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                       <div 
                         className={`h-full transition-all duration-1000 ${isDefense ? 'bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]' : 'bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.5)]'}`}
                         style={{ width: `${progress}%` }}
                       />
                     </div>
                     
                     <Link 
                       to={`/game/${type}/${scenario.id}`}
                       className={`block w-full text-center py-3 rounded-xl font-bold transition-all transform active:scale-95 ${
                         isComplete 
                           ? 'bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700' 
                           : (isDefense ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/20' : 'bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-900/20')
                       }`}
                     >
                       {progress > 0 ? (isComplete ? 'Replay Mission' : 'Resume') : 'Initialize'}
                     </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
