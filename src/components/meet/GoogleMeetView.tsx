import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  Monitor,
  UploadCloud,
  MessageSquare,
  Users,
  LogOut,
  PenTool,
  Copy,
  Check,
  Clock,
  Play,
  Pause,
  PlusCircle,
  Shield,
  Code2,
  Sparkles,
  Link2
} from 'lucide-react';
import { RoomParticipant, SharedFile, MeetingChatMessage } from '../../types/meeting';
import { ParticipantRole, SessionRound } from '../../types/session';
import { FileUploadModal } from './FileUploadModal';
import { ChatDrawer } from './ChatDrawer';

interface GoogleMeetViewProps {
  roomId: string;
  userId?: string;
  userName: string;
  userRole: ParticipantRole;
  round: SessionRound;
  isMuted: boolean;
  isVideoOff: boolean;
  isScreenSharing: boolean;
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  remoteStreams?: Record<string, MediaStream>;
  screenStream: MediaStream | null;
  remoteParticipants: RoomParticipant[];
  chatMessages: MeetingChatMessage[];
  sharedFiles: SharedFile[];
  timeLeftSeconds: number;
  isTimerRunning: boolean;
  onToggleTimer: () => void;
  onAddFiveMinutes: () => void;
  onToggleMute: () => void;
  onToggleVideo: () => void;
  onToggleScreenShare: () => void;
  onSendMessage: (text: string) => void;
  onUploadFile: (file: File) => void;
  onAccessPlayground: () => void;
  onLeaveCall: () => void;
  copyRoomLink: () => void;
  getShareableLink: () => string;
}

interface ParticipantCardProps {
  id?: string;
  name: string;
  role: ParticipantRole;
  isLocal: boolean;
  isMuted: boolean;
  isVideoOff: boolean;
  stream: MediaStream | null;
  videoRef?: React.RefObject<HTMLVideoElement>;
  isPresenter?: boolean;
  avatarColor?: string;
  pingMs?: number;
  onToggleVideo?: () => void;
  className?: string;
}

const ParticipantCard: React.FC<ParticipantCardProps> = ({
  name,
  role,
  isLocal,
  isMuted,
  isVideoOff,
  stream,
  videoRef: externalRef,
  isPresenter,
  avatarColor,
  pingMs = 15,
  onToggleVideo,
  className = ''
}) => {
  const fallbackRef = useRef<HTMLVideoElement>(null);
  const videoRef = externalRef || fallbackRef;

  useEffect(() => {
    if (videoRef.current && stream) {
      if (videoRef.current.srcObject !== stream) {
        videoRef.current.srcObject = stream;
      }
      if (videoRef.current.paused) {
        videoRef.current.play().catch(() => {});
      }
    }
  }, [stream, isVideoOff]);

  const initial = (name.trim().charAt(0) || 'U').toUpperCase();

  return (
    <div
      className={`relative rounded-3xl overflow-hidden bg-neutral-950 border border-neutral-800/80 shadow-2xl group transition-all duration-200 hover:border-neutral-700 flex items-center justify-center ${className}`}
    >
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted={isLocal}
        className={`w-full h-full object-cover transition-opacity duration-200 ${
          isLocal ? 'transform -scale-x-100' : ''
        } ${!isVideoOff && stream ? 'opacity-100' : 'opacity-0'}`}
      />

      {(isVideoOff || !stream) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-neutral-900 via-neutral-900 to-neutral-950 p-4 pointer-events-none select-none">
          <div className="relative">
            <div
              style={{ backgroundColor: avatarColor || (role === 'interviewer' ? '#059669' : '#4f46e5') }}
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center text-white text-2xl sm:text-3xl font-extrabold shadow-2xl"
            >
              {initial}
            </div>
            {!isMuted && (
              <span className="absolute inset-0 rounded-full border-2 border-emerald-400/50 animate-ping" />
            )}
          </div>
          <span className="mt-3 text-sm font-semibold text-neutral-200 truncate max-w-[180px]">{name}</span>
          {isLocal && onToggleVideo && (
            <button
              type="button"
              onClick={onToggleVideo}
              className="mt-2.5 px-3 py-1 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-lg shadow-indigo-600/30 transition cursor-pointer pointer-events-auto"
            >
              <Video className="w-3.5 h-3.5" />
              <span>{stream ? 'Turn Camera On' : 'Enable Camera'}</span>
            </button>
          )}
          {!isLocal && (
            <span className="text-[11px] text-neutral-500 flex items-center gap-1 font-mono mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              HD Audio • {pingMs}ms
            </span>
          )}
        </div>
      )}

      {/* Bottom Info Tag */}
      <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-xl bg-black/60 backdrop-blur-md border border-neutral-800/80 text-xs font-medium text-neutral-200 flex items-center gap-2 max-w-[85%]">
        <span className="truncate">{name}</span>
        <span className="text-neutral-500">·</span>
        <span className={`capitalize font-semibold text-[11px] ${role === 'interviewer' ? 'text-emerald-400' : 'text-indigo-400'}`}>
          {role}
        </span>
        {isPresenter && (
          <span className="px-1.5 py-0.5 rounded bg-indigo-600 text-[10px] text-white font-medium flex items-center gap-1 ml-1 flex-shrink-0">
            <Monitor className="w-2.5 h-2.5" />
            <span>Presenting</span>
          </span>
        )}
      </div>

      {/* Top-Right Mute Status */}
      <div className="absolute top-3 right-3">
        <div
          className={`p-1.5 sm:p-2 rounded-xl backdrop-blur-md border ${
            isMuted ? 'bg-rose-950/80 border-rose-500/60 text-rose-300' : 'bg-black/60 border-neutral-800 text-emerald-400'
          }`}
        >
          {isMuted ? <MicOff className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <Mic className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
        </div>
      </div>
    </div>
  );
};

