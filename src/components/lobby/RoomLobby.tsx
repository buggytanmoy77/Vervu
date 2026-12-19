import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Video,
  VideoOff,
  Mic,
  MicOff,
  Copy,
  Check,
  Shield,
  Code2,
  ArrowRight,
  Globe,
  Users
} from 'lucide-react';
import { ParticipantRole } from '../../types/session';

interface RoomLobbyProps {
  roomId: string;
  onUpdateRoomId: (newRoomId: string) => void;
  userName: string;
  onUpdateUserName: (name: string) => void;
  userRole: ParticipantRole;
  onUpdateUserRole: (role: ParticipantRole) => void;
  onJoinRoom: () => void;
  copyRoomLink: () => void;
  getShareableLink: () => string;
  localStream: MediaStream | null;
  onInitMedia?: () => Promise<MediaStream>;
  isMuted: boolean;
  isVideoOff: boolean;
  hasMediaPermissions?: boolean;
  onToggleMute: () => void;
  onToggleVideo: () => void;
}

export const RoomLobby: React.FC<RoomLobbyProps> = ({
  roomId,
  onUpdateRoomId,
  userName,
  onUpdateUserName,
  userRole,
  onUpdateUserRole,
  onJoinRoom,
  copyRoomLink,
  getShareableLink,
  localStream,
  isMuted,
  isVideoOff,
  onToggleMute,
  onToggleVideo
}) => {
  const [copied, setCopied] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Check if invited via URL param
  const urlParams = new URLSearchParams(window.location.search);
  const isInvitedCandidate = Boolean(urlParams.get('room'));

  // Connect video element to local stream
  useEffect(() => {
    if (videoRef.current && localStream) {
      const current = videoRef.current.srcObject as MediaStream | null;
      if (!current || current.id !== localStream.id) {
        videoRef.current.srcObject = localStream;
      }
      if (videoRef.current.paused) {
        videoRef.current.play().catch(() => {});
      }
    }
  }, [localStream]);

  const handleCopy = () => {
    copyRoomLink();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCreateNewRoom = () => {
    const newId = `interview-${Math.random().toString(36).substring(2, 8)}`;
    onUpdateRoomId(newId);
  };

  return (
    <div className="w-full h-full min-h-screen bg-[#0e0e11] text-neutral-100 flex flex-col justify-between p-6 select-none font-sans overflow-y-auto">
      {/* Top Navbar */}
      <header className="flex items-center justify-between max-w-6xl w-full mx-auto pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-600/30">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-wide bg-gradient-to-r from-white via-neutral-200 to-neutral-400 bg-clip-text text-transparent">
              VERVU
            </h1>
            <p className="text-xs text-neutral-400 font-mono">Live Technical Interview Session</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-900 border border-neutral-800 text-xs text-neutral-400">
            <Globe className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span>{isInvitedCandidate ? 'Joining Invited Room' : 'Room Creator'}</span>
          </div>
        </div>
      </header>

      {/* Main Content Card */}
      <main className="max-w-5xl w-full mx-auto my-auto py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Col: Camera & Audio Preview */}
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="relative w-full aspect-video rounded-3xl overflow-hidden bg-neutral-950 border border-neutral-800 shadow-2xl flex items-center justify-center group">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`w-full h-full object-cover transform -scale-x-100 transition-opacity duration-200 ${
                !isVideoOff && localStream ? 'opacity-100' : 'opacity-0'
              }`}
            />

            {(isVideoOff || !localStream) && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-neutral-400 p-6 pointer-events-none">
                <div
                  style={{
                    backgroundColor: userRole === 'interviewer' ? '#10b981' : '#6366f1'
                  }}
                  className="w-24 h-24 rounded-full flex items-center justify-center text-3xl font-black text-white shadow-2xl ring-4 ring-white/10"
                >
                  {(userName.charAt(0) || 'U').toUpperCase()}
                </div>
                <p className="text-xs font-medium text-neutral-400">Camera is turned off</p>
              </div>
            )}

            {/* Bottom device controls bar */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-3 px-4 py-2 rounded-2xl bg-black/60 backdrop-blur-md border border-neutral-800/80 shadow-xl">
              <button
                type="button"
                onClick={onToggleMute}
                title={isMuted ? 'Unmute microphone' : 'Mute microphone'}
                className={`p-3 rounded-xl transition-all cursor-pointer ${
                  !isMuted
                    ? 'bg-neutral-800/80 hover:bg-neutral-700 text-white'
                    : 'bg-rose-600 hover:bg-rose-500 text-white'
                }`}
              >
                {!isMuted ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
              </button>

              <button
                type="button"
                onClick={onToggleVideo}
                title={isVideoOff ? 'Turn camera on' : 'Turn camera off'}
                className={`p-3 rounded-xl transition-all cursor-pointer ${
                  !isVideoOff
                    ? 'bg-neutral-800/80 hover:bg-neutral-700 text-white'
                    : 'bg-rose-600 hover:bg-rose-500 text-white'
                }`}
              >
                {!isVideoOff ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
              </button>
            </div>

            {/* Top-left User Pill */}
            <div className="absolute top-4 left-4 px-3 py-1.5 rounded-xl bg-black/60 backdrop-blur-md border border-neutral-800/80 text-xs font-medium text-neutral-300 flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${!isVideoOff && localStream ? 'bg-emerald-400 animate-pulse' : 'bg-neutral-500'}`} />
              <span>{userName || 'User'}</span>
              <span className="text-neutral-500">·</span>
              <span className={`capitalize font-semibold ${userRole === 'interviewer' ? 'text-emerald-400' : 'text-indigo-400'}`}>
                {userRole}
              </span>
            </div>
          </div>
          <p className="mt-3 text-xs text-neutral-500 text-center">
            {isVideoOff && isMuted
              ? 'Camera and microphone are initially off. Click the icons above if you want to turn them on.'
              : 'Preview active. You can toggle your microphone and camera anytime.'}
          </p>
        </div>

        {/* Right Col: Room Setup & Enter */}
        <div className="lg:col-span-5 bg-neutral-900/60 border border-neutral-800 p-6 md:p-8 rounded-3xl shadow-xl flex flex-col gap-6 backdrop-blur-sm">
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              {isInvitedCandidate
                ? userRole === 'interviewer'
                  ? 'Interviewer Session Setup'
                  : 'Candidate Join Session'
                : 'Create Interview Room'}
            </h2>
            <p className="text-xs text-neutral-400 mt-1">
              {isInvitedCandidate
                ? `You are ready to join session in room: ${roomId}`
                : 'Start the session, then share the candidate invite link to begin.'}
            </p>
          </div>

          {/* Form: Name & Role */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-2">
                Your Display Name
              </label>
              <input
                type="text"
                value={userName}
                onChange={(e) => onUpdateUserName(e.target.value)}
                placeholder={userRole === 'interviewer' ? 'e.g. Lead Interviewer' : 'e.g. Candidate Name'}
                className="w-full px-4 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 focus:border-indigo-500 focus:outline-none text-sm text-neutral-100 placeholder-neutral-600 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-2">
                Your Role
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateUserRole('interviewer');
                    if (userName === 'Candidate' || !userName) {
                      onUpdateUserName('Interviewer');
                    }
                  }}
                  className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-semibold transition ${
                    userRole === 'interviewer'
                      ? 'bg-emerald-950/70 border-emerald-500/80 text-emerald-300 shadow-md shadow-emerald-950/40'
                      : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  <Shield className="w-4 h-4 text-emerald-400" />
                  <span>Interviewer</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onUpdateUserRole('candidate');
                    if (userName === 'Interviewer' || !userName) {
                      onUpdateUserName('Candidate');
                    }
                  }}
                  className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-semibold transition ${
                    userRole === 'candidate'
                      ? 'bg-indigo-950/70 border-indigo-500/80 text-indigo-300 shadow-md shadow-indigo-950/40'
                      : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  <Code2 className="w-4 h-4 text-indigo-400" />
                  <span>Candidate</span>
                </button>
              </div>
            </div>

            {/* Room ID & Sharing */}
            <div className="pt-2 border-t border-neutral-800/80 space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
                    Room Code / ID
                  </label>
                  {!isInvitedCandidate && (
                    <button
                      type="button"
                      onClick={handleCreateNewRoom}
                      className="text-[11px] text-indigo-400 hover:text-indigo-300 transition font-medium"
                    >
                      Generate New Room
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={roomId}
                  onChange={(e) => onUpdateRoomId(e.target.value.trim().toLowerCase())}
                  placeholder="e.g. interview-xyz123"
                  className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 font-mono text-xs text-neutral-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
                  Invite Link
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={getShareableLink()}
                    readOnly
                    title={getShareableLink()}
                    className="flex-1 px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 font-mono text-xs text-indigo-300 focus:outline-none focus:border-indigo-500 truncate select-all"
                  />
                  <button
                    type="button"
                    onClick={handleCopy}
                    title="Copy shareable link"
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-xs font-medium text-neutral-200 border border-neutral-700/60 transition flex-shrink-0 cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied!' : 'Copy Link'}</span>
                  </button>
                </div>
              </div>
              <p className="text-[11px] text-neutral-500">
                {isInvitedCandidate
                  ? `Joining room: ${roomId}`
                  : 'Open this link in another browser or incognito tab to test side-by-side.'}
              </p>
            </div>
          </div>

          {/* Enter Button */}
          <button
            type="button"
            onClick={onJoinRoom}
            className="w-full mt-2 py-3.5 px-6 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-sm tracking-wide shadow-xl shadow-indigo-600/30 transition flex items-center justify-center gap-2 group cursor-pointer"
          >
            <span>{isInvitedCandidate ? 'Join Interview Session' : 'Start Session & Invite Candidate'}</span>
            <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition" />
          </button>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center text-xs text-neutral-600 py-2">
        Vervu Peer-to-Peer Technical Interview Platform
      </footer>
    </div>
  );
};
