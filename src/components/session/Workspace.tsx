import React, { useState } from 'react';
import { CodeEditorTab } from './CodeEditorTab';
import { SystemDesignCanvas } from '../SystemDesignCanvas';
import { InterviewQuestion, ParticipantRole } from '../../types/session';
import {
  Code2,
  PenTool,
  FileText,
  Columns,
  Maximize2
} from 'lucide-react';

interface WorkspaceProps {
  question: InterviewQuestion;
  userRole: ParticipantRole;
  code: string;
  onCodeChange: (val: string | undefined) => void;
  language: string;
  onLanguageChange: (lang: string) => void;
  onResetCode: () => void;
}

export const Workspace: React.FC<WorkspaceProps> = ({
  question,
  userRole,
  code,
  onCodeChange,
  language,
  onLanguageChange,
  onResetCode
}) => {
  const [activeTab, setActiveTab] = useState<'editor' | 'canvas' | 'problem'>('editor');
  const [isSplitView, setIsSplitView] = useState<boolean>(false);

  return (
    <div className="flex-1 h-full flex flex-col bg-neutral-950 overflow-hidden select-none">
      {/* Workspace Tabs Header */}
      <div className="h-10 border-b border-neutral-800 bg-neutral-900/90 flex items-center justify-between px-3 text-xs select-none">
        {/* Left: Tab selection */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => setActiveTab('editor')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition ${
              activeTab === 'editor'
                ? 'bg-neutral-800 text-white shadow-sm'
                : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/50'
            }`}
          >
            <Code2 className="w-3.5 h-3.5 text-indigo-400" />
            <span>Code Editor</span>
          </button>

          <button
            onClick={() => setActiveTab('canvas')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition ${
              activeTab === 'canvas'
                ? 'bg-neutral-800 text-white shadow-sm'
                : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/50'
            }`}
          >
            <PenTool className="w-3.5 h-3.5 text-amber-400" />
            <span>Architecture Canvas</span>
            <span className="text-[10px] bg-amber-950 border border-amber-800/60 text-amber-300 px-1 rounded">
              Rough.js
            </span>
          </button>

          <button
            onClick={() => setActiveTab('problem')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition ${
              activeTab === 'problem'
                ? 'bg-neutral-800 text-white shadow-sm'
                : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/50'
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-emerald-400" />
            <span>Problem Description</span>
          </button>
        </div>

        {/* Right: Layout Modes (Single vs Split View) */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsSplitView(!isSplitView)}
            title={isSplitView ? 'Switch to Full Tab View' : 'Split View: Code + Canvas Side-by-Side'}
            className={`flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium border transition ${
              isSplitView
                ? 'bg-indigo-600 border-indigo-500 text-white'
                : 'bg-neutral-800 border-neutral-700/60 text-neutral-300 hover:bg-neutral-700'
            }`}
          >
            <Columns className="w-3.5 h-3.5" />
            <span>{isSplitView ? 'Split: ON' : 'Split View'}</span>
          </button>
        </div>
      </div>

      {/* Workspace Body */}
      <div className="flex-1 min-h-0 relative flex overflow-hidden">
        {isSplitView ? (
          /* Split View: Left is Code Editor, Right is Canvas */
          <div className="w-full h-full flex">
            <div className="w-1/2 h-full border-r border-neutral-800 flex flex-col">
              <CodeEditorTab
                language={language}
                onLanguageChange={onLanguageChange}
                code={code}
                onCodeChange={onCodeChange}
                onResetCode={onResetCode}
              />
            </div>
            <div className="w-1/2 h-full relative">
              <SystemDesignCanvas />
            </div>
          </div>
        ) : (
          /* Single Tab View */
          <>
            {activeTab === 'editor' && (
              <CodeEditorTab
                language={language}
                onLanguageChange={onLanguageChange}
                code={code}
                onCodeChange={onCodeChange}
                onResetCode={onResetCode}
              />
            )}

            {activeTab === 'canvas' && (
              <div className="w-full h-full relative">
                <SystemDesignCanvas />
              </div>
            )}

            {activeTab === 'problem' && (
              <div className="w-full h-full p-6 overflow-y-auto text-neutral-200 space-y-4 max-w-4xl mx-auto">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded text-xs font-semibold ${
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

                <h1 className="text-xl font-bold text-white">{question.title}</h1>
                <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 text-sm whitespace-pre-wrap leading-relaxed">
                  {question.description}
                </div>

                {question.examples && question.examples.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-white">Examples</h3>
                    {question.examples.map((ex, i) => (
                      <div key={i} className="p-3 rounded-lg bg-neutral-900 border border-neutral-800 space-y-1.5 font-mono text-xs">
                        <div>
                          <span className="text-neutral-400">Input: </span>
                          <span className="text-indigo-300">{ex.input}</span>
                        </div>
                        <div>
                          <span className="text-neutral-400">Output: </span>
                          <span className="text-emerald-300">{ex.output}</span>
                        </div>
                        {ex.explanation && (
                          <div className="text-neutral-400 text-[11px] pt-1 font-sans border-t border-neutral-800">
                            {ex.explanation}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {question.constraints && (
                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold text-white">Constraints</h3>
                    <ul className="list-disc list-inside space-y-1 text-xs text-neutral-400 font-mono">
                      {question.constraints.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
