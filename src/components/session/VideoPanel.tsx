import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  Monitor,
  Settings,
  MessageSquare,
  ClipboardList,
  Send,
  Star,
  Sparkles,
  Wifi,
  ChevronDown
} from 'lucide-react';
import { Participant, ParticipantRole, ChatMessage } from '../../types/session';

interface VideoPanelProps {
  userRole: ParticipantRole;
  userName: string;
  partner: Participant;
  chatMessages: ChatMessage[];
  onSendMessage: (text: string) => void;
  interviewerNotes: string;
  onChangeInterviewerNotes: (notes: string) => void;
  rubricScores: {
    problemSolving: number;
    communication: number;
    technicalQuality: number;
    speedAndVerification: number;
  };
  onChangeRubricScore: (key: string, value: number) => void;
}

export const VideoPanel: React.FC<VideoPanelProps> = ({
  userRole,
  userName,
  partner,
  chatMessages,
  onSendMessage,
  interviewerNotes,
  onChangeInterviewerNotes,
  rubricScores,
  onChangeRubricScore
}) => {
  // Device Controls
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);

  // Tab between Chat and Interviewer Notes
  const [activeTab, setActiveTab] = useState<'chat' | 'notes'>('chat');
  const [inputText, setInputText] = useState('');
  const chatScrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat on new message
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatMessages, activeTab]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onSendMessage(inputText.trim());
    setInputText('');
  };

  return (
    <div className="w-80 md:w-96 h-full flex flex-col border-r border-neutral-800 bg-neutral-900/60 select-none">
      {/* Top Half: Video Streams */}
      <div className="p-3 flex-shrink-0 flex flex-col gap-2 bg-neutral-950/40 border-b border-neutral-800">
        {/* Partner Video Tile */}
        <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-neutral-950 border border-neutral-800 shadow-inner group">
          {/* Simulated Video Feed / Graphic */}
          <div className="absolute inset-0 bg-gradient-to-b from-neutral-900/40 via-neutral-900 to-neutral-950 flex flex-col items-center justify-center p-4">
            <div className="relative">
              <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-indigo-700 via-purple-600 to-pink-500 flex items-center justify-center text-white text-xl font-bold shadow-xl">
                {partner.name.charAt(0)}
              </div>
              <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-neutral-950" />
            </div>
            <span className="mt-2 text-xs font-medium text-neutral-300">{partner.name}</span>
            <span className="text-[10px] text-neutral-500 flex items-center gap-1 font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Connected (720p • {partner.pingMs}ms)
            </span>
          </div>

          {/* Top Pill: Name & Role */}
          <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md text-[11px] font-medium text-neutral-200 border border-neutral-700/50 flex items-center gap-1.5">
            <span>{partner.name}</span>
            <span className="text-neutral-400">·</span>
            <span className={`text-[10px] font-semibold ${partner.role === 'interviewer' ? 'text-emerald-400' : 'text-indigo-400'}`}>
              {partner.role === 'interviewer' ? 'Interviewer' : 'Candidate'}
            </span>
          </div>

          {/* Bottom Right: Self Video Mini Floating Preview */}
          <div className="absolute bottom-2 right-2 w-28 aspect-video rounded-lg overflow-hidden bg-neutral-900/90 border border-neutral-700/70 shadow-lg flex items-center justify-center">
            {isVideoOff ? (
              <div className="text-[10px] text-neutral-400 flex flex-col items-center">
                <VideoOff className="w-3.5 h-3.5 text-neutral-500 mb-0.5" />
                <span>Cam Off</span>
              </div>
            ) : (
              <div className="w-full h-full bg-gradient-to-tr from-neutral-800 to-neutral-900 flex items-center justify-center">
                <div className="w-7 h-7 rounded-full bg-indigo-600 text-[11px] font-bold text-white flex items-center justify-center">
                  You
                </div>
              </div>
            )}
            <div className="absolute bottom-1 left-1.5 text-[9px] bg-black/60 px-1 rounded text-neutral-300">
              You
            </div>
          </div>
        </div>

        {/* User Media Controls Bar */}
        <div className="flex items-center justify-between px-2 py-1.5 bg-neutral-900/80 rounded-lg border border-neutral-800">
          <div className="flex items-center gap-1.5">
            {/* Mic Toggle */}
            <button
              onClick={() => setIsMicMuted(!isMicMuted)}
              className={`p-2 rounded-md transition ${
                isMicMuted
                  ? 'bg-rose-950/80 text-rose-400 hover:bg-rose-900'
                  : 'bg-neutral-800 text-neutral-200 hover:bg-neutral-700'
              }`}
              title={isMicMuted ? 'Unmute Microphone' : 'Mute Microphone'}
            >
              {isMicMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            {/* Video Toggle */}
            <button
              onClick={() => setIsVideoOff(!isVideoOff)}
              className={`p-2 rounded-md transition ${
                isVideoOff
                  ? 'bg-rose-950/80 text-rose-400 hover:bg-rose-900'
                  : 'bg-neutral-800 text-neutral-200 hover:bg-neutral-700'
              }`}
              title={isVideoOff ? 'Turn Video On' : 'Turn Video Off'}
            >
              {isVideoOff ? <VideoOff className="w-4 h-4" /> : <Video className="w-4 h-4" />}
            </button>

            {/* Screen Share */}
            <button
              onClick={() => setIsScreenSharing(!isScreenSharing)}
              className={`p-2 rounded-md transition ${
                isScreenSharing
                  ? 'bg-indigo-600 text-white'
                  : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
              }`}
              title="Share Screen"
            >
              <Monitor className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-1 text-xs text-neutral-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span className="text-[11px] font-mono">Good</span>
          </div>
        </div>
      </div>

      {/* Bottom Half: Tabs (Chat vs Interviewer Notes) */}
      <div className="flex-1 flex flex-col min-h-0 bg-neutral-950/50">
        {/* Tab Headers */}
        <div className="flex border-b border-neutral-800 bg-neutral-900/40 px-2 pt-1">
          <button
            onClick={() => setActiveTab('chat')}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 transition ${
              activeTab === 'chat'
                ? 'border-indigo-500 text-white'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Chat</span>
            {chatMessages.length > 0 && (
              <span className="ml-1 text-[10px] px-1.5 py-0.2 rounded-full bg-neutral-800 text-neutral-300 font-mono">
                {chatMessages.length}
              </span>
            )}
          </button>

          {/* Interviewer Only: Notes & Rubric Scorecard */}
          {userRole === 'interviewer' && (
            <button
              onClick={() => setActiveTab('notes')}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 transition ${
                activeTab === 'notes'
                  ? 'border-emerald-500 text-white'
                  : 'border-transparent text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <ClipboardList className="w-3.5 h-3.5 text-emerald-400" />
              <span>Interviewer Notes</span>
              <span className="text-[10px] bg-emerald-950 border border-emerald-700/50 text-emerald-400 px-1 rounded uppercase font-bold">
                Private
              </span>
            </button>
          )}
        </div>

        {/* Tab Content: Chat */}
        {activeTab === 'chat' && (
          <div className="flex-1 flex flex-col min-h-0">
            <div ref={chatScrollRef} className="flex-1 overflow-y-auto p-3 space-y-2.5 text-xs">
              <div className="p-2 rounded bg-neutral-900 border border-neutral-800 text-[11px] text-neutral-400 text-center">
                🔒 In-call chat is private to this session. Links, code snippets, or clarifying messages can be sent here.
              </div>
              {chatMessages.map((msg) => {
                const isMe = msg.senderName === userName;
                return (
                  <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                    <div className="flex items-center gap-1.5 mb-0.5 text-[10px] text-neutral-400">
                      <span className="font-semibold text-neutral-300">{msg.senderName}</span>
                      <span className="text-[9px] text-neutral-500">{msg.timestamp}</span>
                    </div>
                    <div
                      className={`max-w-[85%] px-3 py-1.5 rounded-lg text-xs leading-relaxed break-words ${
                        isMe
                          ? 'bg-indigo-600 text-white rounded-tr-none'
                          : 'bg-neutral-800 text-neutral-200 rounded-tl-none border border-neutral-700/50'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Chat Input */}
            <form onSubmit={handleSend} className="p-2 border-t border-neutral-800 bg-neutral-900/60 flex items-center gap-1.5">
              <input
                type="text"
                placeholder="Type a message or paste code..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="flex-1 bg-neutral-950 border border-neutral-700/60 rounded-md px-2.5 py-1.5 text-xs text-neutral-200 placeholder-neutral-500 focus:outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                disabled={!inputText.trim()}
                className="p-1.5 rounded-md bg-indigo-600 text-white hover:bg-indigo-500 disabled:opacity-40 disabled:hover:bg-indigo-600 transition"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        )}

        {/* Tab Content: Interviewer Private Notes & Rubric */}
        {activeTab === 'notes' && userRole === 'interviewer' && (
          <div className="flex-1 overflow-y-auto p-3 space-y-4 text-xs">
            <div className="p-2 rounded bg-emerald-950/40 border border-emerald-800/40 text-[11px] text-emerald-300">
              📝 <strong>Candidate cannot see this tab.</strong> Jot down observations, strengths, and areas to probe.
            </div>

            {/* Quick Rubric Sliders */}
            <div className="space-y-2 bg-neutral-900/80 p-2.5 rounded-lg border border-neutral-800">
              <div className="text-[11px] font-semibold text-neutral-300 uppercase tracking-wide">
                Live Scorecard
              </div>

              {[
                { key: 'problemSolving', label: 'Problem Solving & Logic' },
                { key: 'technicalQuality', label: 'Code & Architectural Depth' },
                { key: 'communication', label: 'Communication & Structuring' },
                { key: 'speedAndVerification', label: 'Testing & Edge Cases' }
              ].map(({ key, label }) => {
                const currentScore = rubricScores[key as keyof typeof rubricScores] || 3;
                return (
                  <div key={key} className="space-y-1">
                    <div className="flex justify-between text-[11px] text-neutral-400">
                      <span>{label}</span>
                      <span className="font-bold text-amber-400">{currentScore} / 5</span>
                    </div>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((val) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => onChangeRubricScore(key, val)}
                          className={`flex-1 py-1 rounded text-center text-[10px] font-bold transition ${
                            val <= currentScore
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50'
                              : 'bg-neutral-800 text-neutral-500 hover:bg-neutral-700'
                          }`}
                        >
                          {val}★
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Private Scratchpad */}
            <div className="space-y-1.5 flex-1 flex flex-col">
              <label className="text-[11px] font-semibold text-neutral-300">
                Observation Notes:
              </label>
              <textarea
                value={interviewerNotes}
                onChange={(e) => onChangeInterviewerNotes(e.target.value)}
                placeholder="e.g. Started with brute force, proactively checked constraints. Needs to watch out for null edge case in line 14..."
                rows={7}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-2.5 text-xs text-neutral-200 placeholder-neutral-600 focus:outline-none focus:border-emerald-500 resize-none font-mono"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