export const GoogleMeetView: React.FC<GoogleMeetViewProps> = ({
  roomId,
  userId,
  userName,
  userRole,
  round,
  isMuted,
  isVideoOff,
  isScreenSharing,
  localStream,
  remoteStream,
  remoteStreams,
  screenStream,
  remoteParticipants,
  chatMessages,
  sharedFiles,
  timeLeftSeconds,
  isTimerRunning,
  onToggleTimer,
  onAddFiveMinutes,
  onToggleMute,
  onToggleVideo,
  onToggleScreenShare,
  onSendMessage,
  onUploadFile,
  onAccessPlayground,
  onLeaveCall,
  copyRoomLink,
  getShareableLink
}) => {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isParticipantsOpen, setIsParticipantsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const primaryPartner = remoteParticipants[0] || null;
  const remotePresenter = remoteParticipants.find((p) => p.isScreenSharing);
  const isLocalSharing = Boolean(isScreenSharing && screenStream);
  const isRemoteSharing = Boolean(remotePresenter);
  const hasAnyScreenShare = isLocalSharing || isRemoteSharing;
  const presenterStream = isRemoteSharing && remotePresenter
    ? (remotePresenter.stream || remoteStreams?.[remotePresenter.id] || remoteStream)
    : null;

  // Video element refs
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const screenVideoRef = useRef<HTMLVideoElement>(null);

  // Play local stream in video element
  useEffect(() => {
    if (localVideoRef.current && localStream) {
      if (localVideoRef.current.srcObject !== localStream) {
        localVideoRef.current.srcObject = localStream;
      }
      localVideoRef.current.play().catch(() => {});
    }
  }, [localStream, isScreenSharing, hasAnyScreenShare, isVideoOff]);

  // Play remote stream in video element (handles both video visuals and audio tracks)
  useEffect(() => {
    const streamToPlay = isRemoteSharing ? (presenterStream || remoteStream) : remoteStream;
    if (remoteVideoRef.current && streamToPlay) {
      if (remoteVideoRef.current.srcObject !== streamToPlay) {
        remoteVideoRef.current.srcObject = streamToPlay;
      }
      remoteVideoRef.current.play().catch((err) => {
        console.warn('[Remote Video Play Deferred]', err);
        const unlock = () => {
          remoteVideoRef.current?.play().catch(() => {});
          window.removeEventListener('click', unlock);
          window.removeEventListener('keydown', unlock);
        };
        window.addEventListener('click', unlock, { once: true });
        window.addEventListener('keydown', unlock, { once: true });
      });
    }
  }, [remoteStream, presenterStream, isRemoteSharing, isScreenSharing, hasAnyScreenShare]);

  // Play screen stream in video element
  useEffect(() => {
    if (screenVideoRef.current && screenStream) {
      if (screenVideoRef.current.srcObject !== screenStream) {
        screenVideoRef.current.srcObject = screenStream;
      }
      screenVideoRef.current.play().catch(() => {});
    }
  }, [screenStream, isScreenSharing, hasAnyScreenShare]);

  const handleCopyLink = () => {
    copyRoomLink();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const isLowTime = timeLeftSeconds <= 300;

  return (
    <div className="relative w-screen h-screen bg-[#111114] text-neutral-100 flex flex-col justify-between overflow-hidden select-none font-sans">
      {/* 1. Top Bar */}
      <header className="h-16 px-6 border-b border-neutral-800/80 bg-neutral-900/50 backdrop-blur-md flex items-center justify-between z-20">
        {/* Left: Branding & Role Badges */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 pr-3 border-r border-neutral-800">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-600/20">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="font-bold text-sm tracking-wider text-white">VERVU</span>
              <span className="text-[10px] text-neutral-400 block -mt-1 font-mono">PEER INTERVIEW</span>
            </div>
          </div>

          {/* Room ID pill with copy */}
          <button
            onClick={handleCopyLink}
            title="Click to copy invite link"
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-neutral-800/80 hover:bg-neutral-800 border border-neutral-700/60 text-xs font-mono text-indigo-300 transition"
          >
            <Link2 className="w-3.5 h-3.5 text-indigo-400" />
            <span>{roomId}</span>
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-neutral-400" />}
          </button>

          {/* Role Badge */}
          {userRole === 'interviewer' ? (
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-950/60 border border-emerald-600/40 text-emerald-300 text-xs font-semibold">
              <Shield className="w-3.5 h-3.5 text-emerald-400" />
              <span>Interviewer</span>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-950/60 border border-indigo-600/40 text-indigo-300 text-xs font-semibold">
              <Code2 className="w-3.5 h-3.5 text-indigo-400" />
              <span>Candidate</span>
            </div>
          )}
        </div>

        {/* Center: Synchronized Countdown Timer */}
        <div className="flex items-center gap-2">
          <div
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl border font-mono font-medium text-sm transition-colors ${
              isLowTime
                ? 'bg-rose-950/40 border-rose-500/50 text-rose-300 animate-pulse'
                : 'bg-neutral-950 border-neutral-800 text-neutral-200'
            }`}
          >
            <Clock className={`w-4 h-4 ${isLowTime ? 'text-rose-400' : 'text-neutral-400'}`} />
            <span className="tracking-widest font-semibold">{formatTime(timeLeftSeconds)}</span>
          </div>

          {userRole === 'interviewer' && (
            <div className="flex items-center gap-1 bg-neutral-950 border border-neutral-800 rounded-xl p-0.5">
              <button
                onClick={onToggleTimer}
                title={isTimerRunning ? 'Pause Round Timer' : 'Resume Round Timer'}
                className="p-1.5 rounded-lg hover:bg-neutral-800 text-neutral-300 hover:text-white transition"
              >
                {isTimerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 text-emerald-400" />}
              </button>
              <button
                onClick={onAddFiveMinutes}
                title="Add +5 minutes"
                className="p-1.5 rounded-lg hover:bg-neutral-800 text-neutral-300 hover:text-white transition flex items-center gap-0.5 text-xs font-mono px-2"
              >
                <PlusCircle className="w-3.5 h-3.5 text-indigo-400" />
                <span>+5m</span>
              </button>
            </div>
          )}
        </div>

        {/* Right: Access Playground CTA */}
        <div className="flex items-center gap-2">
          <button
            onClick={onAccessPlayground}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition flex items-center gap-2 cursor-pointer hover:scale-105 active:scale-95"
          >
            <PenTool className="w-4 h-4" />
            <span>Access Playground</span>
          </button>
        </div>
      </header>

      {/* 2. Main Large Video Grid (Google Meet Experience) */}
      <main className="flex-1 min-h-0 p-3 md:p-5 flex items-center justify-center relative overflow-hidden">
        {/* Presentation Mode (someone is sharing screen) */}
        {hasAnyScreenShare ? (
          <div className="w-full h-full flex flex-col md:flex-row gap-4 items-stretch justify-center">
            {/* Screen Share Stage */}
            <div className="flex-1 min-w-0 h-full rounded-3xl bg-neutral-950 border border-neutral-800 relative overflow-hidden shadow-2xl flex items-center justify-center">
              {isLocalSharing ? (
                <>
                  <video
                    ref={screenVideoRef}
                    autoPlay
                    playsInline
                    className="w-full h-full object-contain"
                  />
                  <div className="absolute top-4 left-4 px-3 py-1.5 rounded-xl bg-black/70 backdrop-blur-md text-xs font-medium text-neutral-200 border border-neutral-700/60 flex items-center gap-2 z-10">
                    <Monitor className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
                    <span>You are presenting to everyone</span>
                    <button
                      onClick={onToggleScreenShare}
                      className="ml-2 px-2.5 py-0.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-semibold transition cursor-pointer"
                    >
                      Stop presenting
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <video
                    ref={remoteVideoRef}
                    autoPlay
                    playsInline
                    className="w-full h-full object-contain"
                  />
                  <div className="absolute top-4 left-4 px-3 py-1.5 rounded-xl bg-black/70 backdrop-blur-md text-xs font-medium text-neutral-200 border border-neutral-700/60 flex items-center gap-2 z-10">
                    <Monitor className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                    <span>{remotePresenter?.name || 'A participant'} is presenting</span>
                  </div>
                </>
              )}
            </div>

            {/* Side Filmstrip Panel for Participants */}
            <div className="w-full md:w-72 lg:w-80 flex md:flex-col gap-3 overflow-y-auto max-h-full flex-shrink-0 pr-1 select-none">
              {/* Local User Tile (You) */}
              <ParticipantCard
                name={`${userName} (You)`}
                role={userRole}
                isLocal={true}
                isMuted={isMuted}
                isVideoOff={isVideoOff}
                stream={localStream}
                videoRef={localVideoRef}
                isPresenter={isLocalSharing}
                className="aspect-video w-full rounded-2xl flex-shrink-0"
              />

              {/* All Remote Participants */}
              {remoteParticipants.map((p, idx) => (
                <ParticipantCard
                  key={p.id}
                  id={p.id}
                  name={p.name}
                  role={p.role}
                  isLocal={false}
                  isMuted={p.isMuted}
                  isVideoOff={p.isVideoOff}
                  stream={p.stream || remoteStreams?.[p.id] || (idx === 0 ? remoteStream : null)}
                  avatarColor={p.avatarColor}
                  pingMs={p.pingMs}
                  isPresenter={p.id === remotePresenter?.id}
                  className="aspect-video w-full rounded-2xl flex-shrink-0"
                />
              ))}
            </div>
          </div>
        ) : (
          /* Multi-Participant Responsive Meet Geometry */
          <div className="w-full h-full flex items-center justify-center p-2">
            {remoteParticipants.length === 0 ? (
              /* Single User (You): 2-card layout with Invitation Box */
              <div className="w-full h-full max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 items-center justify-center p-2">
                <ParticipantCard
                  name={`${userName} (You)`}
                  role={userRole}
                  isLocal={true}
                  isMuted={isMuted}
                  isVideoOff={isVideoOff}
                  stream={localStream}
                  videoRef={localVideoRef}
                  onToggleVideo={onToggleVideo}
                  className="aspect-video w-full rounded-3xl"
                />

                <div className="relative w-full aspect-video rounded-3xl border-2 border-dashed border-neutral-800 flex flex-col items-center justify-center p-6 text-center bg-neutral-950/40">
                  <div className="w-16 h-16 rounded-full bg-indigo-950/60 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mb-3 animate-pulse">
                    <Users className="w-8 h-8" />
                  </div>
                  <h3 className="text-base font-bold text-neutral-100">
                    {userRole === 'interviewer' ? 'Waiting for Candidate to join...' : 'Waiting for Interviewer to join...'}
                  </h3>
                  <p className="text-xs text-neutral-400 max-w-sm mt-1 leading-relaxed">
                    Share this room link with your interview partner. Once they open it and join, their video and audio will connect here automatically.
                  </p>

                  <div className="mt-4 flex items-center gap-2 max-w-md w-full">
                    <input
                      type="text"
                      readOnly
                      value={getShareableLink()}
                      className="flex-1 px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-xs font-mono text-indigo-300 focus:outline-none select-all truncate"
                    />
                    <button
                      onClick={handleCopyLink}
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white shadow-lg shadow-indigo-600/30 transition flex items-center gap-1.5 flex-shrink-0 cursor-pointer"
                    >
                      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      <span>{copied ? 'Copied Link!' : 'Copy Link'}</span>
                    </button>
                  </div>
                  <p className="mt-2 text-[11px] text-neutral-500">
                    Tip: Open this link in another browser window (or incognito) to test candidate view.
                  </p>
                </div>
              </div>
            ) : (
              /* Multiple Participants Grid */
              <div
                className={`w-full h-full mx-auto items-center justify-center ${
                  1 + remoteParticipants.length === 2
                    ? 'max-w-6xl grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6'
                    : 1 + remoteParticipants.length === 3
                    ? 'max-w-6xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'
                    : 1 + remoteParticipants.length === 4
                    ? 'max-w-5xl grid grid-cols-2 md:grid-cols-2 gap-4'
                    : 'max-w-7xl grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-3 md:gap-4 overflow-y-auto max-h-[calc(100vh-170px)] p-2'
                }`}
              >
                {/* Tile 1: Local User (You) */}
                <ParticipantCard
                  name={`${userName} (You)`}
                  role={userRole}
                  isLocal={true}
                  isMuted={isMuted}
                  isVideoOff={isVideoOff}
                  stream={localStream}
                  videoRef={localVideoRef}
                  className="aspect-video w-full rounded-3xl"
                />

                {/* Remaining Tiles: All Remote Participants */}
                {remoteParticipants.map((p, idx) => (
                  <ParticipantCard
                    key={p.id}
                    id={p.id}
                    name={p.name}
                    role={p.role}
                    isLocal={false}
                    isMuted={p.isMuted}
                    isVideoOff={p.isVideoOff}
                    stream={p.stream || remoteStreams?.[p.id] || (idx === 0 ? remoteStream : null)}
                    videoRef={idx === 0 ? remoteVideoRef : undefined}
                    avatarColor={p.avatarColor}
                    pingMs={p.pingMs}
                    className="aspect-video w-full rounded-3xl"
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* 3. Bottom Controls Bar (Google Meet Style) */}
      <footer className="h-20 px-6 border-t border-neutral-800/80 bg-neutral-900/60 backdrop-blur-md flex items-center justify-between z-20">
        {/* Left: Meeting Info */}
        <div className="hidden md:flex items-center gap-3 text-xs text-neutral-400">
          <span>Room: <strong className="text-neutral-200 font-mono">{roomId}</strong></span>
          <span>•</span>
          <span className="flex items-center gap-1.5 text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            {1 + remoteParticipants.length > 1 ? `${1 + remoteParticipants.length} In Call` : 'Ready (Waiting for peer)'}
          </span>
        </div>

        {/* Center: Google Meet Control Pill */}
        <div className="flex items-center gap-3 mx-auto">
          {/* Mic */}
          <button
            onClick={onToggleMute}
            title={isMuted ? 'Turn on microphone' : 'Turn off microphone'}
            className={`p-3.5 rounded-full transition-all duration-150 cursor-pointer ${
              isMuted
                ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/30'
                : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-200'
            }`}
          >
            {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          {/* Camera */}
          <button
            onClick={onToggleVideo}
            title={isVideoOff ? 'Turn on camera' : 'Turn off camera'}
            className={`p-3.5 rounded-full transition-all duration-150 cursor-pointer ${
              isVideoOff
                ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/30'
                : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-200'
            }`}
          >
            {isVideoOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
          </button>

          {/* Screen Share */}
          <button
            onClick={onToggleScreenShare}
            title={
              isScreenSharing
                ? 'Stop sharing screen'
                : remotePresenter
                ? `${remotePresenter.name} is presenting (click to take over)`
                : 'Share entire screen'
            }
            className={`p-3.5 rounded-full transition-all duration-150 cursor-pointer ${
              isScreenSharing
                ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30'
                : remotePresenter
                ? 'bg-amber-600/20 border border-amber-500/50 text-amber-300 hover:bg-amber-600/30'
                : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-200'
            }`}
          >
            <Monitor className="w-5 h-5" />
          </button>

          {/* Upload File Button */}
          <button
            onClick={() => setIsUploadOpen(true)}
            title="Upload documents / diagrams"
            className="p-3.5 rounded-full bg-neutral-800 hover:bg-neutral-700 text-neutral-200 transition relative cursor-pointer"
          >
            <UploadCloud className="w-5 h-5" />
            {sharedFiles.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center">
                {sharedFiles.length}
              </span>
            )}
          </button>

          {/* Chat Drawer Toggle */}
          <button
            onClick={() => setIsChatOpen(!isChatOpen)}
            title="Open in-call chat"
            className={`p-3.5 rounded-full transition relative cursor-pointer ${
              isChatOpen
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-200'
            }`}
          >
            <MessageSquare className="w-5 h-5" />
            {chatMessages.length > 1 && !isChatOpen && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400" />
            )}
          </button>

          {/* Participants */}
          <button
            onClick={() => setIsParticipantsOpen(!isParticipantsOpen)}
            title="View participants"
            className={`p-3.5 rounded-full transition relative cursor-pointer ${
              isParticipantsOpen
                ? 'bg-indigo-600 text-white'
                : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-200'
            }`}
          >
            <Users className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-neutral-700 text-white text-[10px] font-bold flex items-center justify-center">
              {1 + remoteParticipants.length}
            </span>
          </button>

          {/* Access Playground Highlighted Button */}
          <button
            onClick={onAccessPlayground}
            title="Open Whiteboard Architecture Canvas"
            className="px-5 py-3 rounded-full bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold shadow-xl shadow-indigo-600/40 flex items-center gap-2 transition hover:scale-105 active:scale-95 cursor-pointer"
          >
            <PenTool className="w-4 h-4" />
            <span className="hidden sm:inline">Access Playground</span>
          </button>

          {/* Leave Call */}
          <button
            onClick={onLeaveCall}
            title="Leave Session"
            className="p-3.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/30 transition hover:scale-105 active:scale-95 cursor-pointer"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>

        {/* Right side spacer */}
        <div className="hidden md:flex items-center gap-2">
          <span className="text-xs text-neutral-500 font-mono">Vervu v0.2</span>
        </div>
      </footer>

      {/* Slide-out Modals / Drawers */}
      <ChatDrawer
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        messages={chatMessages}
        onSendMessage={onSendMessage}
        currentUserId={userId || 'local-user'}
      />

      <FileUploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        files={sharedFiles}
        onUploadFile={onUploadFile}
      />

      {/* Participants Quick Modal */}
      {isParticipantsOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-neutral-900 border border-neutral-800 rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
              <h3 className="font-bold text-sm text-white">Participants ({1 + remoteParticipants.length})</h3>
              <button
                onClick={() => setIsParticipantsOpen(false)}
                className="text-xs text-neutral-400 hover:text-white"
              >
                Close
              </button>
            </div>

            <div className="space-y-2">
              {/* You */}
              <div className="flex items-center justify-between p-2 rounded-xl bg-neutral-950 border border-neutral-800 text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-white text-xs">
                    {userName.charAt(0)}
                  </div>
                  <div>
                    <span className="font-medium text-neutral-200">{userName} (You)</span>
                    <span className="text-[10px] text-neutral-400 block capitalize">{userRole}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-neutral-400">
                  {isMuted ? <MicOff className="w-3.5 h-3.5 text-rose-400" /> : <Mic className="w-3.5 h-3.5 text-emerald-400" />}
                  {isVideoOff ? <VideoOff className="w-3.5 h-3.5 text-rose-400" /> : <Video className="w-3.5 h-3.5 text-neutral-300" />}
                </div>
              </div>

              {/* Remote Participants */}
              {remoteParticipants.map((p) => (
                <div key={p.id} className="flex items-center justify-between p-2 rounded-xl bg-neutral-950 border border-neutral-800 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-purple-600 flex items-center justify-center font-bold text-white text-xs">
                      {p.name.charAt(0)}
                    </div>
                    <div>
                      <span className="font-medium text-neutral-200">{p.name}</span>
                      <span className="text-[10px] text-neutral-400 block capitalize">{p.role}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-neutral-400">
                    {p.isMuted ? <MicOff className="w-3.5 h-3.5 text-rose-400" /> : <Mic className="w-3.5 h-3.5 text-emerald-400" />}
                    {p.isVideoOff ? <VideoOff className="w-3.5 h-3.5 text-rose-400" /> : <Video className="w-3.5 h-3.5 text-neutral-300" />}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
