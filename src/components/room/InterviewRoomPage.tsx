import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { RoomLobby } from '../lobby/RoomLobby';
import { GoogleMeetView } from '../meet/GoogleMeetView';
import { PlaygroundView } from '../playground/PlaygroundView';
import { useRoomConnection } from '../../hooks/useRoomConnection';
import { AppViewMode } from '../../types/meeting';
import { ParticipantRole } from '../../types/session';
import { CheckCircle2 } from 'lucide-react';
import { SUPPORTED_LANGUAGES_INFO } from '../../services/codeExecution';
import { useAuth } from '../../context/AuthContext';

export const InterviewRoomPage: React.FC = () => {
  const params = useParams<{ roomId?: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Resolve room ID from path param /room/:roomId or search param ?room=
  const urlParamRoom = searchParams.get('room')?.trim().toLowerCase();
  const routeRoom = params.roomId?.trim().toLowerCase();
  const resolvedRoomId = routeRoom || urlParamRoom || 'interview-default';
  const isInvited = Boolean(routeRoom || urlParamRoom);

  // Initialize role & name: prioritize logged-in user, then saved, then defaults
  const savedName = localStorage.getItem(`vervu_name_${resolvedRoomId}`);
  const savedRole = localStorage.getItem(`vervu_role_${resolvedRoomId}`) as ParticipantRole | null;

  const initialRole: ParticipantRole =
    user?.role ||
    savedRole ||
    (isInvited && !routeRoom ? 'candidate' : (user?.role || 'interviewer'));

  const initialName =
    user?.name ||
    savedName ||
    (initialRole === 'interviewer' ? 'Interviewer' : 'Candidate');

  const [viewMode, setViewMode] = useState<AppViewMode>('lobby');

  // Room Connection & Real User WebRTC / Collaborative State
  const {
    roomId,
    setRoomId,
    userId,
    name,
    setName,
    role,
    setRole,
    isMuted,
    isVideoOff,
    isScreenSharing,
    hasMediaPermissions,
    localStream,
    remoteStream,
    remoteStreams,
    screenStream,
    remoteParticipants,
    canvasElements,
    broadcastCanvasElements,
    remoteCursors,
    broadcastCanvasCursor,
    code,
    broadcastCodeChange,
    codeLanguage,
    remoteCodeCursor,
    broadcastCodeCursor,
    executionOutput,
    broadcastExecutionOutput,
    chatMessages,
    sharedFiles,
    toastMessage,
    requestMediaPermissions,
    enterMeetingCall,
    leaveMeetingCall,
    toggleMute,
    toggleVideo,
    toggleScreenShare,
    sendChatMessage,
    uploadSharedFile,
    copyRoomLink,
    getShareableLink,
    showToast
  } = useRoomConnection({
    initialRoomId: resolvedRoomId,
    userName: initialName,
    userRole: initialRole
  });

  const handleResetCode = () => {
    const starter = SUPPORTED_LANGUAGES_INFO[codeLanguage]?.starterCode || '';
    broadcastCodeChange(starter, codeLanguage);
  };

  // Timer: 45:00 countdown
  const [timeLeftSeconds, setTimeLeftSeconds] = useState<number>(45 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(true);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    if (viewMode !== 'lobby' && isTimerRunning && timeLeftSeconds > 0) {
      interval = setInterval(() => {
        setTimeLeftSeconds((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [viewMode, isTimerRunning, timeLeftSeconds]);

  const handleToggleTimer = () => {
    setIsTimerRunning(!isTimerRunning);
  };

  const handleAddFiveMinutes = () => {
    setTimeLeftSeconds((prev) => prev + 5 * 60);
    showToast('+5 minutes added to session');
  };

  // Transitions
  const handleJoinRoom = async () => {
    try {
      localStorage.setItem(`vervu_name_${roomId}`, name);
      localStorage.setItem(`vervu_role_${roomId}`, role);
    } catch {}

    await enterMeetingCall();
    setViewMode('meet');
    showToast(`Joined interview room: ${roomId}`);
  };

  const handleAccessPlayground = () => {
    setViewMode('playground');
    showToast('Entered Canvas Architecture Playground');
  };

  const handleBackToMeet = () => {
    setViewMode('meet');
  };

  const handleLeaveCall = () => {
    if (window.confirm('Are you sure you want to exit this interview session?')) {
      leaveMeetingCall();
      setViewMode('lobby');
      showToast('Session ended');
      if (user) {
        navigate('/dashboard');
      } else {
        navigate('/');
      }
    }
  };

  return (
    <div className="w-screen h-screen overflow-hidden bg-[#0f0f10] text-neutral-100 font-sans select-none relative">
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 animate-in fade-in slide-in-from-top-4 duration-200 pointer-events-none">
          <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-neutral-900/95 border border-indigo-500/50 text-neutral-100 text-xs font-semibold shadow-2xl backdrop-blur-md">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

      {/* 1. LOBBY VIEW (Create / Join Room & Test Devices) */}
      {viewMode === 'lobby' && (
        <RoomLobby
          roomId={roomId}
          onUpdateRoomId={setRoomId}
          userName={name}
          onUpdateUserName={setName}
          userRole={role}
          onUpdateUserRole={setRole}
          onJoinRoom={handleJoinRoom}
          copyRoomLink={copyRoomLink}
          getShareableLink={getShareableLink}
          localStream={localStream}
          onInitMedia={requestMediaPermissions}
          isMuted={isMuted}
          isVideoOff={isVideoOff}
          hasMediaPermissions={hasMediaPermissions}
          onToggleMute={toggleMute}
          onToggleVideo={toggleVideo}
        />
      )}

      {/* 2. GOOGLE MEET VIEW (Initial Full Video Call UI) */}
      {viewMode === 'meet' && (
        <GoogleMeetView
          roomId={roomId}
          userId={userId}
          userName={name}
          userRole={role}
          round={1}
          isMuted={isMuted}
          isVideoOff={isVideoOff}
          isScreenSharing={isScreenSharing}
          localStream={localStream}
          remoteStream={remoteStream}
          remoteStreams={remoteStreams}
          screenStream={screenStream}
          remoteParticipants={remoteParticipants}
          chatMessages={chatMessages}
          sharedFiles={sharedFiles}
          timeLeftSeconds={timeLeftSeconds}
          isTimerRunning={isTimerRunning}
          onToggleTimer={handleToggleTimer}
          onAddFiveMinutes={handleAddFiveMinutes}
          onToggleMute={toggleMute}
          onToggleVideo={toggleVideo}
          onToggleScreenShare={toggleScreenShare}
          onSendMessage={sendChatMessage}
          onUploadFile={uploadSharedFile}
          onAccessPlayground={handleAccessPlayground}
          onLeaveCall={handleLeaveCall}
          copyRoomLink={copyRoomLink}
          getShareableLink={getShareableLink}
        />
      )}

      {/* 3. PLAYGROUND VIEW (Collaborative Canvas Whiteboard + Movable Video + Movable Code Editor) */}
      {viewMode === 'playground' && (
        <PlaygroundView
          roomId={roomId}
          userId={userId}
          userName={name}
          userRole={role}
          timeLeftSeconds={timeLeftSeconds}
          isMuted={isMuted}
          isVideoOff={isVideoOff}
          onToggleMute={toggleMute}
          onToggleVideo={toggleVideo}
          localStream={localStream}
          remoteStream={remoteStream}
          remoteStreams={remoteStreams}
          remoteParticipants={remoteParticipants}
          chatMessages={chatMessages}
          sharedFiles={sharedFiles}
          onSendMessage={sendChatMessage}
          onUploadFile={uploadSharedFile}
          // Canvas Realtime Collaboration
          canvasElements={canvasElements}
          onCanvasElementsChange={broadcastCanvasElements}
          remoteCursors={remoteCursors}
          onCursorMove={broadcastCanvasCursor}
          // Code Editor Realtime Collaboration
          code={code}
          onCodeChange={broadcastCodeChange}
          codeLanguage={codeLanguage}
          onLanguageChange={(lang) => broadcastCodeChange(code, lang)}
          remoteCodeCursor={remoteCodeCursor}
          onCodeCursorChange={broadcastCodeCursor}
          onResetCode={handleResetCode}
          sharedExecutionOutput={executionOutput}
          onBroadcastExecutionOutput={broadcastExecutionOutput}
          onBackToFullMeet={handleBackToMeet}
          copyRoomLink={copyRoomLink}
        />
      )}
    </div>
  );
};
