export type ParticipantRole = 'interviewer' | 'candidate';

export type SessionRound = 1 | 2;

export type SessionState = 'active' | 'swapping' | 'feedback' | 'ended';

export type InterviewType = 'coding' | 'system_design' | 'both';

export interface Participant {
  id: string;
  name: string;
  avatarUrl?: string;
  role: ParticipantRole;
  isMuted: boolean;
  isVideoOff: boolean;
  isScreenSharing: boolean;
  pingMs: number;
}

export interface QuestionExample {
  input: string;
  output: string;
  explanation?: string;
}

export interface InterviewerGuide {
  approachSummary: string;
  clarifyingQuestions: { q: string; a: string }[];
  progressiveHints: string[];
  optimalComplexity: {
    time: string;
    space: string;
  };
  rubricFocus: string[];
}

export interface InterviewQuestion {
  id: string;
  title: string;
  type: 'coding' | 'system_design';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  category: string;
  estimatedTimeMins: number;
  description: string;
  examples?: QuestionExample[];
  constraints?: string[];
  systemRequirements?: {
    functional: string[];
    nonFunctional: string[];
    scaleEstimations?: string[];
  };
  starterCode?: Record<string, string>;
  interviewerGuide: InterviewerGuide;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: ParticipantRole;
  text: string;
  timestamp: string;
  isSystem?: boolean;
}

export interface RubricRatings {
  problemSolving: number; // 1 - 5
  communication: number; // 1 - 5
  technicalQuality: number; // 1 - 5 (Code Quality or Architecture Depth)
  speedAndVerification: number; // 1 - 5
  positiveFeedback: string;
  improvementFeedback: string;
  wouldRecommendHire: 'yes' | 'leaning_yes' | 'leaning_no' | 'no';
}
