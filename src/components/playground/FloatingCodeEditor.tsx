import React, { useState, useRef, useEffect, useCallback } from 'react';
import Editor from '@monaco-editor/react';
import {
  GripHorizontal,
  Code2,
  Play,
  RotateCcw,
  Copy,
  Check,
  Terminal,
  Minus,
  Maximize2,
  X,
  Minimize2,
  Users,
  Loader2
} from 'lucide-react';
import { useDraggable } from '../../hooks/useDraggable';
import { RemoteCodeCursor } from '../../types/meeting';
import { runCodeWithPiston, formatTerminalOutput, SUPPORTED_LANGUAGES_INFO } from '../../services/codeExecution';

interface FloatingCodeEditorProps {
  isOpen: boolean;
  onClose: () => void;
  code: string;
  onCodeChange: (newCode: string | undefined) => void;
  language: string;
  onLanguageChange: (lang: string) => void;
  onResetCode: () => void;
  remoteCursor?: RemoteCodeCursor | null;
  onCursorChange?: (lineNumber: number, column: number) => void;
  currentUserId?: string;
  sharedOutput?: string | null;
  onBroadcastOutput?: (output: string) => void;
}

const SUPPORTED_LANGUAGES = [
  { id: 'cpp', label: 'C++ 20 (GCC)' },
  { id: 'python', label: 'Python 3' },
  { id: 'javascript', label: 'JavaScript (Node)' },
  { id: 'typescript', label: 'TypeScript' },
  { id: 'java', label: 'Java 15' },
  { id: 'go', label: 'Go 1.16' }
];

