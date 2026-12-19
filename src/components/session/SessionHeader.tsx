import React from 'react';
import {
  Clock,
  Play,
  Pause,
  PlusCircle,
  ArrowLeftRight,
  LogOut,
  Shield,
  Sparkles,
  Users,
  Code2
} from 'lucide-react';
import { ParticipantRole, SessionRound, SessionState } from '../../types/session';

interface SessionHeaderProps {
  round: SessionRound;
  userRole: ParticipantRole;
  partnerName: string;
  sessionState: SessionState;
  timeLeftSeconds: number;
  isTimerRunning: boolean;
  onToggleTimer: () => void;
  onAddFiveMinutes: () => void;
  onTriggerRoleSwap: () => void;
  onLeaveSession: () => void;
  onToggleQuestionDrawer: () => void;
  isQuestionDrawerOpen: boolean;
}

export const SessionHeader: React.FC<SessionHeaderProps> = ({
  round,
  userRole,
  partnerName,
  sessionState,
  timeLeftSeconds,
  isTimerRunning,
  onToggleTimer,
  onAddFiveMinutes,
  onTriggerRoleSwap,
  onLeaveSession,
  onToggleQuestionDrawer,
  isQuestionDrawerOpen
}) => {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const isLowTime = timeLeftSeconds <= 300; // <= 5 minutes

  return (
    <header className="h-14 border-b border-neutral-800 bg-neutral-900/90 backdrop-blur-md px-4 flex items-center justify-between select-none z-30">
      {/* Left: Brand + Round & Role Badges */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 pr-3 border-r border-neutral-800">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <span className="font-bold text-sm tracking-wider text-white">VERVU</span>
            <span className="text-[10px] text-neutral-400 block -mt-1 font-mono">PEER INTERVIEW</span>
          </div>
        </div>

        {/* Round Badge */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-neutral-800 border border-neutral-700/60 text-xs font-medium text-neutral-300">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Round {round} of 2</span>
        </div>

        {/* User Role Badge */}
        {userRole === 'interviewer' ? (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-950/60 border border-emerald-600/40 text-emerald-300 text-xs font-semibold shadow-sm">
            <Shield className="w-3.5 h-3.5 text-emerald-400" />
            <span>You: Interviewer</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-indigo-950/60 border border-indigo-600/40 text-indigo-300 text-xs font-semibold shadow-sm">
            <Code2 className="w-3.5 h-3.5 text-indigo-400" />
            <span>You: Candidate</span>
          </div>
        )}

        {/* Partner Info */}
        <div className="hidden md:flex items-center gap-1.5 text-xs text-neutral-400 pl-1">
          <Users className="w-3.5 h-3.5 text-neutral-500" />
          <span>with <strong className="text-neutral-200">{partnerName}</strong> ({userRole === 'interviewer' ? 'Candidate' : 'Interviewer'})</span>
        </div>
      </div>

      {/* Center: Server-Authoritative Synchronized Countdown Timer */}
      <div className="flex items-center gap-2">
        <div
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border font-mono font-medium text-sm transition-colors ${
            isLowTime
              ? 'bg-rose-950/40 border-rose-500/50 text-rose-300 animate-pulse'
              : 'bg-neutral-950 border-neutral-800 text-neutral-200'
          }`}
        >
          <Clock className={`w-4 h-4 ${isLowTime ? 'text-rose-400' : 'text-neutral-400'}`} />
          <span className="tracking-widest font-semibold">{formatTime(timeLeftSeconds)}</span>
        </div>

        {/* Interviewer Only: Timer Controls */}
        {userRole === 'interviewer' && (
          <div className="flex items-center gap-1 bg-neutral-950 border border-neutral-800 rounded-lg p-0.5">
            <button
              onClick={onToggleTimer}
              title={isTimerRunning ? 'Pause Round Timer' : 'Resume Round Timer'}
              className="p-1 rounded hover:bg-neutral-800 text-neutral-300 hover:text-white transition"
            >
              {isTimerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 text-emerald-400" />}
            </button>
            <button
              onClick={onAddFiveMinutes}
              title="Add +5 minutes"
              className="p-1 rounded hover:bg-neutral-800 text-neutral-300 hover:text-white transition flex items-center gap-0.5 text-[11px] font-mono px-1.5"
            >
              <PlusCircle className="w-3 h-3 text-indigo-400" />
              <span>5m</span>
            </button>
          </div>
        )}
      </div>

      {/* Right: Actions (Question toggle, Swap round, Leave) */}
      <div className="flex items-center gap-2">
        <button
          onClick={onToggleQuestionDrawer}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition flex items-center gap-1.5 ${
            isQuestionDrawerOpen
              ? 'bg-indigo-600 border-indigo-500 text-white'
              : 'bg-neutral-800 border-neutral-700/60 text-neutral-200 hover:bg-neutral-700'
          }`}
        >
          <span>Problem & Hints</span>
          {userRole === 'interviewer' && (
            <span className="bg-emerald-500/30 text-emerald-300 text-[10px] px-1 rounded uppercase font-semibold">Guide</span>
          )}
        </button>

        {/* Role Swap Button */}
        {round === 1 ? (
          <button
            onClick={onTriggerRoleSwap}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white shadow-md shadow-amber-900/30 transition flex items-center gap-1.5"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span>Swap Roles</span>
          </button>
        ) : (
          <button
            onClick={onTriggerRoleSwap}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-md shadow-emerald-900/30 transition flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Finish & Feedback</span>
          </button>
        )}

        {/* Leave Session */}
        <button
          onClick={onLeaveSession}
          title="Leave Room"
          className="p-1.5 rounded-lg border border-neutral-800 bg-neutral-900 hover:bg-rose-950/40 hover:border-rose-800 text-neutral-400 hover:text-rose-300 transition"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
