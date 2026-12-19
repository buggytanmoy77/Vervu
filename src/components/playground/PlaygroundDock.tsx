import React, { useState } from 'react';
import {
  Code2,
  Video,
  UploadCloud,
  FileText,
  Maximize2,
  Sparkles,
  Clock,
  Copy,
  Check,
  ChevronLeft,
  MessageSquare
} from 'lucide-react';
import { ParticipantRole } from '../../types/session';

interface PlaygroundDockProps {
  roomId: string;
  userRole: ParticipantRole;
  timeLeftSeconds: number;
  isCodeEditorOpen: boolean;
  onToggleCodeEditor: () => void;
  isVideoWidgetOpen: boolean;
  onToggleVideoWidget: () => void;
  onOpenUploads: () => void;
  onBackToFullMeet: () => void;
  copyRoomLink: () => void;
  sharedFilesCount: number;
  isChatOpen?: boolean;
  onToggleChat?: () => void;
  chatMessagesCount?: number;
}

export const PlaygroundDock: React.FC<PlaygroundDockProps> = ({
  roomId,
  userRole,
  timeLeftSeconds,
  isCodeEditorOpen,
  onToggleCodeEditor,
  isVideoWidgetOpen,
  onToggleVideoWidget,
  onOpenUploads,
  onBackToFullMeet,
  copyRoomLink,
  sharedFilesCount,
  isChatOpen = false,
  onToggleChat,
  chatMessagesCount = 0
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    copyRoomLink();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="absolute top-4 inset-x-4 pointer-events-none z-30 flex items-center justify-between select-none">
      {/* Left: Brand + Room ID + Back Button */}
      <div className="flex items-center gap-2 pointer-events-auto bg-[#1e1e24]/90 backdrop-blur-md border border-neutral-700/60 px-3 py-1.5 rounded-2xl shadow-2xl">
        <button
          onClick={onBackToFullMeet}
          title="Return to full video call"
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-xs font-semibold text-neutral-200 transition"
        >
          <ChevronLeft className="w-4 h-4" />
          <span className="hidden sm:inline">Meet View</span>
        </button>

        <div className="h-4 w-[1px] bg-neutral-700/80 mx-0.5" />

        <div className="flex items-center gap-1.5 text-xs">
          <span className="font-bold text-white tracking-wide">VERVU</span>
          <span className="text-[10px] text-neutral-400 font-mono hidden md:inline">CANVAS</span>
        </div>

        <button
          onClick={handleCopy}
          title="Copy room link"
          className="flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-neutral-800/80 hover:bg-neutral-700 font-mono text-[11px] text-indigo-300 transition"
        >
          <span>{roomId}</span>
          {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-neutral-400" />}
        </button>

        <div className="flex items-center gap-1 text-[11px] font-mono text-neutral-300 pl-1">
          <Clock className="w-3 h-3 text-neutral-400" />
          <span>{formatTime(timeLeftSeconds)}</span>
        </div>
      </div>

      {/* Right: Floating Modals Dock (Code Editor, Video PiP, Files, Question, Full Meet) */}
      <div className="flex items-center gap-2 pointer-events-auto bg-[#1e1e24]/90 backdrop-blur-md border border-neutral-700/60 p-1.5 rounded-2xl shadow-2xl">
        {/* Access Code Editor Button */}
        <button
          onClick={onToggleCodeEditor}
          title={isCodeEditorOpen ? 'Hide Code Editor' : 'Access Code Editor'}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
            isCodeEditorOpen
              ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-600/30'
              : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-200 hover:text-white'
          }`}
        >
          <Code2 className="w-4 h-4 text-indigo-400" />
          <span>Access Code Editor</span>
          {isCodeEditorOpen && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />}
        </button>

        {/* Video Call Widget Toggle */}
        <button
          onClick={onToggleVideoWidget}
          title={isVideoWidgetOpen ? 'Hide Video Widget' : 'Show Video Widget'}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
            isVideoWidgetOpen
              ? 'bg-neutral-800 text-white border border-neutral-600'
              : 'bg-neutral-800/80 hover:bg-neutral-700 text-neutral-300'
          }`}
        >
          <Video className="w-4 h-4 text-emerald-400" />
          <span className="hidden sm:inline">Video Call</span>
          {isVideoWidgetOpen && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />}
        </button>

        {/* Uploads / Files */}
        <button
          onClick={onOpenUploads}
          title="Shared Files"
          className="p-2 rounded-xl hover:bg-neutral-700 text-neutral-300 hover:text-white transition relative cursor-pointer"
        >
          <UploadCloud className="w-4 h-4" />
          {sharedFilesCount > 0 && (
            <span className="absolute top-1 right-1 w-3.5 h-3.5 rounded-full bg-indigo-600 text-white text-[9px] font-bold flex items-center justify-center">
              {sharedFilesCount}
            </span>
          )}
        </button>

        {/* In-Call Chat */}
        {onToggleChat && (
          <button
            onClick={onToggleChat}
            title={isChatOpen ? 'Close in-call chat' : 'Open in-call chat'}
            className={`p-2 rounded-xl transition relative cursor-pointer ${
              isChatOpen
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'hover:bg-neutral-700 text-neutral-300 hover:text-white'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            {chatMessagesCount > 1 && !isChatOpen && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-emerald-400" />
            )}
          </button>
        )}

        <div className="h-4 w-[1px] bg-neutral-700/80 mx-0.5" />

        {/* Maximize to Google Meet */}
        <button
          onClick={onBackToFullMeet}
          title="Expand back to Google Meet Full Call"
          className="p-2 rounded-xl hover:bg-neutral-700 text-neutral-300 hover:text-white transition"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
