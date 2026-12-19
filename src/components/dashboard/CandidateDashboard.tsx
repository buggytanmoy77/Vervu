import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  Clock,
  ArrowRight,
  CheckCircle2,
  Users,
  Copy,
  Check,
  Building,
  CheckSquare,
  Square,
  FileText,
  Phone,
  Mail,
  User as UserIcon,
  Globe
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const CandidateDashboard: React.FC = () => {
  const { user, interviews, confirmInterviewSlot } = useAuth();
  const navigate = useNavigate();

  const [selectedSlots, setSelectedSlots] = useState<{ [interviewId: string]: string }>({});
  const [copiedPractice, setCopiedPractice] = useState(false);

  const candidateEmail = user?.email?.toLowerCase() || '';

  // Filter interviews by candidate email
  const myInterviews = interviews.filter(
    (i) => i.candidateEmail.toLowerCase() === candidateEmail
  );

  const pendingInvitations = myInterviews.filter((i) => i.status === 'pending_confirmation');
  const confirmedInterviews = myInterviews.filter((i) => i.status === 'confirmed');

  const handleStartPracticeRoom = () => {
    const practiceId = `practice-${Math.random().toString(36).substring(2, 8)}`;
    navigate(`/room/${practiceId}`);
  };

  const handleCopyPracticeLink = () => {
    const practiceId = `practice-${Math.random().toString(36).substring(2, 8)}`;
    const url = `${window.location.origin}/room/${practiceId}`;
    navigator.clipboard.writeText(url);
    setCopiedPractice(true);
    setTimeout(() => setCopiedPractice(false), 2000);
  };

  const handleConfirmSlot = (interviewId: string) => {
    const interview = pendingInvitations.find((i) => i.id === interviewId);
    if (!interview) return;
    const chosen = selectedSlots[interviewId] || interview.proposedSlots[0];
    if (!chosen) return;
    confirmInterviewSlot(interviewId, chosen);
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-7 select-none">
      {/* 1. Candidate Personal Profile Card (Clean - No Tags) */}
      <div className="p-6 rounded-2xl bg-neutral-900/80 border border-neutral-800 shadow-xl backdrop-blur-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-neutral-800/80 pb-4">
          <div className="flex items-center gap-3">
            <div
              style={{ backgroundColor: user?.avatarColor || '#6366f1' }}
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-lg font-black text-white shadow-lg"
            >
              {(user?.name?.charAt(0) || 'C').toUpperCase()}
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">{user?.name || 'Candidate'}</h1>
              <span className="text-xs text-neutral-400">{user?.email}</span>
            </div>
          </div>

          {/* Quick Practice Room Launcher */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handleCopyPracticeLink}
              className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-neutral-300 hover:text-white text-xs font-medium transition flex items-center justify-center gap-1.5"
            >
              {copiedPractice ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              <span>{copiedPractice ? 'Copied Link' : 'Copy Friend Link'}</span>
            </button>
            <button
              onClick={handleStartPracticeRoom}
              className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2 transition"
            >
              <Users className="w-4 h-4" />
              <span>Practice with Friends</span>
            </button>
          </div>
        </div>

        {/* Candidate Details Snippets (Phone, Resume, Links) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          {/* Phone */}
          <div className="flex items-center gap-2.5 p-3 rounded-xl bg-neutral-950 border border-neutral-800 text-neutral-300">
            <Phone className="w-4 h-4 text-neutral-500 flex-shrink-0" />
            <div className="truncate">
              <span className="text-[10px] text-neutral-500 block uppercase font-semibold">Phone</span>
              <span>{user?.candidateDetails?.phone || 'Not provided'}</span>
            </div>
          </div>

          {/* Resume */}
          <div className="flex items-center gap-2.5 p-3 rounded-xl bg-neutral-950 border border-neutral-800 text-neutral-300">
            <FileText className="w-4 h-4 text-indigo-400 flex-shrink-0" />
            <div className="truncate">
              <span className="text-[10px] text-neutral-500 block uppercase font-semibold">Resume</span>
              <span className="truncate">{user?.candidateDetails?.resumeName || 'Uploaded at registration'}</span>
            </div>
          </div>

          {/* Portfolio / LinkedIn */}
          <div className="flex items-center gap-2.5 p-3 rounded-xl bg-neutral-950 border border-neutral-800 text-neutral-300">
            <Globe className="w-4 h-4 text-neutral-500 flex-shrink-0" />
            <div className="truncate">
              <span className="text-[10px] text-neutral-500 block uppercase font-semibold">Profile Link</span>
              {user?.candidateDetails?.linkedinUrl || user?.candidateDetails?.portfolioUrl ? (
                <a
                  href={user?.candidateDetails?.linkedinUrl || user?.candidateDetails?.portfolioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-400 hover:underline truncate block"
                >
                  {user?.candidateDetails?.linkedinUrl || user?.candidateDetails?.portfolioUrl}
                </a>
              ) : (
                <span className="text-neutral-500">Not provided</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Pending Company Invitations (Slot Selection & Ticking) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-amber-400" />
            <span>Pending Interview Invitations</span>
            <span className="px-2 py-0.2 rounded-full bg-neutral-800 text-[11px] text-neutral-400">
              {pendingInvitations.length}
            </span>
          </h2>
        </div>

        {pendingInvitations.length === 0 ? (
          <div className="p-6 rounded-2xl bg-neutral-900/40 border border-dashed border-neutral-800 text-center text-xs text-neutral-500">
            No pending interview invitations for <span className="text-neutral-300">{candidateEmail}</span>. When a company schedules an interview with you, it will appear here.
          </div>
        ) : (
          <div className="space-y-3">
            {pendingInvitations.map((item) => {
              const currentSelected = selectedSlots[item.id] || item.proposedSlots[0];
              return (
                <div
                  key={item.id}
                  className="p-5 rounded-2xl bg-neutral-900/90 border border-amber-500/30 hover:border-amber-500/50 transition space-y-4 shadow-lg"
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold flex items-center gap-1">
                          <Building className="w-3 h-3" />
                          <span>{item.companyName}</span>
                        </span>
                        <span className="text-xs text-neutral-400">· By {item.interviewerName}</span>
                      </div>
                      <h3 className="text-base font-bold text-white mt-1">{item.title}</h3>
                    </div>

                    <span className="px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold">
                      Tick Your Slot
                    </span>
                  </div>

                  {/* Slot ticking options */}
                  <div className="space-y-2 pt-1">
                    <span className="text-xs font-semibold text-neutral-300 block">
                      Assigned time slot options:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {item.proposedSlots.map((slot) => {
                        const isTicked = currentSelected === slot;
                        return (
                          <button
                            key={slot}
                            type="button"
                            onClick={() =>
                              setSelectedSlots((prev) => ({
                                ...prev,
                                [item.id]: slot
                              }))
                            }
                            className={`p-3 rounded-xl border text-left flex items-center gap-3 transition ${
                              isTicked
                                ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-md'
                                : 'bg-neutral-950/70 border-neutral-800 text-neutral-400 hover:text-neutral-200'
                            }`}
                          >
                            {isTicked ? (
                              <CheckSquare className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                            ) : (
                              <Square className="w-4 h-4 text-neutral-500 flex-shrink-0" />
                            )}
                            <div className="text-xs font-medium">{slot}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Confirm Button */}
                  <div className="flex items-center justify-end gap-3 pt-2 border-t border-neutral-800/80">
                    <button
                      type="button"
                      onClick={() => handleConfirmSlot(item.id)}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow-md shadow-emerald-600/30 flex items-center gap-2 transition"
                    >
                      <Check className="w-4 h-4" />
                      <span>Confirm & Accept Slot</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. Confirmed Scheduled Interviews */}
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
            No confirmed interviews yet. Once you confirm an invitation slot above, it will appear here.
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
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-semibold">
                      {item.companyName}
                    </span>
                    <span className="text-xs text-neutral-400">· By {item.interviewerName}</span>
                  </div>
                  <h3 className="font-bold text-white text-sm">{item.title}</h3>
                  <div className="flex items-center gap-2 text-xs text-neutral-400 pt-0.5">
                    <Clock className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-300 font-medium">{item.confirmedSlot}</span>
                    <span>·</span>
                    <span>{item.durationMinutes} mins</span>
                  </div>
                </div>

                <button
                  onClick={() => navigate(`/room/${item.roomId}`)}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30 flex items-center justify-center gap-2 transition"
                >
                  <span>Join Interview Room</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
