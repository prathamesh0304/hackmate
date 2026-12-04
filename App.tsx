
import React, { useEffect, useState } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, useLocation, useParams } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { supabase, registerUserInPublicTable, readProgress, saveProgress as persistProgress } from './lib/supabase';
import { GameInterface } from './components/GameInterface';
import { Leaderboard } from './components/Leaderboard';
import { Dashboard } from './components/Dashboard';
import { MissionSelect } from './components/MissionSelect';
import { IntroScreen } from './components/IntroScreen';
import { Profile } from './components/Profile';
import { DEFENSE_SCENARIOS, ATTACK_SCENARIOS } from './data/scenarios';
import { LogIn, UserPlus, Trophy, RefreshCw, Trophy as TrophyIcon } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

// --- Auth Component (Refactored) ---
const AuthPage: React.FC<{ type: 'login' | 'signup' }> = ({ type }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { startDemo } = useAuth();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMessage('');

    try {
      if (!supabase) return;
      if (type === 'signup') {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { username } } });
        if (error) throw error;
        
        // Critical Fix: Only attempt DB write if we have a session.
        // If email confirmation is on, session is null, and writing to DB would fail RLS.
        if (data.user && data.session) {
           await registerUserInPublicTable(data.user.id, username);
           navigate('/dashboard');
        } else if (data.user && !data.session) {
           setSuccessMessage("Account created successfully! Please check your email to confirm your account before logging in.");
           // Do not navigate; wait for user to verify
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        if (data.user && data.user.email) {
            const derivedName = data.user.user_metadata?.username || 'Agent';
            await registerUserInPublicTable(data.user.id, derivedName);
        }
        navigate('/dashboard');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!supabase) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
      <div className="w-full max-w-md bg-slate-900 p-8 rounded-2xl border border-slate-800">
        <h2 className="text-2xl font-bold text-white mb-4">HackMate — Local demo</h2>
        <p className="text-slate-300 mb-6">Explore fictional cybersecurity missions. No account or personal details required. Progress stays in this browser.</p>
        <button onClick={() => { startDemo(); navigate('/dashboard'); }} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded">Enter demo</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
      <div className="w-full max-w-md bg-slate-900 p-8 rounded-2xl border border-slate-800 shadow-2xl">
        <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
          {type === 'login' ? <LogIn className="text-emerald-500" /> : <UserPlus className="text-emerald-500" />}
          {type === 'login' ? 'System Access' : 'New Agent'}
        </h2>
        
        {error && <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-3 rounded mb-4 text-sm">{error}</div>}
        {successMessage && <div className="bg-emerald-500/10 border border-emerald-500/50 text-emerald-400 p-3 rounded mb-4 text-sm font-medium">{successMessage}</div>}
        
        <form onSubmit={handleAuth} className="space-y-4">
          {type === 'signup' && (
            <div>
              <label className="block text-slate-500 text-xs uppercase mb-1">Codename</label>
              <input value={username} onChange={e => setUsername(e.target.value)} className="w-full bg-black border border-slate-800 focus:border-emerald-500 p-3 rounded text-white outline-none transition-colors" required />
            </div>
          )}
          <div>
            <label className="block text-slate-500 text-xs uppercase mb-1">Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full bg-black border border-slate-800 focus:border-emerald-500 p-3 rounded text-white outline-none transition-colors" required />
          </div>
          <div>
            <label className="block text-slate-500 text-xs uppercase mb-1">Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-black border border-slate-800 focus:border-emerald-500 p-3 rounded text-white outline-none transition-colors" required />
          </div>
          <button disabled={loading} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded transition-all mt-4">
            {loading ? 'Processing...' : (type === 'login' ? 'Authenticate' : 'Initialize Agent')}
          </button>
        </form>
        <div className="mt-6 text-center text-sm">
          <Link to={type === 'login' ? "/signup" : "/login"} className="text-slate-400 hover:text-emerald-400 transition-colors">
            {type === 'login' ? "Initialize new protocol ID" : "Already have access?"}
          </Link>
        </div>
      </div>
    </div>
  );
};

