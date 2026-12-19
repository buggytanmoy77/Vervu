import React, { useState } from 'react';
import { Star, CheckCircle, ShieldAlert, Award, MessageCircle, ArrowRight } from 'lucide-react';
import { RubricRatings } from '../../types/session';

interface FeedbackModalProps {
  isOpen: boolean;
  partnerName: string;
  onSubmitFeedback: (ratings: RubricRatings) => void;
  onClose: () => void;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  isOpen,
  partnerName,
  onSubmitFeedback,
  onClose
}) => {
  const [problemSolving, setProblemSolving] = useState(4);
  const [communication, setCommunication] = useState(4);
  const [technicalQuality, setTechnicalQuality] = useState(4);
  const [speedAndVerification, setSpeedAndVerification] = useState(4);
  const [positiveFeedback, setPositiveFeedback] = useState('');
  const [improvementFeedback, setImprovementFeedback] = useState('');
  const [wouldRecommendHire, setWouldRecommendHire] = useState<
    'yes' | 'leaning_yes' | 'leaning_no' | 'no'
  >('yes');
  const [isSubmitted, setIsSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitFeedback({
      problemSolving,
      communication,
      technicalQuality,
      speedAndVerification,
      positiveFeedback: positiveFeedback || 'Communicated clearly and handled edge cases well.',
      improvementFeedback: improvementFeedback || 'Keep practicing optimal data structure choices.',
      wouldRecommendHire
    });
    setIsSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 select-none animate-in fade-in duration-200">
      <div className="max-w-lg w-full bg-neutral-900 border border-neutral-800 rounded-2xl p-6 shadow-2xl text-left space-y-5 max-h-[90vh] overflow-y-auto">
        {!isSubmitted ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Header */}
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span className="text-[11px] font-mono text-emerald-400 uppercase tracking-wide">
                  Session Completed
                </span>
              </div>
              <h2 className="text-xl font-bold text-white">Peer Feedback for {partnerName}</h2>
              <p className="text-neutral-400 text-xs mt-1">
                Honest, actionable feedback makes practice valuable. Your ratings help your peer track their growth.
              </p>
            </div>

            {/* Rubric Star Ratings */}
            <div className="space-y-3 bg-neutral-950 p-3.5 rounded-xl border border-neutral-800">
              {[
                { label: 'Problem Solving & Structure', val: problemSolving, set: setProblemSolving },
                { label: 'Communication & Clarification', val: communication, set: setCommunication },
                { label: 'Technical Depth & Code Quality', val: technicalQuality, set: setTechnicalQuality },
                { label: 'Verification & Edge Cases', val: speedAndVerification, set: setSpeedAndVerification }
              ].map(({ label, val, set }, i) => (
                <div key={i} className="flex items-center justify-between text-xs">
                  <span className="text-neutral-300 font-medium">{label}</span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => set(star)}
                        className={`p-1 transition ${
                          star <= val ? 'text-amber-400 scale-110' : 'text-neutral-600 hover:text-neutral-400'
                        }`}
                      >
                        <Star className="w-4 h-4 fill-current" />
                      </button>
                    ))}
                    <span className="text-[11px] font-mono text-neutral-400 ml-1.5 w-6 text-right">
                      {val}/5
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Hiring Decision Recommendation */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300">
                Peer Recommendation:
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { id: 'yes', label: 'Strong Yes', color: 'border-emerald-500 text-emerald-400 bg-emerald-950/40' },
                  { id: 'leaning_yes', label: 'Yes', color: 'border-teal-500 text-teal-400 bg-teal-950/40' },
                  { id: 'leaning_no', label: 'Leaning No', color: 'border-amber-500 text-amber-400 bg-amber-950/40' },
                  { id: 'no', label: 'No', color: 'border-rose-500 text-rose-400 bg-rose-950/40' }
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setWouldRecommendHire(opt.id as any)}
                    className={`py-2 px-1 rounded-lg text-xs font-semibold border transition text-center ${
                      wouldRecommendHire === opt.id
                        ? opt.color
                        : 'border-neutral-800 bg-neutral-950 text-neutral-400 hover:bg-neutral-800'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Text Inputs */}
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-neutral-300 font-semibold mb-1">
                  🌟 What did they do well?
                </label>
                <textarea
                  value={positiveFeedback}
                  onChange={(e) => setPositiveFeedback(e.target.value)}
                  placeholder="e.g. Explained the space complexity trade-offs clearly before writing code..."
                  rows={2}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-2.5 text-neutral-200 placeholder-neutral-600 focus:outline-none focus:border-indigo-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-neutral-300 font-semibold mb-1">
                  🎯 One actionable area to improve:
                </label>
                <textarea
                  value={improvementFeedback}
                  onChange={(e) => setImprovementFeedback(e.target.value)}
                  placeholder="e.g. Try writing small test assertions before concluding the round..."
                  rows={2}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-2.5 text-neutral-200 placeholder-neutral-600 focus:outline-none focus:border-indigo-500 resize-none"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-neutral-800">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-xs text-neutral-400 hover:text-white transition"
              >
                Skip for now
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md transition flex items-center gap-1.5"
              >
                <span>Submit Feedback</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        ) : (
          /* Confirmation / Next Steps */
          <div className="text-center py-6 space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-emerald-950 border border-emerald-600/50 flex items-center justify-center text-emerald-400">
              <CheckCircle className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Feedback Submitted!</h3>
              <p className="text-neutral-400 text-xs mt-1">
                Your feedback has been added to {partnerName}'s practice history.
              </p>
            </div>
            <div className="pt-4 flex flex-col sm:flex-row gap-2 justify-center">
              <button
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold transition"
              >
                Back to Session Room
              </button>
              <button
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md transition"
              >
                Re-enter Queue for New Session
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
