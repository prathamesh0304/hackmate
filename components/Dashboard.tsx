
import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Skull, User, Trophy, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Dashboard: React.FC = () => {
  const { user, signOut } = useAuth();

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      {/* Top Nav */}
      <header className="h-16 border-b border-slate-800 bg-slate-900/50 backdrop-blur flex items-center justify-between px-6 sticky top-0 z-50">
        <div className="font-bold text-xl tracking-tight flex items-center gap-2">
           <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
           HACKMATE
        </div>
        
        <div className="flex items-center gap-6 text-sm font-medium">
          <Link to="/profile" className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
            <User size={16} />
            Profile
          </Link>
          <Link to="/leaderboard" className="flex items-center gap-2 text-slate-400 hover:text-amber-400 transition-colors">
            <Trophy size={16} />
            Rankings
          </Link>
          <div className="h-4 w-px bg-slate-700 mx-2" />
          <div className="text-slate-500 font-mono hidden md:block">
            OP: {user?.email?.split('@')[0]}
          </div>
          <button onClick={signOut} className="text-red-400 hover:text-red-300">
            <LogOut size={16} />
          </button>
        </div>
      </header>

      {/* Main Content - 2 Big Tiles */}
      <main className="flex-1 p-6 flex items-center justify-center">
        <div className="grid md:grid-cols-2 gap-8 w-full max-w-6xl h-[600px]">
          
          {/* Defense Tile */}
          <Link to="/category/defense" className="group relative rounded-3xl overflow-hidden border border-slate-800 hover:border-blue-500 transition-all duration-500">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-900/40 to-slate-900 z-0" />
            <div className="absolute inset-0 opacity-30 bg-[url('https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80')] bg-cover bg-center transition-transform duration-700 group-hover:scale-110" />
            <div className="absolute inset-0 bg-blue-500/0 group-hover:bg-blue-500/10 transition-colors duration-500" />
            
            <div className="relative z-10 h-full flex flex-col justify-end p-10">
              <div className="mb-4 p-4 bg-blue-500/20 backdrop-blur w-fit rounded-2xl">
                <Shield className="w-12 h-12 text-blue-400" />
              </div>
              <h2 className="text-4xl font-bold text-white mb-2">Defense Tactics</h2>
              <p className="text-blue-200/80 max-w-md">
                Blue Team Operations. Secure infrastructure, patch vulnerabilities, and repel active threats.
              </p>
              <div className="mt-6 flex items-center gap-2 text-blue-400 font-mono text-sm opacity-0 group-hover:opacity-100 transition-opacity translate-y-4 group-hover:translate-y-0 duration-300">
                INITIATE PROTOCOLS &rarr;
              </div>
            </div>
          </Link>

          {/* Attack Tile */}
          <Link to="/category/attack" className="group relative rounded-3xl overflow-hidden border border-slate-800 hover:border-purple-500 transition-all duration-500">
             <div className="absolute inset-0 bg-gradient-to-br from-purple-900/40 to-slate-900 z-0" />
             <div className="absolute inset-0 opacity-30 bg-[url('https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&q=80')] bg-cover bg-center transition-transform duration-700 group-hover:scale-110" />
             <div className="absolute inset-0 bg-purple-500/0 group-hover:bg-purple-500/10 transition-colors duration-500" />
             
             <div className="relative z-10 h-full flex flex-col justify-end p-10">
               <div className="mb-4 p-4 bg-purple-500/20 backdrop-blur w-fit rounded-2xl">
                 <Skull className="w-12 h-12 text-purple-400" />
               </div>
               <h2 className="text-4xl font-bold text-white mb-2">Attack Ops</h2>
               <p className="text-purple-200/80 max-w-md">
                 Red Team Operations. Penetration testing, exploit development, and social engineering simulations.
               </p>
               <div className="mt-6 flex items-center gap-2 text-purple-400 font-mono text-sm opacity-0 group-hover:opacity-100 transition-opacity translate-y-4 group-hover:translate-y-0 duration-300">
                 START INFILTRATION &rarr;
               </div>
             </div>
          </Link>

        </div>
      </main>
    </div>
  );
};
