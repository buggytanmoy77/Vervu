import React, { useState } from 'react';
import { X, Calendar, Clock, Mail, User, Sparkles, Copy, Check, Plus, Trash2, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ScheduledInterview } from '../../types/auth';

interface ScheduleInterviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (interview: ScheduledInterview) => void;
}

export const ScheduleInterviewModal: React.FC<ScheduleInterviewModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const { user, scheduleInterview } = useAuth();

  const [title, setTitle] = useState('');
  const [candidateName, setCandidateName] = useState('');
  const [candidateEmail, setCandidateEmail] = useState('');
  const [slots, setSlots] = useState<string[]>(['Tomorrow at 3:00 PM']);
  const [durationMinutes, setDurationMinutes] = useState(45);

  const [createdInterview, setCreatedInterview] = useState<ScheduledInterview | null>(null);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleAddSlot = () => {
    setSlots((prev) => [...prev, '']);
  };

  const handleUpdateSlot = (index: number, value: string) => {
    setSlots((prev) => {
      const copy = [...prev];
      copy[index] = value;
      return copy;
    });
  };

  const handleRemoveSlot = (index: number) => {
    if (slots.length <= 1) return;
    setSlots((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!candidateEmail.trim() || !title.trim()) return;

    const validSlots = slots.map((s) => s.trim()).filter((s) => s.length > 0);
    const finalSlots = validSlots.length > 0 ? validSlots : ['To be confirmed by interviewer'];

    const interview = scheduleInterview({
      title: title.trim(),
      candidateName: candidateName.trim() || 'Candidate',
      candidateEmail: candidateEmail.trim(),
      proposedSlots: finalSlots,
      durationMinutes
    });

    setCreatedInterview(interview);
    if (onSuccess) onSuccess(interview);
  };

  const getInviteUrl = (roomId: string) => {
    return `${window.location.origin}/room/${roomId}`;
  };

  const handleCopyLink = () => {
    if (!createdInterview) return;
    navigator.clipboard.writeText(getInviteUrl(createdInterview.roomId));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleResetAndClose = () => {
    setCreatedInterview(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-lg bg-[#111116] border border-neutral-800 rounded-3xl p-6 sm:p-7 shadow-2xl relative text-neutral-100">
        <button
          onClick={handleResetAndClose}
          className="absolute top-5 right-5 p-1.5 rounded-xl text-neutral-400 hover:text-white hover:bg-neutral-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {createdInterview ? (
          <div className="text-center py-3 space-y-5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
              <Check className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-xl font-bold text-white">Interview Booked & Sent!</h3>
              <p className="text-xs text-neutral-400 mt-1">
                Candidate <span className="text-emerald-400 font-semibold">{createdInterview.candidateEmail}</span> will be prompted to tick and confirm their slot.
              </p>
            </div>

            <div className="bg-neutral-900/90 border border-neutral-800 rounded-2xl p-4 text-left space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-neutral-400">Round Title:</span>
                <span className="font-semibold text-white">{createdInterview.title}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-neutral-400">Candidate:</span>
                <span className="text-neutral-200">{createdInterview.candidateName} ({createdInterview.candidateEmail})</span>
              </div>
              <div>
                <span className="text-neutral-400 block mb-1">Proposed Slots to Select:</span>
                <div className="space-y-1">
                  {createdInterview.proposedSlots.map((slot, idx) => (
                    <div key={idx} className="px-2.5 py-1 rounded bg-neutral-950 border border-neutral-800 text-[11px] text-neutral-300">
                      • {slot}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Direct candidate invite link */}
            <div>
              <label className="block text-xs font-semibold text-neutral-400 text-left mb-1.5">
                Shareable Candidate Invite Link:
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={getInviteUrl(createdInterview.roomId)}
                  className="flex-1 px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-xs font-mono text-neutral-300 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition ${
                    copied
                      ? 'bg-emerald-600 text-white'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/30'
                  }`}
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <a
                href={`/room/${createdInterview.roomId}`}
                className="flex-1 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-bold transition flex items-center justify-center gap-2"
              >
                <span>Preview Room</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={handleResetAndClose}
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-2.5 mb-1">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Book Candidate Interview</h3>
                <p className="text-xs text-neutral-400">Offer slot(s) for the candidate to review and confirm.</p>
              </div>
            </div>

            {/* Round Title */}
            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1">
                Round Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. ZS Associates BTSA Interview"
                className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-neutral-200 focus:outline-none focus:border-emerald-500 transition"
              />
            </div>

            {/* Candidate Name & Email */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-neutral-300 mb-1 flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-neutral-400" />
                  <span>Candidate Name</span>
                </label>
                <input
                  type="text"
                  required
                  value={candidateName}
                  onChange={(e) => setCandidateName(e.target.value)}
                  placeholder="e.g. Sarah Chen"
                  className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-neutral-200 focus:outline-none focus:border-emerald-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-300 mb-1 flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-neutral-400" />
                  <span>Candidate Email</span>
                </label>
                <input
                  type="email"
                  required
                  value={candidateEmail}
                  onChange={(e) => setCandidateEmail(e.target.value)}
                  placeholder="candidate@gmail.com"
                  className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-neutral-200 focus:outline-none focus:border-emerald-500 transition"
                />
              </div>
            </div>

            {/* Proposed Slots */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-neutral-300 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-neutral-400" />
                  <span>Proposed Time Slot(s) for Candidate</span>
                </label>
                <button
                  type="button"
                  onClick={handleAddSlot}
                  className="text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add Slot Option</span>
                </button>
              </div>

              <div className="space-y-2">
                {slots.map((slot, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <input
                      type="text"
                      required
                      value={slot}
                      onChange={(e) => handleUpdateSlot(index, e.target.value)}
                      placeholder={`e.g. Tomorrow at ${3 + index}:00 PM`}
                      className="flex-1 px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-neutral-200 focus:outline-none focus:border-emerald-500 transition"
                    />
                    {slots.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveSlot(index)}
                        className="p-2 rounded-xl text-neutral-500 hover:text-rose-400 hover:bg-neutral-800 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-neutral-500 mt-1">
                The candidate will see these options and tick the slot they want.
              </p>
            </div>

            {/* Duration */}
            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1">
                Duration
              </label>
              <select
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-neutral-200 focus:outline-none focus:border-emerald-500 transition"
              >
                <option value={30}>30 Minutes</option>
                <option value={45}>45 Minutes (Standard)</option>
                <option value={60}>60 Minutes</option>
                <option value={90}>90 Minutes</option>
              </select>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2 transition"
              >
                <Sparkles className="w-4 h-4" />
                <span>Send Interview Invitation</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
