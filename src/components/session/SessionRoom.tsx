import React, { useState, useEffect } from 'react';
import { SessionHeader } from './SessionHeader';
import { VideoPanel } from './VideoPanel';
import { Workspace } from './Workspace';
import { QuestionDrawer } from './QuestionDrawer';
import { RoleSwapModal } from './RoleSwapModal';
import { FeedbackModal } from './FeedbackModal';
import { MOCK_QUESTIONS } from '../../data/mockQuestions';
import {
  Participant,
  ParticipantRole,
  SessionRound,
  SessionState,
  ChatMessage,
  RubricRatings
} from '../../types/session';

export const SessionRoom: React.FC = () => {
  // Session Configuration & State
  const [round, setRound] = useState<SessionRound>(1);
  const [userRole, setUserRole] = useState<ParticipantRole>('interviewer');
  const [sessionState, setSessionState] = useState<SessionState>('active');

  // Participants
  const userName = 'You';
  const [partner, setPartner] = useState<Participant>({
    id: 'user-partner-102',
    name: 'Alex Rivera',
    role: 'candidate',
    isMuted: false,
    isVideoOff: false,
    isScreenSharing: false,
    pingMs: 28
  });

  // Current Active Question (Round 1 = LRU Cache, Round 2 = System Design URL Shortener)
  const currentQuestion = round === 1 ? MOCK_QUESTIONS[0] : MOCK_QUESTIONS[1];
  const nextQuestion = round === 1 ? MOCK_QUESTIONS[1] : MOCK_QUESTIONS[0];

  // Code Editor Buffer & Language
  const [language, setLanguage] = useState<string>('python');
  const [code, setCode] = useState<string>(
    currentQuestion.starterCode?.[language] || '# Write your solution here'
  );

  // Update starter code when language or question changes
  const handleLanguageChange = (newLang: string) => {
    setLanguage(newLang);
    if (currentQuestion.starterCode?.[newLang]) {
      setCode(currentQuestion.starterCode[newLang]);
    }
  };

  const handleResetCode = () => {
    if (currentQuestion.starterCode?.[language]) {
      setCode(currentQuestion.starterCode[language]);
    }
  };

  // Timer: 45:00 countdown
  const [timeLeftSeconds, setTimeLeftSeconds] = useState<number>(45 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(true);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    if (isTimerRunning && timeLeftSeconds > 0) {
      interval = setInterval(() => {
        setTimeLeftSeconds((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning, timeLeftSeconds]);

  const handleToggleTimer = () => {
    setIsTimerRunning(!isTimerRunning);
  };

  const handleAddFiveMinutes = () => {
    setTimeLeftSeconds((prev) => prev + 5 * 60);
  };

  // Question & Hints Drawer
  const [isQuestionDrawerOpen, setIsQuestionDrawerOpen] = useState<boolean>(true);

  // In-Call Chat
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'sys-1',
      senderId: 'sys',
      senderName: 'Vervu System',
      senderRole: 'interviewer',
      text: 'Session room opened! Round 1 has started. Take turns discussing constraints before coding.',
      timestamp: '18:45',
      isSystem: true
    },
    {
      id: 'msg-1',
      senderId: 'partner-1',
      senderName: 'Alex Rivera',
      senderRole: 'candidate',
      text: 'Hi! Ready to begin. Can I clarify the capacity constraints first?',
      timestamp: '18:46'
    }
  ]);

  const handleSendMessage = (text: string) => {
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      senderId: 'self',
      senderName: userName,
      senderRole: userRole,
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setChatMessages((prev) => [...prev, newMsg]);

    // Simulate partner response if asked
    if (text.toLowerCase().includes('hello') || text.toLowerCase().includes('test')) {
      setTimeout(() => {
        setChatMessages((prev) => [
          ...prev,
          {
            id: `msg-resp-${Date.now()}`,
            senderId: 'partner-1',
            senderName: 'Alex Rivera',
            senderRole: partner.role,
            text: 'Sounds great! I can hear you clearly.',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      }, 1000);
    }
  };

  // Interviewer Private Notes & Rubric
  const [interviewerNotes, setInterviewerNotes] = useState<string>('');
  const [rubricScores, setRubricScores] = useState({
    problemSolving: 4,
    communication: 4,
    technicalQuality: 4,
    speedAndVerification: 3
  });

  const handleChangeRubricScore = (key: string, value: number) => {
    setRubricScores((prev) => ({ ...prev, [key]: value }));
  };

  // Modals
  const [isRoleSwapModalOpen, setIsRoleSwapModalOpen] = useState(false);
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);

  // Trigger Role Swap (from Round 1 to Round 2)
  const handleTriggerRoleSwap = () => {
    if (round === 1) {
      setIsRoleSwapModalOpen(true);
    } else {
      setIsFeedbackModalOpen(true);
    }
  };

  // Confirm Swap to Round 2
  const handleConfirmSwap = () => {
    setIsRoleSwapModalOpen(false);
    const prevRole = userRole;
    const newRole: ParticipantRole = prevRole === 'interviewer' ? 'candidate' : 'interviewer';

    setRound(2);
    setUserRole(newRole);
    setPartner((prev) => ({
      ...prev,
      role: prevRole
    }));

    // Reset timer to 45:00
    setTimeLeftSeconds(45 * 60);
    setIsTimerRunning(true);

    // Switch to Question 2 starter code
    const q2 = MOCK_QUESTIONS[1];
    if (q2.starterCode?.[language]) {
      setCode(q2.starterCode[language]);
    } else {
      setCode('# Round 2: System Architecture / Design Notes');
    }

    // Reset notes
    setInterviewerNotes('');
  };

  const handleFeedbackSubmit = (ratings: RubricRatings) => {
    setSessionState('ended');
  };

  return (
    <div className="w-screen h-screen flex flex-col bg-[#0f0f10] text-neutral-100 overflow-hidden select-none font-sans">
      {/* 1. Header Bar */}
      <SessionHeader
        round={round}
        userRole={userRole}
        partnerName={partner.name}
        sessionState={sessionState}
        timeLeftSeconds={timeLeftSeconds}
        isTimerRunning={isTimerRunning}
        onToggleTimer={handleToggleTimer}
        onAddFiveMinutes={handleAddFiveMinutes}
        onTriggerRoleSwap={handleTriggerRoleSwap}
        onLeaveSession={() => setIsLeaveModalOpen(true)}
        onToggleQuestionDrawer={() => setIsQuestionDrawerOpen(!isQuestionDrawerOpen)}
        isQuestionDrawerOpen={isQuestionDrawerOpen}
      />

      {/* 2. Main Workspace Layout */}
      <div className="flex-1 min-h-0 flex relative overflow-hidden">
        {/* Left: Video Streams + Chat + Private Rubric Notes */}
        <VideoPanel
          userRole={userRole}
          userName={userName}
          partner={partner}
          chatMessages={chatMessages}
          onSendMessage={handleSendMessage}
          interviewerNotes={interviewerNotes}
          onChangeInterviewerNotes={setInterviewerNotes}
          rubricScores={rubricScores}
          onChangeRubricScore={handleChangeRubricScore}
        />

        {/* Center: The Multi-tab Workspace (Code Editor, SystemDesignCanvas, Problem Tab, Split View) */}
        <Workspace
          question={currentQuestion}
          userRole={userRole}
          code={code}
          onCodeChange={(val) => setCode(val || '')}
          language={language}
          onLanguageChange={handleLanguageChange}
          onResetCode={handleResetCode}
        />

        {/* Right Drawer: Active Question Details + Interviewer Hidden Hints & Rubric Guide */}
        <QuestionDrawer
          question={currentQuestion}
          userRole={userRole}
          isOpen={isQuestionDrawerOpen}
          onClose={() => setIsQuestionDrawerOpen(false)}
        />
      </div>

      {/* 3. Role Swap Modal */}
      <RoleSwapModal
        isOpen={isRoleSwapModalOpen}
        previousRole={userRole}
        newRole={userRole === 'interviewer' ? 'candidate' : 'interviewer'}
        partnerName={partner.name}
        nextQuestionTitle={nextQuestion.title}
        onConfirmSwap={handleConfirmSwap}
      />

      {/* 4. Feedback & Wrap-up Modal */}
      <FeedbackModal
        isOpen={isFeedbackModalOpen}
        partnerName={partner.name}
        onSubmitFeedback={handleFeedbackSubmit}
        onClose={() => setIsFeedbackModalOpen(false)}
      />

      {/* 5. Leave Session Confirmation Modal */}
      {isLeaveModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-sm w-full bg-neutral-900 border border-neutral-800 rounded-2xl p-5 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-white">Leave this session?</h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Leaving before both rounds are finished will end the session for your partner. Are you sure you want to exit?
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setIsLeaveModalOpen(false)}
                className="px-3.5 py-1.5 rounded-lg text-xs text-neutral-300 hover:bg-neutral-800 transition"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setIsLeaveModalOpen(false);
                  window.location.reload();
                }}
                className="px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow transition"
              >
                Exit Session
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
