
import React, { useEffect, useState } from 'react';
import { readProgress, demoMode, type Progress } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { DEFENSE_SCENARIOS, ATTACK_SCENARIOS } from '../data/scenarios';
import { User, Shield, Target, ArrowLeft, Cpu } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Profile: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    completedMissions: 0,
    totalScore: 0,
    acquiredSkills: [] as string[]
  });

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;
      
      const data: Progress[] = await readProgress(user.id).catch(() => []);
      
      if (data) {
        const completed = data.filter(m => m.score >= 80);
        const allScenarios = [...DEFENSE_SCENARIOS, ...ATTACK_SCENARIOS];
        const skillsSet = new Set<string>();
        
        completed.forEach(c => {
           const scen = allScenarios.find(s => s.id === c.topickey);
           if (scen && scen.skills) {
             scen.skills.forEach(sk => skillsSet.add(sk));
           }
        });

        setStats({
          completedMissions: completed.length,
          totalScore: data.reduce((acc, c) => acc + c.score, 0),
          acquiredSkills: Array.from(skillsSet)
        });
      }
      setLoading(false);
    };
    fetchProfile();
  }, [user]);

  return (
    <div className="min-h-screen bg-slate-950 p-6 text-white">
      <div className="max-w-4xl mx-auto">
        <Link to="/dashboard" className="flex items-center text-slate-400 hover:text-white mb-8">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back
        </Link>

        <div className="grid md:grid-cols-3 gap-8">
          {/* User Card */}
          <div className="col-span-1">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center sticky top-6">
              <div className="w-24 h-24 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-full mx-auto mb-4 p-1">
                 <div className="w-full h-full bg-slate-900 rounded-full flex items-center justify-center">
                    <User size={40} className="text-slate-300" />
                 </div>
              </div>
              <h2 className="text-xl font-bold truncate">{user?.email?.split('@')[0]}</h2>
              <p className="text-slate-500 text-sm mb-6">Operative</p>
              
              <div className="space-y-4 text-left bg-slate-950/50 p-4 rounded-xl border border-slate-800">
                <div className="flex justify-between">
                   <span className="text-slate-400 text-sm">Clearance Level</span>
                   <span className="text-emerald-400 font-mono font-bold">{Math.floor(stats.totalScore / 100) + 1}</span>
                </div>
                <div className="flex justify-between">
                   <span className="text-slate-400 text-sm">Missions Practiced</span>
                   <span className="text-white font-mono font-bold">{stats.completedMissions}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Skills Matrix */}
          <div className="col-span-2 space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8">
               <div className="flex items-center gap-3 mb-6">
                  <Cpu className="text-emerald-500" />
                  <h3 className="text-2xl font-bold">{demoMode ? 'Practiced Topics (not assessed)' : 'Practiced Topics'}</h3>
               </div>
               
               {loading ? (
                 <div className="h-40 flex items-center justify-center text-slate-500 animate-pulse">Scanning Neural Link...</div>
               ) : stats.acquiredSkills.length > 0 ? (
                 <div className="flex flex-wrap gap-3">
                   {stats.acquiredSkills.map(skill => (
                     <div key={skill} className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg flex items-center gap-2 hover:border-emerald-500/50 transition-colors">
                        <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full shadow-[0_0_5px_#10b981]"></div>
                        <span className="text-sm font-medium text-slate-200">{skill}</span>
                     </div>
                   ))}
                 </div>
               ) : (
                 <div className="p-8 border border-dashed border-slate-700 rounded-xl text-center text-slate-500">
                    No competencies recorded. Work through missions to track topics practiced.
                 </div>
               )}
            </div>
            
            <div className="grid grid-cols-2 gap-4">
               <div className="bg-gradient-to-br from-blue-900/20 to-slate-900 border border-slate-800 p-6 rounded-2xl">
                 <Shield className="text-blue-500 mb-2" />
                 <h4 className="font-bold text-lg">Defense Specialist</h4>
                 <p className="text-xs text-slate-400 mt-1">Focuses on hardening systems and incident response.</p>
               </div>
               <div className="bg-gradient-to-br from-purple-900/20 to-slate-900 border border-slate-800 p-6 rounded-2xl">
                 <Target className="text-purple-500 mb-2" />
                 <h4 className="font-bold text-lg">Red Team Expert</h4>
                 <p className="text-xs text-slate-400 mt-1">Focuses on exploitation and vulnerability assessment.</p>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
