import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  Clock,
  Video,
  Plus,
  Copy,
  Check,
  Building,
  Users,
  ArrowRight,
  Sparkles,
  Hourglass,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ScheduleInterviewModal } from './ScheduleInterviewModal';

export const InterviewerDashboard: React.FC = () => {
  const { user, interviews } = useAuth();
  const navigate = useNavigate();

  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [copiedRoomId, setCopiedRoomId] = useState<string | null>(null);

  const company = user?.interviewerDetails?.companyName || 'Company';
  const jobTitle = user?.interviewerDetails?.jobTitle || 'Interviewer';

  const handleStartInstantInterview = () => {
    const instantRoom = `interview-${Math.random().toString(36).substring(2, 8)}`;
    navigate(`/room/${instantRoom}`);
  };

  const handleCopyLink = (roomId: string) => {
    const url = `${window.location.origin}/room/${roomId}`;
    navigator.clipboard.writeText(url);
    setCopiedRoomId(roomId);
    setTimeout(() => setCopiedRoomId(null), 2000);
  };

  const pendingInterviews = interviews.filter((i) => i.status === 'pending_confirmation');
  const confirmedInterviews = interviews.filter((i) => i.status === 'confirmed');

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-7 select-none">
      {/* Clean Profile & Quick Action Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-2xl bg-neutral-900/80 border border-neutral-800 shadow-xl backdrop-blur-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center gap-1.5">
              <Building className="w-3.5 h-3.5" />
              <span>{company}</span>
            </span>
            <span className="text-xs text-neutral-400 font-mono">· {jobTitle}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Interviewer Portal · {user?.name || 'Interviewer'}
          </h1>
          <p className="text-xs text-neutral-400">
            Start an instant technical room or book a candidate interview with slot confirmation.
          </p>
        </div>

        {/* 2 Core Actions */}
        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <button
            onClick={() => setIsScheduleOpen(true)}
            className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-white text-xs font-semibold flex items-center justify-center gap-2 transition"
          >
            <Plus className="w-4 h-4 text-emerald-400" />
            <span>Book Interview</span>
          </button>

          <button
            onClick={handleStartInstantInterview}
            className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 transition"
          >
            <Video className="w-4 h-4" />
            <span>Start Instant Room</span>
          </button>
        </div>
      </div>

      {/* 1. Confirmed Upcoming Interviews */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Confirmed Scheduled Interviews</span>
            <span className="px-2 py-0.2 rounded-full bg-neutral-800 text-[11px] text-neutral-400">
              {confirmedInterviews.length}
            </span>
          </h2>
        </div>

        {confirmedInterviews.length === 0 ? (
          <div className="p-6 rounded-2xl bg-neutral-900/40 border border-dashed border-neutral-800 text-center text-xs text-neutral-500">
            No confirmed interviews yet. When a candidate accepts an invite slot, it will appear here.
          </div>
        ) : (
          <div className="space-y-2.5">
            {confirmedInterviews.map((item) => (
              <div
                key={item.id}
                className="p-4 sm:p-5 rounded-2xl bg-neutral-900/80 border border-neutral-800 hover:border-neutral-700 transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white">{item.title}</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-semibold">
                      Confirmed Slot
                    </span>
                  </div>
                  <div className="text-xs text-neutral-300">
                    Candidate: <span className="font-semibold text-white">{item.candidateName}</span> ({item.candidateEmail})
                  </div>
                  <div className="flex items-center gap-2 text-xs text-neutral-400 pt-0.5">
                    <Clock className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-300 font-medium">{item.confirmedSlot}</span>
                    <span>·</span>
                    <span>{item.durationMinutes} mins</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => handleCopyLink(item.roomId)}
                    title="Copy interview room link"
                    className="p-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white transition"
                  >
                    {copiedRoomId === item.roomId ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/room/${item.roomId}`)}
                    className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/20"
                  >
                    <span>Enter Room</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2. Pending Candidate Confirmation */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Hourglass className="w-4 h-4 text-amber-400" />
            <span>Pending Candidate Slot Confirmation</span>
            <span className="px-2 py-0.2 rounded-full bg-neutral-800 text-[11px] text-neutral-400">
              {pendingInterviews.length}
            </span>
          </h2>
        </div>

        {pendingInterviews.length === 0 ? (
          <div className="p-6 rounded-2xl bg-neutral-900/40 border border-dashed border-neutral-800 text-center text-xs text-neutral-500">
            No pending candidate invitations. Click "Book Interview" above to invite a candidate.
          </div>
        ) : (
          <div className="space-y-2.5">
            {pendingInterviews.map((item) => (
              <div
                key={item.id}
                className="p-4 sm:p-5 rounded-2xl bg-neutral-900/60 border border-neutral-800/80 hover:border-neutral-700 transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-neutral-200">{item.title}</span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[10px] font-semibold">
                      Awaiting Candidate
                    </span>
                  </div>
                  <div className="text-xs text-neutral-400">
                    Invited: <span className="text-neutral-200">{item.candidateEmail}</span>
                  </div>
                  <div className="text-[11px] text-neutral-500">
                    Offered Slots: {item.proposedSlots.join(' | ')}
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => handleCopyLink(item.roomId)}
                    className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white text-xs font-medium transition flex items-center justify-center gap-1.5"
                  >
                    {copiedRoomId === item.roomId ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Copied Link</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Invite Link</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/room/${item.roomId}`)}
                    className="px-3.5 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-medium transition"
                  >
                    Join
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Booking Modal */}
      <ScheduleInterviewModal
        isOpen={isScheduleOpen}
        onClose={() => setIsScheduleOpen(false)}
      />
    </div>
  );
};
