import { ParticipantRole } from './session';

export interface RoomParticipant {
  id: string;
  name: string;
  role: ParticipantRole;
  isLocal: boolean;
  isMuted: boolean;
  isVideoOff: boolean;
  isScreenSharing: boolean;
  pingMs: number;
  avatarColor?: string;
  stream?: MediaStream | null;
}

export interface RemoteCursor {
  userId: string;
  userName: string;
  color: string;
  x: number;
  y: number;
  lastUpdated: number;
}

export interface RemoteCodeCursor {
  userId: string;
  userName: string;
  color: string;
  lineNumber: number;
  column: number;
}

export interface SharedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  uploadedBy: string;
  uploadedAt: string;
  dataUrl?: string;
}

export interface MeetingChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: ParticipantRole;
  text: string;
  timestamp: string;
  isSystem?: boolean;
}

export type AppViewMode = 'lobby' | 'meet' | 'playground';

export interface FloatingWindowState {
  isOpen: boolean;
  isMinimized: boolean;
  x: number;
  y: number;
  width?: number;
  height?: number;
}
