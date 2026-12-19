import React from 'react';
import { ArrowLeftRight, CheckCircle2, Shield, Code2, Sparkles } from 'lucide-react';
import { ParticipantRole } from '../../types/session';

interface RoleSwapModalProps {
  isOpen: boolean;
  previousRole: ParticipantRole;
  newRole: ParticipantRole;
  partnerName: string;
  nextQuestionTitle: string;
  onConfirmSwap: () => void;
}

export const RoleSwapModal: React.FC<RoleSwapModalProps> = ({
  isOpen,
  previousRole,
  newRole,
  partnerName,
  nextQuestionTitle,
  onConfirmSwap
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 select-none animate-in fade-in duration-200">
      <div className="max-w-md w-full bg-neutral-900 border border-neutral-800 rounded-2xl p-6 shadow-2xl text-center space-y-5">
        {/* Animated Icon */}
        <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-tr from-amber-600 to-orange-500 flex items-center justify-center text-white shadow-xl shadow-amber-500/20">
          <ArrowLeftRight className="w-8 h-8 animate-pulse" />
        </div>

        {/* Heading */}
        <div>
          <span className="px-2.5 py-1 rounded-full bg-amber-950 border border-amber-800 text-amber-300 text-[11px] font-semibold tracking-wide uppercase">
            Round 1 Complete
          </span>
          <h2 className="text-xl font-bold text-white mt-2">Swapping Interview Roles!</h2>
          <p className="text-neutral-400 text-xs mt-1">
            In Vervu peer interviews, both partners get equal practice on both sides of the table.
          </p>
        </div>

        {/* Role Transformation Display */}
        <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 flex items-center justify-between text-left">
          <div className="flex-1">
            <span className="text-[10px] text-neutral-500 block uppercase font-mono">Previous Role</span>
            <span className="text-sm font-semibold text-neutral-300 capitalize">{previousRole}</span>
          </div>

          <div className="px-2 text-neutral-500">
            <ArrowLeftRight className="w-4 h-4 text-amber-400" />
          </div>

          <div className="flex-1 text-right">
            <span className="text-[10px] text-neutral-500 block uppercase font-mono">Your New Role</span>
            <span
              className={`text-sm font-bold capitalize flex items-center justify-end gap-1 ${
                newRole === 'interviewer' ? 'text-emerald-400' : 'text-indigo-400'
              }`}
            >
              {newRole === 'interviewer' ? (
                <>
                  <Shield className="w-4 h-4" /> Interviewer
                </>
              ) : (
                <>
                  <Code2 className="w-4 h-4" /> Candidate
                </>
              )}
            </span>
          </div>
        </div>

        {/* Next Round Details */}
        <div className="p-3 rounded-lg bg-neutral-950/70 border border-neutral-800/80 text-left text-xs space-y-1">
          <div className="text-[11px] text-neutral-400">
            <strong>Round 2 Focus:</strong> <span className="text-neutral-200">{nextQuestionTitle}</span>
          </div>
          <div className="text-[11px] text-neutral-500">
            Timer resets to 45:00. Workspace tab switches to Round 2 buffer.
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={onConfirmSwap}
          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 hover:from-amber-500 hover:to-orange-500 text-white font-semibold text-xs shadow-lg transition flex items-center justify-center gap-2"
        >
          <Sparkles className="w-4 h-4" />
          <span>Begin Round 2</span>
        </button>
      </div>
    </div>
  );
};
