import React, { useState } from 'react';
import { SystemDesignCanvas } from '../SystemDesignCanvas';
import { FloatingVideoWidget } from './FloatingVideoWidget';
import { FloatingCodeEditor } from './FloatingCodeEditor';
import { PlaygroundDock } from './PlaygroundDock';
import { FileUploadModal } from '../meet/FileUploadModal';
import { ChatDrawer } from '../meet/ChatDrawer';
import { RoomParticipant, SharedFile, MeetingChatMessage, RemoteCursor, RemoteCodeCursor } from '../../types/meeting';
import { ParticipantRole } from '../../types/session';
import { CanvasElement, Point } from '../../types/canvas';

interface PlaygroundViewProps {
  roomId: string;
  userId?: string;
  userName: string;
  userRole: ParticipantRole;
  timeLeftSeconds: number;
  isMuted: boolean;
  isVideoOff: boolean;
  onToggleMute: () => void;
  onToggleVideo: () => void;
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  remoteStreams?: Record<string, MediaStream>;
  remoteParticipants: RoomParticipant[];
  chatMessages: MeetingChatMessage[];
  sharedFiles: SharedFile[];
  onSendMessage: (text: string) => void;
  onUploadFile: (file: File) => void;
  // Canvas Collaboration
  canvasElements: CanvasElement[];
  onCanvasElementsChange: (elements: CanvasElement[]) => void;
  remoteCursors: RemoteCursor[];
  onCursorMove: (point: Point) => void;
  // Code Editor Collaboration
  code: string;
  onCodeChange: (code: string, lang?: string) => void;
  codeLanguage: string;
  onLanguageChange: (lang: string) => void;
  remoteCodeCursor: RemoteCodeCursor | null;
  onCodeCursorChange: (lineNumber: number, column: number) => void;
  onResetCode: () => void;
  sharedExecutionOutput?: string | null;
  onBroadcastExecutionOutput?: (output: string) => void;
  onBackToFullMeet: () => void;
  copyRoomLink: () => void;
}

export const PlaygroundView: React.FC<PlaygroundViewProps> = ({
  roomId,
  userId,
  userName,
  userRole,
  timeLeftSeconds,
  isMuted,
  isVideoOff,
  onToggleMute,
  onToggleVideo,
  localStream,
  remoteStream,
  remoteStreams,
  remoteParticipants,
  chatMessages,
  sharedFiles,
  onSendMessage,
  onUploadFile,
  canvasElements,
  onCanvasElementsChange,
  remoteCursors,
  onCursorMove,
  code,
  onCodeChange,
  codeLanguage,
  onLanguageChange,
  remoteCodeCursor,
  onCodeCursorChange,
  onResetCode,
  sharedExecutionOutput,
  onBroadcastExecutionOutput,
  onBackToFullMeet,
  copyRoomLink
}) => {
  // Floating Windows State
  const [isVideoWidgetOpen, setIsVideoWidgetOpen] = useState(true);
  const [isVideoMinimized, setIsVideoMinimized] = useState(false);
  const [isCodeEditorOpen, setIsCodeEditorOpen] = useState(false);

  // Drawers & Modals
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#121212] select-none font-sans">
      {/* 1. Fullscreen Collaborative Whiteboard Canvas (Background) */}
      <div className="absolute inset-0 z-0">
        <SystemDesignCanvas
          compactMode={true}
          sharedElements={canvasElements}
          onElementsChange={onCanvasElementsChange}
          remoteCursors={remoteCursors}
          onCursorMove={onCursorMove}
        />
      </div>

      {/* 2. Top Playground Dock */}
      <PlaygroundDock
        roomId={roomId}
        userRole={userRole}
        timeLeftSeconds={timeLeftSeconds}
        isCodeEditorOpen={isCodeEditorOpen}
        onToggleCodeEditor={() => setIsCodeEditorOpen(!isCodeEditorOpen)}
        isVideoWidgetOpen={isVideoWidgetOpen}
        onToggleVideoWidget={() => setIsVideoWidgetOpen(!isVideoWidgetOpen)}
        onOpenUploads={() => setIsUploadModalOpen(true)}
        onBackToFullMeet={onBackToFullMeet}
        copyRoomLink={copyRoomLink}
        sharedFilesCount={sharedFiles.length}
        isChatOpen={isChatOpen}
        onToggleChat={() => setIsChatOpen(!isChatOpen)}
        chatMessagesCount={chatMessages.length}
      />

      {/* 3. Floating Movable Video Widget (Google Meet PiP) */}
      <FloatingVideoWidget
        isOpen={isVideoWidgetOpen}
        onClose={() => setIsVideoWidgetOpen(false)}
        isMinimized={isVideoMinimized}
        onToggleMinimize={() => setIsVideoMinimized(!isVideoMinimized)}
        onExpandToFullMeet={onBackToFullMeet}
        userName={userName}
        userRole={userRole}
        isMuted={isMuted}
        isVideoOff={isVideoOff}
        onToggleMute={onToggleMute}
        onToggleVideo={onToggleVideo}
        localStream={localStream}
        remoteStream={remoteStream}
        remoteStreams={remoteStreams}
        remoteParticipants={remoteParticipants}
      />

      {/* 4. Floating Movable Collaborative Code Editor */}
      <FloatingCodeEditor
        isOpen={isCodeEditorOpen}
        onClose={() => setIsCodeEditorOpen(false)}
        code={code}
        onCodeChange={(val) => onCodeChange(val || '', codeLanguage)}
        language={codeLanguage}
        onLanguageChange={onLanguageChange}
        onResetCode={onResetCode}
        remoteCursor={remoteCodeCursor}
        onCursorChange={onCodeCursorChange}
        currentUserId={userId}
        sharedOutput={sharedExecutionOutput}
        onBroadcastOutput={onBroadcastExecutionOutput}
      />

      {/* 5. Shared Files Modal */}
      <FileUploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        files={sharedFiles}
        onUploadFile={onUploadFile}
      />

      {/* 6. In-Call Chat Drawer */}
      <ChatDrawer
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        messages={chatMessages}
        onSendMessage={onSendMessage}
        currentUserId={userId || 'local-user'}
      />
    </div>
  );
};
