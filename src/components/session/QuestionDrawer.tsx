import React, { useState } from 'react';
import {
  InterviewQuestion,
  ParticipantRole
} from '../../types/session';
import {
  HelpCircle,
  Lightbulb,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  Eye,
  EyeOff,
  Layers,
  Clock,
  Sparkles
} from 'lucide-react';

interface QuestionDrawerProps {
  question: InterviewQuestion;
  userRole: ParticipantRole;
  isOpen: boolean;
  onClose: () => void;
}

export const QuestionDrawer: React.FC<QuestionDrawerProps> = ({
  question,
  userRole,
  isOpen,
  onClose
}) => {
  const [revealedHints, setRevealedHints] = useState<number[]>([]);

  const toggleHint = (index: number) => {
    if (revealedHints.includes(index)) {
      setRevealedHints(revealedHints.filter((i) => i !== index));
    } else {
      setRevealedHints([...revealedHints, index]);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="w-96 md:w-[440px] h-full flex flex-col border-l border-neutral-800 bg-neutral-900 shadow-2xl z-20 select-none animate-in slide-in-from-right duration-200">
      {/* Header */}
      <div className="h-12 border-b border-neutral-800 px-4 flex items-center justify-between bg-neutral-950/60">
        <div className="flex items-center gap-2">
          <span
            className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
              question.difficulty === 'Easy'
                ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                : question.difficulty === 'Medium'
                ? 'bg-amber-950 text-amber-400 border border-amber-800'
                : 'bg-rose-950 text-rose-400 border border-rose-800'
            }`}
          >
            {question.difficulty}
          </span>
          <span className="text-xs text-neutral-400">{question.category}</span>
        </div>
        <button
          onClick={onClose}
          className="text-neutral-400 hover:text-white p-1 rounded hover:bg-neutral-800 text-xs"
        >
          ✕
        </button>
      </div>

      {/* Body: Problem Statement & Interviewer Guide */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5 text-neutral-300 text-xs leading-relaxed">
        {/* Title */}
        <div>
          <h2 className="text-base font-bold text-white mb-1">{question.title}</h2>
          <div className="flex items-center gap-2 text-neutral-400 text-[11px]">
            <Clock className="w-3.5 h-3.5" />
            <span>Target Time: ~{question.estimatedTimeMins} minutes</span>
          </div>
        </div>

        {/* Description */}
        <div className="p-3 bg-neutral-950/80 rounded-lg border border-neutral-800/80 whitespace-pre-wrap font-sans text-neutral-200 leading-normal">
          {question.description}
        </div>

        {/* Examples (if coding) */}
        {question.examples && question.examples.length > 0 && (
          <div className="space-y-2">
            <h3 className="font-semibold text-white flex items-center gap-1.5">
              <span>Examples & Test Cases</span>
            </h3>
            {question.examples.map((ex, i) => (
              <div key={i} className="p-2.5 rounded bg-neutral-950 border border-neutral-800 space-y-1 font-mono text-[11px]">
                <div>
                  <strong className="text-neutral-400">Input: </strong>
                  <span className="text-indigo-300">{ex.input}</span>
                </div>
                <div>
                  <strong className="text-neutral-400">Output: </strong>
                  <span className="text-emerald-300">{ex.output}</span>
                </div>
                {ex.explanation && (
                  <div className="pt-1 text-[10px] text-neutral-400 border-t border-neutral-800/60 font-sans">
                    {ex.explanation}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* System Requirements (if System Design) */}
        {question.systemRequirements && (
          <div className="space-y-3">
            <div>
              <h4 className="font-semibold text-emerald-400 text-xs mb-1.5">Functional Requirements:</h4>
              <ul className="list-disc list-inside space-y-1 text-neutral-300">
                {question.systemRequirements.functional.map((req, i) => (
                  <li key={i}>{req}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-amber-400 text-xs mb-1.5">Non-Functional Requirements:</h4>
              <ul className="list-disc list-inside space-y-1 text-neutral-300">
                {question.systemRequirements.nonFunctional.map((req, i) => (
                  <li key={i}>{req}</li>
                ))}
              </ul>
            </div>
            {question.systemRequirements.scaleEstimations && (
              <div>
                <h4 className="font-semibold text-indigo-400 text-xs mb-1.5">Scale Estimations:</h4>
                <ul className="list-disc list-inside space-y-1 text-neutral-400 font-mono text-[11px]">
                  {question.systemRequirements.scaleEstimations.map((scale, i) => (
                    <li key={i}>{scale}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Constraints */}
        {question.constraints && question.constraints.length > 0 && (
          <div className="space-y-1.5">
            <h3 className="font-semibold text-white">Constraints</h3>
            <ul className="list-disc list-inside space-y-0.5 text-neutral-400 font-mono text-[11px]">
              {question.constraints.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </div>
        )}

        {/* INTERVIEWER ONLY ZONE */}
        {userRole === 'interviewer' && (
          <div className="mt-6 pt-4 border-t-2 border-emerald-800/60 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Interviewer Solution & Guidance Guide
              </span>
              <span className="text-[10px] bg-emerald-950 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-700 font-mono">
                Hidden from Candidate
              </span>
            </div>

            {/* Approach Summary */}
            <div className="p-3 rounded-lg bg-emerald-950/30 border border-emerald-800/50 space-y-1">
              <h4 className="font-bold text-emerald-300 text-xs">Ideal Architecture / Approach</h4>
              <p className="text-neutral-300 text-[11px] leading-relaxed">
                {question.interviewerGuide.approachSummary}
              </p>
            </div>

            {/* Clarifying Questions Q&A */}
            <div className="space-y-2">
              <h4 className="font-semibold text-neutral-200 flex items-center gap-1">
                <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
                <span>When Candidate Asks Clarifying Questions:</span>
              </h4>
              <div className="space-y-1.5">
                {question.interviewerGuide.clarifyingQuestions.map((item, i) => (
                  <div key={i} className="p-2 rounded bg-neutral-950 border border-neutral-800 text-[11px]">
                    <div className="text-amber-300 font-medium">Q: "{item.q}"</div>
                    <div className="text-neutral-300 pl-2 border-l border-neutral-700 mt-0.5">
                      <strong>Answer:</strong> {item.a}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Progressive Hints */}
            <div className="space-y-2">
              <h4 className="font-semibold text-neutral-200 flex items-center gap-1">
                <Lightbulb className="w-3.5 h-3.5 text-yellow-400" />
                <span>Progressive Hints (Give if stuck)</span>
              </h4>
              <div className="space-y-1.5">
                {question.interviewerGuide.progressiveHints.map((hint, i) => {
                  const isRevealed = revealedHints.includes(i);
                  return (
                    <div
                      key={i}
                      className="p-2 rounded bg-neutral-950 border border-neutral-800 text-[11px] transition"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-neutral-400">Hint {i + 1}</span>
                        <button
                          onClick={() => toggleHint(i)}
                          className="text-[10px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                        >
                          {isRevealed ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                          <span>{isRevealed ? 'Hide' : 'Reveal'}</span>
                        </button>
                      </div>
                      {isRevealed ? (
                        <p className="mt-1 text-neutral-200 pl-2 border-l-2 border-indigo-500">
                          {hint}
                        </p>
                      ) : (
                        <p className="mt-1 text-neutral-600 italic">Click reveal to view prompt advice...</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Complexity Targets */}
            <div className="p-2.5 rounded bg-neutral-950 border border-neutral-800 text-[11px] font-mono space-y-1">
              <div className="text-neutral-400 font-semibold font-sans">Optimal Complexity Target:</div>
              <div className="text-indigo-300">Time: {question.interviewerGuide.optimalComplexity.time}</div>
              <div className="text-emerald-300">Space: {question.interviewerGuide.optimalComplexity.space}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
