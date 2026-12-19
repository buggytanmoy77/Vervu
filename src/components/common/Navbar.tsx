import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, Shield, Code2, LogOut, LayoutDashboard, Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="h-16 px-6 border-b border-neutral-800 bg-[#0e0e11]/90 backdrop-blur-md flex items-center justify-between z-30 select-none">
      {/* Brand */}
      <Link to="/" className="flex items-center gap-2.5 group">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-600/30 group-hover:scale-105 transition-transform">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <div>
          <span className="font-black text-base tracking-wider bg-gradient-to-r from-white via-neutral-200 to-neutral-400 bg-clip-text text-transparent">
            VERVU
          </span>
          <span className="text-[10px] text-neutral-400 block -mt-1 font-mono">TECHNICAL INTERVIEWS</span>
        </div>
      </Link>

      {/* Right Navigation */}
      <div className="flex items-center gap-3">
        {isAuthenticated && user ? (
          <>
            <Link
              to="/dashboard"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-800/80 hover:bg-neutral-700 border border-neutral-700/60 text-xs font-semibold text-neutral-200 transition"
            >
              <LayoutDashboard className="w-3.5 h-3.5 text-indigo-400" />
              <span>Dashboard</span>
            </Link>

            {/* User Pill */}
            <div className="flex items-center gap-2">
              <div
                style={{ backgroundColor: user.avatarColor }}
                className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white shadow-md"
              >
                {user.name.charAt(0).toUpperCase()}
              </div>
              <span className="text-xs font-medium text-neutral-200 hidden md:inline">{user.name}</span>
            </div>

            {/* Logout */}
            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              title="Sign Out"
              className="p-1.5 rounded-xl hover:bg-neutral-800 text-neutral-400 hover:text-rose-400 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </>
        ) : (
          <>
            <Link
              to="/login"
              className="px-3.5 py-1.5 rounded-xl hover:bg-neutral-800 text-xs font-semibold text-neutral-300 hover:text-white transition"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Register</span>
            </Link>
          </>
        )}
      </div>
    </header>
  );
};
