import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Sparkles, Brain } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';

import { DatabaseErrorScreen } from './components/DatabaseErrorScreen';
import { ErrorBoundary } from './components/ErrorBoundary';

// Pages
import { LandingPage } from './pages/LandingPage';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { ForgotPassword } from './pages/ForgotPassword';
import { AuthCallback } from './pages/AuthCallback';

// Workspace Dashboard Components
import { DashboardLayout } from './components/DashboardLayout';
import { DashboardOverview } from './pages/DashboardOverview';
import { JobManagement } from './pages/JobManagement';
import { ResumeScreening } from './pages/ResumeScreening';
import { CandidateComparison } from './pages/CandidateComparison';
import { CandidateProfile } from './pages/CandidateProfile';
import { Reports } from './pages/Reports';
import { Settings } from './pages/Settings';

// Authentication Guard
const ProtectedRoute = ({ children }) => {
  const { currentUser, authLoading } = useApp();

  if (authLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#0B0F19] text-gray-400 gap-4">
        <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-white shadow-[0_0_20px_rgba(168,85,247,0.4)] border border-white/10 overflow-hidden group p-0.5 animate-pulse">
          <img src="/logo.jpg" alt="TalentScan AI Logo" className="w-full h-full object-contain rounded-lg relative z-10" />
        </div>
        <h3 className="text-white font-bold text-md">Verifying Session...</h3>
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Toast Overlay
const ToastOverlay = () => {
  const { toasts } = useApp();
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-sm pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`p-4 rounded-xl border shadow-xl flex items-center gap-3 text-xs font-semibold animate-fade-in pointer-events-auto ${
            toast.type === 'success' ? 'bg-green-950/90 border-green-500/30 text-green-300' :
            toast.type === 'warning' ? 'bg-yellow-950/90 border-yellow-500/30 text-yellow-300' :
            toast.type === 'error' ? 'bg-red-950/90 border-red-500/30 text-red-300' :
            'bg-gray-900/90 border-gray-800 text-gray-200'
          }`}
        >
          {toast.message}
        </div>
      ))}
    </div>
  );
};

function AppContentInner() {
  const { dbConnectionError, refreshDatabase, authLoading } = useApp();
  const location = useLocation();
  const publicRoutes = ['/', '/login', '/register', '/forgot-password'];
  const isPublicRoute = publicRoutes.includes(location.pathname);

  if (authLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#070A13] text-gray-400 gap-5 relative overflow-hidden">
        <div className="absolute top-[40%] left-[50%] -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-purple-600/10 blur-[100px] pointer-events-none" />
        <div className="flex flex-col items-center relative z-10">
          <div className="relative flex items-center justify-center w-16 h-16 rounded-2xl bg-white shadow-[0_0_30px_rgba(168,85,247,0.5)] border border-white/10 overflow-hidden group p-1 mb-6 animate-pulse">
            <img src="/logo.jpg" alt="TalentScan AI Logo" className="w-full h-full object-contain rounded-xl relative z-10" />
          </div>
          <h2 className="text-white font-black text-xl tracking-wide flex items-center gap-1.5">
            TalentScan<span className="text-purple-400 font-bold">AI</span>
          </h2>
          <div className="w-40 h-1 bg-[#171D34] rounded-full mt-4 overflow-hidden relative">
            <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-purple-500 via-indigo-500 to-cyan-400 rounded-full w-full animate-progress" />
          </div>
          <p className="text-gray-500 text-xs mt-3 tracking-wider font-semibold uppercase">Initializing Workspace</p>
        </div>
      </div>
    );
  }

  if (dbConnectionError && !isPublicRoute) {
    return <DatabaseErrorScreen error={dbConnectionError} onRetry={refreshDatabase} />;
  }

  return (
    <>
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* OAuth Callback — handles Google redirect token exchange */}
        <Route path="/auth/callback" element={<AuthCallback />} />

        {/* Protected Dashboard */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardOverview />} />
          <Route path="jobs" element={<JobManagement />} />
          <Route path="screener" element={<ResumeScreening />} />
          <Route path="compare" element={<CandidateComparison />} />
          <Route path="candidates/:id" element={<CandidateProfile />} />
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastOverlay />
    </>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <Router>
          <AppContentInner />
        </Router>
      </AppProvider>
    </ErrorBoundary>
  );
}

export default App;