// --- Game Session Wrapper ---
const GameSession: React.FC = () => {
  const { user } = useAuth();
  const { mode, scenarioId } = useParams();
  const [complete, setComplete] = useState(false);
  const [startingProgress, setStartingProgress] = useState<number | null>(null);
  const [progressError, setProgressError] = useState(false);

  const scenarioList = mode === 'defense' ? DEFENSE_SCENARIOS : ATTACK_SCENARIOS;
  const scenario = scenarioList.find(s => s.id === scenarioId);

  useEffect(() => {
    let active = true;
    setStartingProgress(null);
    setProgressError(false);
    setComplete(false);
    if (user && scenarioId) {
      readProgress(user.id).then(rows => {
        if (active) setStartingProgress(rows.find(row => row.topickey === scenarioId)?.score ?? 0);
      }).catch(() => {
        if (active) setProgressError(true);
      });
    }
    return () => { active = false; };
  }, [user?.id, scenarioId]);

  const saveProgress = async (progressPercentage: number) => {
    if (!user || !scenarioId || startingProgress === null || progressPercentage <= startingProgress) return;
    try { await persistProgress(user.id, scenarioId, progressPercentage); }
    catch (error) { console.error('Unable to save progress', error); }
  };

  if (!scenario) return <div className="p-10 text-white">Scenario Locked.</div>;

  if (progressError) return (
    <div className="min-h-screen bg-slate-950 text-white p-8">
      <p className="mb-4">Unable to load saved progress. Please try again.</p>
      <Link to={`/category/${mode}`} className="text-emerald-400">Return to Operations</Link>
    </div>
  );

  if (startingProgress === null) return <div className="min-h-screen bg-slate-950 text-emerald-400 p-8">Loading mission progress...</div>;

  const initialQuestionIndex = startingProgress >= 100 ? 0 : Math.max(0, Math.min(scenario.questions.length - 1, Math.round(startingProgress * scenario.questions.length / 100)));

  if (complete) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
        <div className="bg-slate-900 p-12 rounded-2xl border border-emerald-500/50 shadow-[0_0_50px_rgba(16,185,129,0.2)] max-w-lg w-full text-center">
          <div className="w-24 h-24 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <TrophyIcon className="w-12 h-12 text-emerald-400" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-2">Operation Success</h2>
          <p className="text-slate-400 mb-8">Debrief complete. Mission progress updated.</p>
          <div className="grid gap-3">
             <Link to="/profile" className="py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl">
               View Updated Profile
             </Link>
             <Link to={`/category/${mode}`} className="py-3 bg-slate-800 text-slate-300 hover:bg-slate-700 font-bold rounded-xl">
               Return to Operations
             </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
       <header className="p-4 border-b border-slate-900 bg-slate-950 flex justify-between items-center px-6">
         <Link to={`/category/${mode}`} className="text-slate-500 hover:text-white transition-colors font-mono text-xs uppercase tracking-widest">&larr; ABORT</Link>
         <span className="text-emerald-500 text-xs font-mono uppercase tracking-widest">LIVE SIMULATION // {scenario.title}</span>
         <div className="w-10"></div>
       </header>
       <GameInterface 
         key={scenario.id}
         mode={mode as 'defense' | 'attack'} 
         scenario={scenario} 
         initialQuestionIndex={initialQuestionIndex}
         onComplete={() => { saveProgress(100); setComplete(true); }}
         onProgress={(p) => saveProgress(p)}
       />
    </div>
  );
};

// --- Main App Logic ---
export default function App() {
  const [hasEntered, setHasEntered] = useState(false);

  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={
            !hasEntered ? <IntroScreen onEnter={() => setHasEntered(true)} /> : <Navigate to="/login" />
          } />
          
          <Route path="/login" element={<AuthPage type="login" />} />
          <Route path="/signup" element={<AuthPage type="signup" />} />
          
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/leaderboard" element={<ProtectedRoute><Leaderboard /></ProtectedRoute>} />
          
          <Route path="/category/:type" element={<ProtectedRoute><MissionSelect /></ProtectedRoute>} />
          <Route path="/game/:mode/:scenarioId" element={<ProtectedRoute><GameSession /></ProtectedRoute>} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen bg-black flex items-center justify-center text-emerald-500 font-mono text-sm animate-pulse">ESTABLISHING UPLINK...</div>;
  if (!user) return <Navigate to="/login" />;
  return <>{children}</>;
};