export const FloatingCodeEditor: React.FC<FloatingCodeEditorProps> = ({
  isOpen,
  onClose,
  code,
  onCodeChange,
  language,
  onLanguageChange,
  onResetCode,
  remoteCursor,
  onCursorChange,
  currentUserId,
  sharedOutput,
  onBroadcastOutput
}) => {
  const [isMinimized, setIsMinimized] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isConsoleOpen, setIsConsoleOpen] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [consoleOutput, setConsoleOutput] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Filter out own cursor so user never sees their own indicator!
  const isSelf = Boolean(
    remoteCursor?.userId && currentUserId && remoteCursor.userId === currentUserId
  );
  const activeRemoteCursor = isSelf ? null : remoteCursor;

  // Monaco editor ref & cursor decorations
  const editorRef = useRef<any>(null);
  const decorationsRef = useRef<string[]>([]);
  const [cursorPixelPos, setCursorPixelPos] = useState<{ top: number; left: number; height: number } | null>(null);

  const updateCursorPixelPos = useCallback(() => {
    if (!editorRef.current || !activeRemoteCursor) {
      setCursorPixelPos(null);
      return;
    }
    try {
      const model = editorRef.current.getModel();
      if (model) {
        const lineCount = model.getLineCount();
        const validLine = Math.min(Math.max(1, activeRemoteCursor.lineNumber), lineCount);
        const maxCol = model.getLineMaxColumn(validLine);
        const validCol = Math.min(Math.max(1, activeRemoteCursor.column), maxCol);
        const pos = editorRef.current.getScrolledVisiblePosition({
          lineNumber: validLine,
          column: validCol
        });
        setCursorPixelPos(pos);
      } else {
        const pos = editorRef.current.getScrolledVisiblePosition({
          lineNumber: activeRemoteCursor.lineNumber,
          column: activeRemoteCursor.column
        });
        setCursorPixelPos(pos);
      }
    } catch {
      setCursorPixelPos(null);
    }
  }, [activeRemoteCursor]);

  useEffect(() => {
    updateCursorPixelPos();
  }, [activeRemoteCursor, code, updateCursorPixelPos]);

  // Default width/height
  const defaultWidth = isExpanded ? Math.min(800, window.innerWidth - 40) : 580;
  const defaultHeight = isExpanded ? Math.min(600, window.innerHeight - 80) : 420;

  // Position
  const { position, handleProps, isDragging } = useDraggable({
    initialX: 30,
    initialY: 80,
    width: isMinimized ? 240 : defaultWidth,
    height: isMinimized ? 44 : defaultHeight
  });

  // Synchronize remote execution output
  useEffect(() => {
    if (sharedOutput) {
      setConsoleOutput(sharedOutput);
      setIsConsoleOpen(true);
    }
  }, [sharedOutput]);

  const handleCopy = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code).catch(() => {
        const ta = document.createElement('textarea');
        ta.value = code;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      });
    } else {
      const ta = document.createElement('textarea');
      ta.value = code;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRunCode = async () => {
    if (isRunning) return;
    if (!code.trim()) {
      setIsConsoleOpen(true);
      setConsoleOutput('(Buffer is empty. Write some code and click Run!)');
      return;
    }

    setIsRunning(true);
    setIsConsoleOpen(true);
    const startMsg = `[Compiling & running ${language}...]`;
    setConsoleOutput(startMsg);
    onBroadcastOutput?.(startMsg);

    try {
      const result = await runCodeWithPiston(language, code);
      const formatted = formatTerminalOutput(result);
      setConsoleOutput(formatted);
      onBroadcastOutput?.(formatted);
    } catch (err: any) {
      const errMsg = `[Execution Failure]: ${err?.message || 'Failed to execute code'}`;
      setConsoleOutput(errMsg);
      onBroadcastOutput?.(errMsg);
    } finally {
      setIsRunning(false);
    }
  };

  const handleEditorDidMount = (editor: any, monaco: any) => {
    editorRef.current = editor;

    editor.onDidChangeCursorPosition((e: any) => {
      onCursorChange?.(e.position.lineNumber, e.position.column);
    });

    editor.onDidScrollChange(() => {
      updateCursorPixelPos();
    });

    editor.onDidLayoutChange(() => {
      updateCursorPixelPos();
    });

    editor.onDidChangeModelContent(() => {
      setTimeout(updateCursorPixelPos, 0);
    });

    // Run code shortcut: Ctrl+Enter or Cmd+Enter
    if (monaco && monaco.KeyMod && monaco.KeyCode) {
      editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
        handleRunCode();
      });
    }
  };

  // Render remote cursor in Monaco
  useEffect(() => {
    if (editorRef.current) {
      if (activeRemoteCursor) {
        try {
          const model = editorRef.current.getModel();
          const lineCount = model ? model.getLineCount() : activeRemoteCursor.lineNumber;
          const validLine = Math.min(Math.max(1, activeRemoteCursor.lineNumber), lineCount);
          const maxCol = model ? model.getLineMaxColumn(validLine) : activeRemoteCursor.column + 1;
          const validCol = Math.min(Math.max(1, activeRemoteCursor.column), maxCol);

          const decorations = [
            {
              range: {
                startLineNumber: validLine,
                startColumn: validCol,
                endLineNumber: validLine,
                endColumn: Math.min(validCol + 1, maxCol)
              },
              options: {
                className: 'bg-indigo-500/20 rounded',
                isWholeLine: false,
                hoverMessage: { value: `${activeRemoteCursor.userName} is working here` }
              }
            }
          ];
          decorationsRef.current = editorRef.current.deltaDecorations(decorationsRef.current, decorations);
        } catch {
          // Ignore transient decoration errors
        }
      } else {
        decorationsRef.current = editorRef.current.deltaDecorations(decorationsRef.current, []);
      }
    }
  }, [activeRemoteCursor]);

  if (!isOpen) return null;

  // Minimized state
  if (isMinimized) {
    return (
      <div
        style={{ left: `${position.x}px`, top: `${position.y}px` }}
        className="fixed z-40 select-none shadow-2xl rounded-2xl bg-neutral-900/95 border border-neutral-700/80 backdrop-blur-md flex items-center gap-2 p-2"
      >
        <div
          {...handleProps}
          className="flex items-center gap-1.5 px-2 py-1 cursor-grab active:cursor-grabbing text-neutral-300 hover:text-white"
        >
          <GripHorizontal className="w-3.5 h-3.5 text-neutral-500" />
          <Code2 className="w-4 h-4 text-indigo-400" />
          <span className="text-xs font-semibold">Code Editor ({language})</span>
        </div>

        <div className="h-4 w-[1px] bg-neutral-700" />

        <div className="flex items-center gap-1">
          <button
            onClick={handleRunCode}
            disabled={isRunning}
            title="Run code"
            className="p-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setIsMinimized(false)}
            title="Restore code editor"
            className="p-1.5 rounded-lg hover:bg-neutral-800 text-neutral-300 hover:text-white cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onClose}
            title="Close code editor"
            className="p-1.5 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-rose-400 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  // Full Draggable Code Editor Window
  return (
    <div
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        width: `${defaultWidth}px`,
        height: `${defaultHeight}px`
      }}
      className={`fixed z-40 select-none shadow-2xl rounded-2xl bg-[#1e1e24] border ${
        isDragging ? 'border-indigo-500 shadow-indigo-500/20' : 'border-neutral-700/80'
      } backdrop-blur-md overflow-hidden flex flex-col transition-shadow duration-150`}
    >
      {/* Draggable Header */}
      <div
        {...handleProps}
        className="h-11 px-3 bg-neutral-900 border-b border-neutral-800 flex items-center justify-between cursor-grab active:cursor-grabbing text-neutral-300 hover:text-white select-none"
      >
        {/* Left: Drag Handle + Title + Language */}
        <div className="flex items-center gap-2">
          <GripHorizontal className="w-4 h-4 text-neutral-500" />
          <div className="flex items-center gap-1.5">
            <Code2 className="w-4 h-4 text-indigo-400" />
            <span className="text-xs font-bold text-white">Collaborative Code Editor</span>
          </div>

          {/* Language Selector */}
          <select
            value={language}
            onChange={(e) => onLanguageChange(e.target.value)}
            className="ml-1 bg-neutral-800 border border-neutral-700 text-neutral-200 text-xs rounded-lg px-2 py-1 focus:outline-none focus:border-indigo-500 font-medium cursor-pointer"
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang.id} value={lang.id}>
                {lang.label}
              </option>
            ))}
          </select>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1.5">
          {/* Run Button */}
          <button
            onClick={handleRunCode}
            disabled={isRunning}
            title="Run code (Ctrl + Enter)"
            className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm transition disabled:opacity-50 cursor-pointer"
          >
            {isRunning ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current" />
            )}
            <span>{isRunning ? 'Running...' : 'Run'}</span>
          </button>

          {/* Clear Code */}
          <button
            onClick={onResetCode}
            title="Clear buffer"
            className="p-1.5 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-white transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          {/* Copy */}
          <button
            onClick={handleCopy}
            title="Copy code"
            className="p-1.5 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-white transition cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>

          {/* Toggle Console */}
          <button
            onClick={() => setIsConsoleOpen(!isConsoleOpen)}
            title="Toggle execution console"
            className={`p-1.5 rounded-lg transition cursor-pointer ${
              isConsoleOpen ? 'bg-indigo-600/30 text-indigo-300' : 'hover:bg-neutral-800 text-neutral-400'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
          </button>

          <div className="h-4 w-[1px] bg-neutral-800 mx-0.5" />

          {/* Resize Toggle */}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            title={isExpanded ? 'Restore standard size' : 'Expand size'}
            className="p-1.5 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-white transition cursor-pointer"
          >
            {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>

          {/* Minimize */}
          <button
            onClick={() => setIsMinimized(true)}
            title="Minimize to pill"
            className="p-1.5 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-white transition cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>

          {/* Close */}
          <button
            onClick={onClose}
            title="Close code editor"
            className="p-1.5 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-rose-400 transition cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Monaco Editor Container */}
      <div className="flex-1 min-h-0 relative bg-[#1e1e1e] overflow-hidden">
        {/* Remote Live Cursor & Name Badge Overlay (Google Docs / Figma / VS Code Live Share style) */}
        {cursorPixelPos && activeRemoteCursor && (
          <div
            className="pointer-events-none absolute z-20 select-none"
            style={{
              left: `${Math.max(4, cursorPixelPos.left)}px`,
              top: `${cursorPixelPos.top}px`,
              width: '2px',
              height: `${cursorPixelPos.height || 19}px`
            }}
          >
            {/* Glowing Vertical Cursor Line - anchored at exact (0, 0) */}
            <div
              style={{
                height: `${cursorPixelPos.height || 19}px`,
                backgroundColor: activeRemoteCursor.color,
                boxShadow: `0 0 8px ${activeRemoteCursor.color}`
              }}
              className="w-[2px] rounded-full animate-pulse"
            />

            {/* User Name Pill Badge - absolute so it never shifts or displaces the cursor line */}
            <div
              style={{
                backgroundColor: activeRemoteCursor.color,
                boxShadow: `0 2px 10px ${activeRemoteCursor.color}88`,
              }}
              className={`absolute left-0 px-2 py-0.5 rounded-md text-[10px] font-bold text-white flex items-center gap-1 shadow-md whitespace-nowrap font-sans transition-all duration-75 ${
                cursorPixelPos.top < 24
                  ? 'top-full mt-1' // near top: badge sits beneath cursor line
                  : 'bottom-full mb-1' // standard: badge sits right above cursor line
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
              <span>{activeRemoteCursor.userName}</span>
            </div>
          </div>
        )}

        <Editor
          height="100%"
          language={language === 'cpp' ? 'cpp' : language}
          value={code}
          onChange={(val) => onCodeChange(val)}
          onMount={handleEditorDidMount}
          theme="vs-dark"
          options={{
            fontSize: 13,
            lineNumbers: 'on',
            minimap: { enabled: isExpanded },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
            padding: { top: 12, bottom: 12 },
            fontFamily: "Fira Code, Menlo, Monaco, Consolas, 'Courier New', monospace",
            suggestOnTriggerCharacters: true
          }}
        />
      </div>

      {/* Collaboration Status Bar */}
      {activeRemoteCursor && (
        <div className="h-6 px-3 bg-neutral-900 border-t border-neutral-800 flex items-center justify-between text-[11px] text-neutral-400 select-none">
          <div className="flex items-center gap-2">
            <span
              style={{ backgroundColor: activeRemoteCursor.color }}
              className="w-2 h-2 rounded-full animate-pulse"
            />
            <span className="font-semibold text-neutral-200">{activeRemoteCursor.userName}</span>
            <span className="text-neutral-500">•</span>
            <span className="font-mono text-neutral-300">Line {activeRemoteCursor.lineNumber}, Column {activeRemoteCursor.column}</span>
          </div>
          <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Live Cursor
          </span>
        </div>
      )}

      {/* Terminal / Output Console (Collapsible) */}
      {isConsoleOpen && (
        <div className="h-40 border-t border-neutral-800 bg-[#0d0d11] flex flex-col font-mono text-xs shadow-inner">
          <div className="px-3 py-1.5 bg-neutral-900/90 border-b border-neutral-800/80 flex items-center justify-between text-neutral-400 text-[11px] select-none">
            <div className="flex items-center gap-2">
              <Terminal className="w-3.5 h-3.5 text-emerald-400" />
              <span className="font-semibold text-neutral-200">Terminal Output</span>
              <span className="text-neutral-600">•</span>
              <span className="text-[10px] text-neutral-400 font-mono">Cloud Sandbox</span>
            </div>
            <div className="flex items-center gap-2">
              {isRunning && (
                <span className="flex items-center gap-1 text-[10px] text-amber-400 animate-pulse">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  <span>Executing...</span>
                </span>
              )}
              <button
                onClick={() => setConsoleOutput(null)}
                className="text-[10px] text-neutral-400 hover:text-neutral-200 cursor-pointer px-1.5 py-0.5 rounded hover:bg-neutral-800 transition"
              >
                Clear
              </button>
            </div>
          </div>
          <div
            className={`flex-1 p-3 overflow-y-auto leading-relaxed select-text font-mono text-xs whitespace-pre-wrap ${
              consoleOutput?.includes('[Compilation Failed]') || consoleOutput?.includes('[Runtime Error]')
                ? 'text-rose-300'
                : 'text-neutral-200'
            }`}
          >
            {consoleOutput || 'Click "Run" (or Ctrl + Enter) to compile and execute your code.'}
          </div>
        </div>
      )}
    </div>
  );
};
