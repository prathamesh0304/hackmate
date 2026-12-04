import React, { useEffect, useState } from 'react';
import { supabase, demoMode, demoProgress } from '../lib/supabase';
import { Trophy, Shield, Target, ArrowLeft, Loader2, User } from 'lucide-react';
import { Link } from 'react-router-dom';

interface LeaderboardEntry {
  userid: string;
  total_score: number;
  missions_completed: number;
  username: string;
}

export const Leaderboard: React.FC = () => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true);
      
      if (!supabase) {
        const rows = demoProgress();
        setEntries(rows.length ? [{ userid: 'demo', username: 'Local demo', total_score: rows.reduce((sum, row) => sum + row.score, 0), missions_completed: rows.filter(row => row.score === 100).length }] : []);
        setLoading(false);
        return;
      }

      // 1. Fetch all mastery scores
      const { data: masteryData, error: masteryError } = await supabase
        .from('mastery')
        .select('*');

      // 2. Fetch all public user profiles
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('id, username');

      if (masteryError || userError) {
        console.error("Error fetching leaderboard data", masteryError, userError);
        setLoading(false);
        return;
      }

      // 3. Aggregate scores by user in memory (safe for simple apps)
      const userMap = new Map<string, LeaderboardEntry>();

      // Initialize map with user profiles
      userData?.forEach(u => {
        userMap.set(u.id, {
          userid: u.id,
          username: u.username || 'Unknown Agent',
          total_score: 0,
          missions_completed: 0
        });
      });

      // Sum up scores
      masteryData?.forEach(m => {
        const entry = userMap.get(m.userid);
        if (entry) {
          entry.total_score += m.score;
          if (m.score === 100) {
            entry.missions_completed += 1;
          }
        }
      });

      // Convert to array and sort
      const sorted = Array.from(userMap.values())
        .filter(e => e.total_score > 0) // Only show active players
        .sort((a, b) => b.total_score - a.total_score)
        .slice(0, 50); // Top 50

      setEntries(sorted);
      setLoading(false);
    };

    fetchLeaderboard();
  }, []);

  return (
    <div className="min-h-screen bg-slate-900 p-6">
      <div className="max-w-4xl mx-auto">
        <Link to="/dashboard" className="flex items-center text-slate-400 hover:text-white mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Command Center
        </Link>

        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-8 shadow-2xl">
          <div className="flex items-center gap-4 mb-8">
            <div className="bg-amber-500/20 p-3 rounded-full">
              <Trophy className="w-8 h-8 text-amber-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">{demoMode ? 'Local Progress' : 'Agent Progress Rankings'}</h1>
              <p className="text-slate-400">{demoMode ? 'Progress stored in this browser only.' : 'Mission completion, not independently validated skills.'}</p>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center p-12">
              <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-700">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-900 text-slate-400 uppercase text-xs font-mono">
                  <tr>
                    <th className="p-4">Rank</th>
                    <th className="p-4">Agent</th>
                    <th className="p-4 text-center">Missions Completed</th>
                    <th className="p-4 text-right">Total Progress</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700 bg-slate-800/50">
                  {entries.length === 0 ? (
                     <tr>
                       <td colSpan={4} className="p-8 text-center text-slate-500">
                         No active agents detected in the database.
                       </td>
                     </tr>
                  ) : (
                    entries.map((entry, index) => (
                      <tr key={entry.userid} className="hover:bg-slate-700/50 transition-colors">
                        <td className="p-4">
                          <div className={`w-8 h-8 flex items-center justify-center rounded-full font-bold text-sm
                            ${index === 0 ? 'bg-yellow-500/20 text-yellow-500' : 
                              index === 1 ? 'bg-slate-300/20 text-slate-300' : 
                              index === 2 ? 'bg-amber-700/20 text-amber-600' : 'text-slate-500'}`}>
                            #{index + 1}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="bg-slate-700 p-1 rounded">
                              <User size={14} className="text-slate-300" />
                            </div>
                            <span className="font-medium text-white">{entry.username}</span>
                            {index === 0 && <span className="text-xs bg-yellow-500/10 text-yellow-500 px-2 py-0.5 rounded border border-yellow-500/20">TOP SEC</span>}
                          </div>
                        </td>
                        <td className="p-4 text-center">
                          <div className="inline-flex items-center gap-1 bg-emerald-500/10 text-emerald-400 px-2 py-1 rounded-full text-xs font-bold">
                            <Shield size={12} />
                            {entry.missions_completed}
                          </div>
                        </td>
                        <td className="p-4 text-right font-mono font-bold text-lg text-emerald-400">
                          {entry.total_score}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};