import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, UserRole, ScheduledInterview, CandidateDetails, InterviewerDetails } from '../types/auth';

interface RegisterData {
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  candidateDetails?: CandidateDetails;
  interviewerDetails?: InterviewerDetails;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password?: string) => Promise<boolean>;
  register: (data: RegisterData) => Promise<User>;
  logout: () => void;
  interviews: ScheduledInterview[];
  scheduleInterview: (data: {
    title: string;
    candidateName: string;
    candidateEmail: string;
    proposedSlots: string[];
    durationMinutes?: number;
  }) => ScheduledInterview;
  confirmInterviewSlot: (interviewId: string, selectedSlot: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem('vervu_current_user');
      if (saved) return JSON.parse(saved);
    } catch {}
    return null;
  });

  const [isLoading, setIsLoading] = useState(false);

  const [interviews, setInterviews] = useState<ScheduledInterview[]>(() => {
    try {
      const saved = localStorage.getItem('vervu_interviews_list');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  });

  // Sync interviews to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('vervu_interviews_list', JSON.stringify(interviews));
    } catch {}
  }, [interviews]);

  // Sync current user to localStorage
  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem('vervu_current_user', JSON.stringify(user));
      } else {
        localStorage.removeItem('vervu_current_user');
      }
    } catch {}
  }, [user]);

  const login = useCallback(async (email: string, _password?: string): Promise<boolean> => {
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 200));

    const cleanEmail = email.trim().toLowerCase();

    // Check if user was previously registered in local storage
    try {
      const usersStr = localStorage.getItem('vervu_registered_users');
      if (usersStr) {
        const registeredUsers: User[] = JSON.parse(usersStr);
        const existing = registeredUsers.find((u) => u.email.toLowerCase() === cleanEmail);
        if (existing) {
          setUser(existing);
          setIsLoading(false);
          return true;
        }
      }
    } catch {}

    // Fallback: create a basic candidate session if not found in registered database
    const displayName = cleanEmail.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    const fallbackUser: User = {
      id: `usr-${Date.now().toString(36)}`,
      name: displayName || 'User',
      email: cleanEmail,
      role: 'candidate',
      avatarColor: '#6366f1',
      createdAt: new Date().toISOString()
    };

    setUser(fallbackUser);
    setIsLoading(false);
    return true;
  }, []);

  const register = useCallback(async (data: RegisterData): Promise<User> => {
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 250));

    const newUser: User = {
      id: `usr-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 5)}`,
      name: data.name.trim(),
      email: data.email.trim().toLowerCase(),
      role: data.role,
      avatarColor: data.role === 'interviewer' ? '#10b981' : '#6366f1',
      candidateDetails: data.role === 'candidate' ? data.candidateDetails : undefined,
      interviewerDetails: data.role === 'interviewer' ? data.interviewerDetails : undefined,
      createdAt: new Date().toISOString()
    };

    // Store in registered users directory
    try {
      const usersStr = localStorage.getItem('vervu_registered_users');
      const registeredUsers: User[] = usersStr ? JSON.parse(usersStr) : [];
      const filtered = registeredUsers.filter((u) => u.email.toLowerCase() !== newUser.email.toLowerCase());
      localStorage.setItem('vervu_registered_users', JSON.stringify([...filtered, newUser]));
    } catch {}

    setUser(newUser);
    setIsLoading(false);
    return newUser;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  // Interviewer schedules a round -> sends invitation to candidate with proposed slots
  const scheduleInterview = useCallback(
    (data: {
      title: string;
      candidateName: string;
      candidateEmail: string;
      proposedSlots: string[];
      durationMinutes?: number;
    }): ScheduledInterview => {
      const roomSlug = `interview-${Math.random().toString(36).substring(2, 8)}`;
      const newInterview: ScheduledInterview = {
        id: `int-${Date.now()}`,
        roomId: roomSlug,
        title: data.title.trim() || 'Technical Interview Session',
        candidateName: data.candidateName.trim() || 'Candidate',
        candidateEmail: data.candidateEmail.trim().toLowerCase(),
        interviewerId: user?.id || 'usr-interviewer',
        interviewerName: user?.name || 'Interviewer',
        companyName: user?.interviewerDetails?.companyName || 'Interviewer Company',
        proposedSlots: data.proposedSlots.filter((s) => s.trim().length > 0),
        status: 'pending_confirmation',
        durationMinutes: data.durationMinutes || 45,
        createdAt: new Date().toISOString()
      };

      setInterviews((prev) => [newInterview, ...prev]);
      return newInterview;
    },
    [user]
  );

  // Candidate ticks/confirms the slot
  const confirmInterviewSlot = useCallback((interviewId: string, selectedSlot: string) => {
    setInterviews((prev) =>
      prev.map((item) => {
        if (item.id === interviewId) {
          return {
            ...item,
            confirmedSlot: selectedSlot,
            status: 'confirmed'
          };
        }
        return item;
      })
    );
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        register,
        logout,
        interviews,
        scheduleInterview,
        confirmInterviewSlot
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
