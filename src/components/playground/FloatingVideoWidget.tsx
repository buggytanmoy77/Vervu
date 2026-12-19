import React, { useRef, useEffect } from 'react';
import {
  GripHorizontal,
  Mic,
  MicOff,
  Video,
  VideoOff,
  Maximize2,
  Minus,
  X,
  Users
} from 'lucide-react';
import { useDraggable } from '../../hooks/useDraggable';
import { RoomParticipant } from '../../types/meeting';
import { ParticipantRole } from '../../types/session';

interface FloatingVideoWidgetProps {
  isOpen: boolean;
  onClose: () => void;
  isMinimized: boolean;
  onToggleMinimize: () => void;
  onExpandToFullMeet: () => void;
  userName: string;
  userRole: ParticipantRole;
  isMuted: boolean;
  isVideoOff: boolean;
  onToggleMute: () => void;
  onToggleVideo: () => void;
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  remoteStreams?: Record<string, MediaStream>;
  remoteParticipants: RoomParticipant[];
}

interface MiniParticipantTileProps {
  name: string;
  isLocal: boolean;
  isMuted: boolean;
  isVideoOff: boolean;
  stream: MediaStream | null;
  videoRef?: React.RefObject<HTMLVideoElement>;
}

const MiniParticipantTile: React.FC<MiniParticipantTileProps> = ({
  name,
  isLocal,
  isMuted,
  isVideoOff,
  stream,
  videoRef: externalRef
}) => {
  const fallbackRef = useRef<HTMLVideoElement>(null);
  const videoRef = externalRef || fallbackRef;

  useEffect(() => {
    if (videoRef.current && stream) {
      if (videoRef.current.srcObject !== stream) {
        videoRef.current.srcObject = stream;
      }
      if (videoRef.current.paused) {
        videoRef.current.play().catch((err) => {
          console.warn('[Mini Tile Play Deferred]', err);
          const unlock = () => {
            videoRef.current?.play().catch(() => {});
            window.removeEventListener('click', unlock);
          };
          window.addEventListener('click', unlock, { once: true });
        });
      }
    }
  }, [stream, isVideoOff]);

  const initial = (name.trim().charAt(0) || 'U').toUpperCase();

  return (
    <div className="relative aspect-video rounded-xl overflow-hidden bg-neutral-950 border border-neutral-800 flex items-center justify-center">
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
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-neutral-900 pointer-events-none">
          <div className="relative">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs text-white ${
                isLocal ? 'bg-indigo-600' : 'bg-purple-600'
              }`}
            >
              {initial}
            </div>
            {!isMuted && !isLocal && (
              <span className="absolute inset-0 rounded-full border border-emerald-400 animate-pulse" />
            )}
          </div>
        </div>
      )}

      <div className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/70 text-[9px] text-neutral-200 truncate max-w-[80px]">
        {isLocal ? 'You' : name.split(' ')[0]}
      </div>
      <div className="absolute top-1 right-1">
        {isMuted && (
          <span className="p-0.5 rounded bg-rose-600/90 text-white block">
            <MicOff className="w-2.5 h-2.5" />
          </span>
        )}
      </div>
    </div>
  );
};

export const FloatingVideoWidget: React.FC<FloatingVideoWidgetProps> = ({
  isOpen,
  onClose,
  isMinimized,
  onToggleMinimize,
  onExpandToFullMeet,
  userName,
  userRole,
  isMuted,
  isVideoOff,
  onToggleMute,
  onToggleVideo,
  localStream,
  remoteStream,
  remoteStreams,
  remoteParticipants
}) => {
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);

  // Position default: bottom-right corner area
  const { position, handleProps, isDragging } = useDraggable({
    initialX: Math.max(20, window.innerWidth - 340),
    initialY: Math.max(80, window.innerHeight - 380),
    width: isMinimized ? 220 : (remoteParticipants.length > 1 ? 360 : 320),
    height: isMinimized ? 50 : 280
  });

  const primaryPartner = remoteParticipants[0] || null;

  // Local video sync
  useEffect(() => {
    if (localVideoRef.current && localStream) {
      const current = localVideoRef.current.srcObject as MediaStream | null;
      if (!current || current.id !== localStream.id) {
        localVideoRef.current.srcObject = localStream;
      }
      if (localVideoRef.current.paused) {
        localVideoRef.current.play().catch(() => {});
      }
    }
  }, [localStream]);

  // Remote video sync (handles both video visuals and audio tracks)
  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      const current = remoteVideoRef.current.srcObject as MediaStream | null;
      if (!current || current.id !== remoteStream.id) {
        remoteVideoRef.current.srcObject = remoteStream;
      }
      if (remoteVideoRef.current.paused) {
        const playPromise = remoteVideoRef.current.play();
        if (playPromise !== undefined) {
          playPromise.catch((err) => {
            console.warn('[Floating Video Play Deferred]', err);
            const unlock = () => {
              remoteVideoRef.current?.play().catch(() => {});
              window.removeEventListener('click', unlock);
              window.removeEventListener('keydown', unlock);
            };
            window.addEventListener('click', unlock, { once: true });
            window.addEventListener('keydown', unlock, { once: true });
          });
        }
      }
    }
  }, [remoteStream]);

  if (!isOpen) return null;

  // Unified Draggable PiP Video Box (persistent video elements across minimized & expanded states)
  return (
    <div
      style={{ left: `${position.x}px`, top: `${position.y}px` }}
      className={`fixed z-40 select-none shadow-2xl rounded-2xl bg-neutral-900/95 border ${
        isDragging ? 'border-indigo-500 shadow-indigo-500/20' : 'border-neutral-700/80'
      } backdrop-blur-md overflow-hidden flex flex-col transition-all duration-150 ${
        isMinimized ? 'w-auto' : 'w-72 sm:w-80'
      }`}
    >
      {/* Draggable Header */}
      <div
        {...handleProps}
        className="h-10 px-3 bg-neutral-950/80 border-b border-neutral-800 flex items-center justify-between cursor-grab active:cursor-grabbing text-neutral-300 hover:text-white gap-2"
      >
        <div className="flex items-center gap-2">
          <GripHorizontal className="w-4 h-4 text-neutral-500" />
          <span className="text-xs font-bold text-white flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Interview Call
          </span>
          <span className="text-[10px] bg-neutral-800 text-neutral-400 px-1.5 py-0.5 rounded font-mono">
            {1 + remoteParticipants.length}
          </span>
        </div>

        {/* Action Controls in Header */}
        <div className="flex items-center gap-1">
          {isMinimized && (
            <>
              <button
                onClick={onToggleMute}
                className={`p-1 rounded-lg text-xs ${
                  isMuted ? 'bg-rose-950 text-rose-400' : 'hover:bg-neutral-800 text-neutral-300'
                }`}
              >
                {isMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={onToggleVideo}
                className={`p-1 rounded-lg text-xs ${
                  isVideoOff ? 'bg-rose-950 text-rose-400' : 'hover:bg-neutral-800 text-neutral-300'
                }`}
              >
                {isVideoOff ? <VideoOff className="w-3.5 h-3.5" /> : <Video className="w-3.5 h-3.5" />}
              </button>
            </>
          )}
          <button
            onClick={onExpandToFullMeet}
            title="Expand to Full Video Call (Google Meet view)"
            className="p-1 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-white transition cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onToggleMinimize}
            title={isMinimized ? 'Expand widget' : 'Minimize to pill'}
            className="p-1 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-white transition cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onClose}
            title="Close video overlay"
            className="p-1 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-rose-400 transition cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Participant Video Tiles Grid (Hidden via CSS height when minimized to prevent element unmounting) */}
      <div
        className={`transition-all duration-200 ${
          isMinimized
            ? 'h-0 opacity-0 overflow-hidden pointer-events-none p-0'
            : `p-2 grid ${
                1 + remoteParticipants.length > 2
                  ? 'grid-cols-2 max-h-56 overflow-y-auto'
                  : 'grid-cols-2'
              } gap-2 bg-black/40`
        }`}
      >
        {/* Tile 1: Local User */}
        <MiniParticipantTile
          name={`${userName} (You)`}
          isLocal={true}
          isMuted={isMuted}
          isVideoOff={isVideoOff}
          stream={localStream}
          videoRef={localVideoRef}
        />

        {/* Remote Participants */}
        {remoteParticipants.length === 0 ? (
          <div className="relative aspect-video rounded-xl overflow-hidden bg-neutral-950 border border-dashed border-neutral-800 flex flex-col items-center justify-center p-2 text-center">
            <Users className="w-5 h-5 text-neutral-600 mb-1" />
            <span className="text-[10px] text-neutral-500 font-medium">Waiting for peer...</span>
          </div>
        ) : (
          remoteParticipants.map((p, idx) => (
            <MiniParticipantTile
              key={p.id}
              name={p.name}
              isLocal={false}
              isMuted={p.isMuted}
              isVideoOff={p.isVideoOff}
              stream={p.stream || remoteStreams?.[p.id] || (idx === 0 ? remoteStream : null)}
              videoRef={idx === 0 ? remoteVideoRef : undefined}
            />
          ))
        )}
      </div>

      {/* Bottom Mini Controls (collapsed when minimized) */}
      {!isMinimized && (
        <div className="px-3 py-1.5 bg-neutral-950/90 border-t border-neutral-800 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5">
            <button
              onClick={onToggleMute}
              title={isMuted ? 'Unmute' : 'Mute'}
              className={`p-1.5 rounded-lg transition cursor-pointer ${
                isMuted ? 'bg-rose-600 text-white' : 'hover:bg-neutral-800 text-neutral-300'
              }`}
            >
              {isMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={onToggleVideo}
              title={isVideoOff ? 'Start Video' : 'Stop Video'}
              className={`p-1.5 rounded-lg transition cursor-pointer ${
                isVideoOff ? 'bg-rose-600 text-white' : 'hover:bg-neutral-800 text-neutral-300'
              }`}
            >
              {isVideoOff ? <VideoOff className="w-3.5 h-3.5" /> : <Video className="w-3.5 h-3.5" />}
            </button>
          </div>

          <button
            onClick={onExpandToFullMeet}
            className="text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 transition flex items-center gap-1 cursor-pointer"
          >
            <Maximize2 className="w-3 h-3" />
            <span>Full Call</span>
          </button>
        </div>
      )}
    </div>
  );
};
