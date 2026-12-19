export type UserRole = 'candidate' | 'interviewer';

export interface CandidateDetails {
  phone?: string;
  resumeName?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
}

export interface InterviewerDetails {
  companyName: string;
  jobTitle?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarColor: string;
  candidateDetails?: CandidateDetails;
  interviewerDetails?: InterviewerDetails;
  createdAt: string;
}

export interface ScheduledInterview {
  id: string;
  roomId: string;
  title: string; // e.g. "ZS Associates BTSA Interview"
  interviewerId: string;
  interviewerName: string;
  companyName: string;
  candidateEmail: string;
  candidateName?: string;
  proposedSlots: string[]; // List of slots for the candidate to tick/select
  confirmedSlot?: string; // The slot the candidate selected
  status: 'pending_confirmation' | 'confirmed' | 'completed' | 'cancelled';
  durationMinutes: number;
  createdAt?: string;
}
