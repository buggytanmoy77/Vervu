import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Sparkles,
  Video,
  Code2,
  Layers,
  Shield,
  ArrowRight,
  CheckCircle2,
  Terminal,
  Zap,
  Lock,
  Users,
  Compass,
  Laptop
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const LandingPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [roomCode, setRoomCode] = useState('');

  const handleStartInstantRoom = () => {
    const newRoom = `interview-${Math.random().toString(36).substring(2, 8)}`;
    navigate(`/room/${newRoom}`);
  };

  const handleJoinByCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomCode.trim()) return;
    const cleanRoom = roomCode.trim().toLowerCase().replace(/^#/, '');
    navigate(`/room/${cleanRoom}`);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0d] text-neutral-100 flex flex-col font-sans select-none overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative px-6 pt-16 pb-20 md:pt-24 md:pb-28 max-w-7xl mx-auto w-full text-center flex flex-col items-center">
        {/* Ambient Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-indigo-600/15 via-violet-600/15 to-emerald-500/10 blur-[130px] pointer-events-none rounded-full" />

        {/* Eyebrow */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-neutral-900/90 border border-neutral-800 text-xs text-neutral-300 mb-6 shadow-xl backdrop-blur-md">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          <span>Professional Technical Interview Platform</span>
          <span className="text-neutral-600">|</span>
          <span className="text-emerald-400 font-semibold">WebRTC · RoughJS · Code Runner</span>
        </div>

        {/* Headline */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-white max-w-4xl mx-auto leading-[1.1]">
          Conduct Flawless{' '}
          <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-emerald-400 bg-clip-text text-transparent">
            Technical Interviews
          </span>{' '}
          in Real Time.
        </h1>

        <p className="mt-6 text-sm sm:text-base md:text-lg text-neutral-400 max-w-2xl mx-auto leading-relaxed">
          High-performance peer-to-peer video, collaborative architecture canvas with RoughJS, and multi-language live code execution. Built for companies and candidates.
        </p>

        {/* CTAs */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4 w-full max-w-md">
          {isAuthenticated ? (
            <button
              onClick={() => navigate('/dashboard')}
              className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-sm shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-2 transition"
            >
              <span>Go to Your Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <>
              <button
                onClick={handleStartInstantRoom}
                className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-sm shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-2 transition"
              >
                <Video className="w-4 h-4" />
                <span>Start Instant Room</span>
              </button>
              <Link
                to="/register"
                className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-neutral-900/90 hover:bg-neutral-800 border border-neutral-800 text-neutral-200 font-bold text-sm flex items-center justify-center gap-2 transition"
              >
                <Shield className="w-4 h-4 text-emerald-400" />
                <span>Register Account</span>
              </Link>
            </>
          )}
        </div>

        {/* Join by Room Code Box */}
        <div className="mt-8 w-full max-w-md">
          <form
            onSubmit={handleJoinByCode}
            className="flex items-center gap-2 p-1.5 rounded-2xl bg-neutral-900/80 border border-neutral-800 shadow-xl backdrop-blur-md"
          >
            <input
              type="text"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value)}
              placeholder="Enter room code (e.g. interview-xyz)"
              className="flex-1 px-4 py-2 bg-transparent text-xs text-neutral-200 placeholder-neutral-500 focus:outline-none font-mono"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 font-semibold text-xs transition flex items-center gap-1.5"
            >
              <span>Join</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </section>

      {/* Feature Pillar Grid */}
      <section className="px-6 py-16 max-w-6xl mx-auto w-full border-t border-neutral-900">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Built for True Technical Rigor</h2>
          <p className="mt-2 text-xs sm:text-sm text-neutral-400">
            Everything engineers and hiring managers need in one cohesive, synchronized workspace.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="p-6 rounded-3xl bg-neutral-900/40 border border-neutral-800/80 hover:border-neutral-700 transition flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 flex items-center justify-center">
                <Layers className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white">Architecture Canvas</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Hand-drawn RoughJS shapes, database entities, queue blocks, and custom arrow connectors with real-time cursor sync and Undo/Redo history.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-neutral-800/60 flex items-center gap-2 text-[11px] text-neutral-400 font-mono">
              <Zap className="w-3.5 h-3.5 text-indigo-400" />
              <span>Multi-user live synchronized</span>
            </div>
          </div>

          {/* Card 2 */}
          <div className="p-6 rounded-3xl bg-neutral-900/40 border border-neutral-800/80 hover:border-neutral-700 transition flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
                <Terminal className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white">Live Code Execution</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Execute Python, JavaScript, TypeScript, Go, and C++ directly in session. Remote code cursor shows your peer typing in real time.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-neutral-800/60 flex items-center gap-2 text-[11px] text-neutral-400 font-mono">
              <Zap className="w-3.5 h-3.5 text-emerald-400" />
              <span>Piston Sandbox Execution</span>
            </div>
          </div>

          {/* Card 3 */}
          <div className="p-6 rounded-3xl bg-neutral-900/40 border border-neutral-800/80 hover:border-neutral-700 transition flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-violet-500/10 border border-violet-500/30 text-violet-400 flex items-center justify-center">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white">Privacy & Safe Defaults</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Hardware cameras and microphones are strictly disabled by default. Media streams activate only when explicitly enabled by the user.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-neutral-800/60 flex items-center gap-2 text-[11px] text-neutral-400 font-mono">
              <CheckCircle2 className="w-3.5 h-3.5 text-violet-400" />
              <span>Zero-leak WebRTC handshake</span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-neutral-900 py-6 px-6 text-center text-xs text-neutral-500">
        <p>Vervu · Professional Real-Time Technical Interview Platform</p>
      </footer>
    </div>
  );
};
