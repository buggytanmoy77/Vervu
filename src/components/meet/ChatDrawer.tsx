import React, { useState, useEffect, useRef } from 'react';
import { Send, X, MessageSquare, Sparkles } from 'lucide-react';
import { MeetingChatMessage } from '../../types/meeting';

interface ChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  messages: MeetingChatMessage[];
  onSendMessage: (text: string) => void;
  currentUserId: string;
}

export const ChatDrawer: React.FC<ChatDrawerProps> = ({
  isOpen,
  onClose,
  messages,
  onSendMessage,
  currentUserId
}) => {
  const [inputText, setInputText] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onSendMessage(inputText.trim());
    setInputText('');
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-80 sm:w-96 bg-neutral-900 border-l border-neutral-800 shadow-2xl flex flex-col select-none animate-in slide-in-from-right duration-200">
      {/* Header */}
      <div className="h-14 px-4 border-b border-neutral-800 flex items-center justify-between bg-neutral-950/60">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-indigo-400" />
          <h3 className="font-bold text-sm text-white">In-Call Messages</h3>
          <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-neutral-800 text-neutral-400 font-mono">
            {messages.length}
          </span>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-white transition"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Messages List */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg) => {
          if (msg.isSystem) {
            return (
              <div
                key={msg.id}
                className="p-2.5 rounded-xl bg-neutral-950/80 border border-neutral-800/80 text-[11px] text-neutral-400 text-center leading-relaxed"
              >
                <span className="font-semibold text-neutral-300 block mb-0.5">ℹ️ System Notice</span>
                {msg.text}
              </div>
            );
          }

          const isMe = msg.senderId === currentUserId;

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} text-xs`}
            >
              <div className="flex items-center gap-1.5 mb-1 px-1">
                <span className="font-semibold text-[11px] text-neutral-300">
                  {isMe ? 'You' : msg.senderName}
                </span>
                <span
                  className={`text-[9px] px-1 rounded uppercase font-bold ${
                    msg.senderRole === 'interviewer'
                      ? 'bg-emerald-950 text-emerald-400'
                      : 'bg-indigo-950 text-indigo-400'
                  }`}
                >
                  {msg.senderRole}
                </span>
                <span className="text-[10px] text-neutral-500 font-mono">{msg.timestamp}</span>
              </div>
              <div
                className={`px-3 py-2 rounded-2xl max-w-[85%] leading-relaxed ${
                  isMe
                    ? 'bg-indigo-600 text-white rounded-tr-none'
                    : 'bg-neutral-800 text-neutral-200 rounded-tl-none border border-neutral-700/60'
                }`}
              >
                {msg.text}
              </div>
            </div>
          );
        })}
      </div>

      {/* Input Box */}
      <form onSubmit={handleSubmit} className="p-3 border-t border-neutral-800 bg-neutral-950/60 flex items-center gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Send a message to everyone..."
          className="flex-1 px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-neutral-200 placeholder-neutral-500 focus:outline-none focus:border-indigo-500 transition"
        />
        <button
          type="submit"
          disabled={!inputText.trim()}
          className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white transition flex-shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
