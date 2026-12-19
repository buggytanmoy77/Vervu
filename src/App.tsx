import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/common/Navbar';
import { LoginPage } from './components/auth/LoginPage';
import { RegisterPage } from './components/auth/RegisterPage';
import { DashboardPage } from './components/dashboard/DashboardPage';
import { LandingPage } from './components/landing/LandingPage';
import { SystemDesignCanvas } from './components/SystemDesignCanvas';

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              <div className="min-h-screen bg-[#0e0e11] text-neutral-100 flex flex-col font-sans">
                <Navbar />
                <LandingPage />
              </div>
            }
          />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/dashboard"
            element={
              <div className="min-h-screen bg-[#0e0e11] text-neutral-100 flex flex-col font-sans">
                <Navbar />
                <DashboardPage />
              </div>
            }
          />
          <Route
            path="/room/:roomId"
            element={
              <div className="w-screen h-screen bg-[#121212] text-slate-100 overflow-hidden">
                <SystemDesignCanvas />
              </div>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
