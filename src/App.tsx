import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/common/Navbar';
import { LoginPage } from './components/auth/LoginPage';
import { RegisterPage } from './components/auth/RegisterPage';
import { DashboardPage } from './components/dashboard/DashboardPage';
import { InterviewRoomPage } from './components/room/InterviewRoomPage';
import { LandingPage } from './components/landing/LandingPage';

// Component that checks for backward-compatible ?room= param on root '/'
const RootRoute: React.FC = () => {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const roomParam = searchParams.get('room');

  // If visiting /?room=interview-xyz, directly load the interview room session!
  if (roomParam) {
    return <InterviewRoomPage />;
  }

  return (
    <div className="min-h-screen bg-[#0e0e11] text-neutral-100 flex flex-col font-sans">
      <Navbar />
      <LandingPage />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Root: Landing Page or ?room= Room Session */}
          <Route path="/" element={<RootRoute />} />

          {/* Authentication Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Role-Based Dashboard */}
          <Route
            path="/dashboard"
            element={
              <div className="min-h-screen bg-[#0e0e11] text-neutral-100 flex flex-col font-sans">
                <Navbar />
                <DashboardPage />
              </div>
            }
          />

          {/* Dedicated Interview Session Room Routes */}
          <Route path="/room/:roomId" element={<InterviewRoomPage />} />
          <Route path="/room" element={<InterviewRoomPage />} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
