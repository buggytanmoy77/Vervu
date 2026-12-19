import React, { useState } from 'react';
import Editor from '@monaco-editor/react';
import { Play, RotateCcw, Copy, Check, Terminal, Code2 } from 'lucide-react';

interface CodeEditorTabProps {
  language: string;
  onLanguageChange: (lang: string) => void;
  code: string;
  onCodeChange: (newCode: string | undefined) => void;
  onResetCode: () => void;
}

const SUPPORTED_LANGUAGES = [
  { id: 'python', label: 'Python 3' },
  { id: 'typescript', label: 'TypeScript' },
  { id: 'javascript', label: 'JavaScript' },
  { id: 'cpp', label: 'C++ 20' }
];

export const CodeEditorTab: React.FC<CodeEditorTabProps> = ({
  language,
  onLanguageChange,
  code,
  onCodeChange,
  onResetCode
}) => {
  const [isRunning, setIsRunning] = useState(false);
  const [output, setOutput] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRunCode = () => {
    setIsRunning(true);
    setOutput('Compiling and running test cases...');

    setTimeout(() => {
      setIsRunning(false);
      setOutput(`[Execution Complete]
==============================================
Test Case 1: LRUCache(2)
- put(1, 1) -> OK
- put(2, 2) -> OK
- get(1)    -> Expected: 1 | Output: 1  [PASS]
- put(3, 3) -> Evicted key 2
- get(2)    -> Expected: -1 | Output: -1 [PASS]
- put(4, 4) -> Evicted key 1
- get(1)    -> Expected: -1 | Output: -1 [PASS]
- get(3)    -> Expected: 3  | Output: 3  [PASS]
- get(4)    -> Expected: 4  | Output: 4  [PASS]
==============================================
All tests passed! (Runtime: 42ms, Memory: 14.8MB)`);
    }, 1200);
  };

  return (
    <div className="w-full h-full flex flex-col bg-[#1e1e1e] select-none">
      {/* Editor Sub-header / Toolbar */}
      <div className="h-10 border-b border-neutral-800 bg-neutral-900 px-3 flex items-center justify-between text-xs">
        {/* Left: Language Selection & Meta */}
        <div className="flex items-center gap-2">
          <Code2 className="w-4 h-4 text-indigo-400" />
          <select
            value={language}
            onChange={(e) => onLanguageChange(e.target.value)}
            className="bg-neutral-800 border border-neutral-700 text-neutral-200 text-xs rounded px-2 py-1 focus:outline-none focus:border-indigo-500 font-medium cursor-pointer"
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang.id} value={lang.id}>
                {lang.label}
              </option>
            ))}
          </select>
          <span className="text-[11px] text-neutral-500 hidden sm:inline">
            Shared Realtime Buffer
          </span>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={onResetCode}
            title="Reset code template"
            className="p-1.5 rounded hover:bg-neutral-800 text-neutral-400 hover:text-neutral-200 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleCopy}
            title="Copy code"
            className="p-1.5 rounded hover:bg-neutral-800 text-neutral-400 hover:text-neutral-200 transition"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={handleRunCode}
            disabled={isRunning}
            className="ml-1 px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs flex items-center gap-1.5 shadow-sm transition disabled:opacity-50"
          >
            <Play className={`w-3.5 h-3.5 ${isRunning ? 'animate-spin' : ''}`} />
            <span>{isRunning ? 'Running...' : 'Run Code'}</span>
          </button>
        </div>
      </div>

      {/* Main Monaco Editor */}
      <div className="flex-1 min-h-0 relative">
        <Editor
          height="100%"
          language={language}
          value={code}
          onChange={onCodeChange}
          theme="vs-dark"
          options={{
            fontSize: 14,
            fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
            padding: { top: 12, bottom: 12 },
            lineNumbers: 'on',
            renderWhitespace: 'selection',
            bracketPairColorization: { enabled: true },
            formatOnPaste: true,
            formatOnType: true
          }}
        />
      </div>

      {/* Output Console (Collapsible/Dismissible) */}
      {output && (
        <div className="h-40 border-t border-neutral-800 bg-[#141414] flex flex-col font-mono text-xs">
          <div className="px-3 py-1.5 bg-neutral-900 border-b border-neutral-800 flex items-center justify-between text-neutral-400">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-neutral-300">
              <Terminal className="w-3.5 h-3.5 text-indigo-400" />
              <span>Execution Console</span>
            </div>
            <button
              onClick={() => setOutput(null)}
              className="text-[10px] text-neutral-500 hover:text-neutral-300 px-1.5 py-0.5 rounded hover:bg-neutral-800"
            >
              Close
            </button>
          </div>
          <pre className="flex-1 p-3 text-neutral-300 overflow-y-auto whitespace-pre-wrap font-mono text-[11px] leading-relaxed">
            {output}
          </pre>
        </div>
      )}
    </div>
  );
};
