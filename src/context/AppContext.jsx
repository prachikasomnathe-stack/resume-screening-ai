import React, { createContext, useContext, useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { supabase, isSupabaseConnected } from '../lib/supabaseClient';
import {
  getCurrentUser,
  signIn,
  signInWithGoogle,
  signUp,
  signOut,
  resetPassword,
  updatePassword,
  onAuthStateChange
} from '../services/auth';
import {
  getJobs,
  addJob,
  updateJob,
  deleteJob,
  getCandidatesWithApplications,
  getCandidateDetails,
  addCandidateAndApplication,
  updateApplicationStatus,
  deleteCandidate,
  getInterviews,
  scheduleInterview,
  getNotifications,
  markNotificationRead,
  clearNotifications,
  getActivityLogs,
  getAnalytics,
  uploadResumeFile
} from '../services/db';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Database States
  const [jobs, setJobs] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [analytics, setAnalytics] = useState(null);

  // App-wide loaders & alerts
  const [dbLoading, setDbLoading] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [dbConnectionError, setDbConnectionError] = useState(null);

  const bootstrapCalledRef = useRef(false);
  const realtimeRefreshTimerRef = useRef(null);



  // ----------------------------------------------------------------
  // Toast Helpers
  // ----------------------------------------------------------------
  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => { setToasts(prev => prev.filter(t => t.id !== id)); }, 4000);
  }, []);

  // ----------------------------------------------------------------
  // Database Connection Validation
  // Only runs when we have a live authenticated session.
  // Uses a real SELECT so RLS can pass with the user's JWT.
  // ----------------------------------------------------------------
  const checkDatabaseConnectionAndTables = useCallback(async (signal) => {
    if (!isSupabaseConnected() || !supabase) {
      return {
        errorType: 'CONNECTION_MISSING',
        message: 'Supabase URL and API Key are not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.'
      };
    }
    if (signal?.aborted) return null;
    try {
      // Verify tables exist by querying one row from each.
      // This runs with the authenticated user's JWT, so RLS will pass.
      const tablesToCheck = [
        'jobs', 'profiles', 'candidates', 'applications',
        'resumes', 'notifications', 'activity_logs', 'interviews'
      ];
      for (const table of tablesToCheck) {
        if (signal?.aborted) return null;
        // Querying for 'id' fails on tables like 'resumes' which use 'application_id'.
        // Instead, use a lightweight head request to verify table existence.
        const { error } = await supabase.from(table).select('*', { count: 'exact', head: true });
        if (error) {
          // 42P01 = undefined_table (schema not initialized)
          if (
            error.code === '42P01' ||
            error.message?.includes('does not exist') ||
            error.message?.includes('relation') ||
            error.message?.includes('schema cache')
          ) {
            return {
              errorType: 'SCHEMA_UNINITIALIZED',
              message: `Required table "${table}" does not exist. Please run the database setup script in your Supabase SQL Editor.`
            };
          }
          // Any other Supabase/Postgres error
          throw error;
        }
      }
      return null; // all tables OK
    } catch (e) {
      if (signal?.aborted) return null;
      console.error('[DB] Validation error:', e);
      return {
        errorType: 'CONNECTION_ERROR',
        message: e.message || 'Unable to connect to the Supabase database.'
      };
    }
  }, []);

  // ----------------------------------------------------------------
  // Load all DB entities
  // ----------------------------------------------------------------
  const loadAllData = useCallback(async (signal) => {
    if (signal?.aborted) return;
    try {
      const [j, c, i, n, l, a] = await Promise.all([
        getJobs(),
        getCandidatesWithApplications(),
        getInterviews(),
        getNotifications(),
        getActivityLogs(),
        getAnalytics()
      ]);
      if (signal?.aborted) return;
      setJobs(j || []);
      setCandidates(c || []);
      setInterviews(i || []);
      setNotifications(n || []);
      setActivityLogs(l || []);
      setAnalytics(a || null);
    } catch (e) {
      if (signal?.aborted) return;
      console.error('[DB] Error loading data:', e);
      addToast('Error loading some dashboard data.', 'error');
    }
  }, [addToast]);

  // ----------------------------------------------------------------
  // Full refresh (validate + load)
  // ----------------------------------------------------------------
  const refreshDatabase = useCallback(async (signal) => {
    if (signal?.aborted) return;
    setDbLoading(true);

    const dbErr = await checkDatabaseConnectionAndTables(signal);
    if (dbErr) {
      if (signal?.aborted) return;
      setDbConnectionError(dbErr);
      setDbLoading(false);
      return;
    }
    if (signal?.aborted) return;
    setDbConnectionError(null);

    await loadAllData(signal);

    if (!signal?.aborted) setDbLoading(false);
  }, [checkDatabaseConnectionAndTables, loadAllData]);

  // ----------------------------------------------------------------
  // Bootstrap — runs once on mount.
  // Uses the LIVE Supabase session (async), not stale localStorage.
  // ----------------------------------------------------------------
  useEffect(() => {
    if (bootstrapCalledRef.current) return;
    bootstrapCalledRef.current = true;

    const controller = new AbortController();
    const { signal } = controller;

    const bootstrapApp = async () => {
      try {
        // Ask Supabase for the current session (handles token refresh automatically)
        const user = await getCurrentUser();

        if (!user) {
          // Not logged in — unblock UI immediately so public pages render
          if (!signal.aborted) setAuthLoading(false);
          return;
        }

        if (!signal.aborted) setCurrentUser(user);

        // Validate DB tables now that we have a JWT
        const dbErr = await checkDatabaseConnectionAndTables(signal);
        if (dbErr) {
          if (!signal.aborted) {
            setDbConnectionError(dbErr);
            setAuthLoading(false);
          }
          return;
        }

        if (!signal.aborted) setDbConnectionError(null);
        await loadAllData(signal);

      } catch (err) {
        console.error('[Bootstrap] Failure:', err);
        if (!signal.aborted) addToast('Startup initialization failed.', 'error');
      } finally {
        if (!signal.aborted) setAuthLoading(false);
      }
    };

    bootstrapApp();
    return () => {
      controller.abort();
      bootstrapCalledRef.current = false;
    };
  }, [checkDatabaseConnectionAndTables, loadAllData, addToast]);

  // ----------------------------------------------------------------
  // Supabase Auth State Change listener
  // Handles: Google OAuth redirects, token refresh, sign-out.
  // ----------------------------------------------------------------
  useEffect(() => {
    const unsubscribe = onAuthStateChange(async (user) => {
      if (user) {
        setCurrentUser(user);
        // Refresh data for newly signed-in users
        if (!authLoading) {
          const controller = new AbortController();
          refreshDatabase(controller.signal);
        }
      } else {
        setCurrentUser(null);
        setJobs([]);
        setCandidates([]);
        setInterviews([]);
        setNotifications([]);
        setActivityLogs([]);
        setAnalytics(null);
        setDbConnectionError(null);
      }
    });
    return unsubscribe;
  }, [authLoading, refreshDatabase]);

  // ----------------------------------------------------------------
  // Supabase Realtime: listen to all public table changes
  // ----------------------------------------------------------------
  useEffect(() => {
    if (!currentUser || !supabase || dbConnectionError) return;

    const scheduleRealtimeRefresh = (payload) => {
      console.info('[Realtime] Database change received:', payload.table, payload.eventType);
      if (realtimeRefreshTimerRef.current) clearTimeout(realtimeRefreshTimerRef.current);
      realtimeRefreshTimerRef.current = setTimeout(() => {
        loadAllData().catch((error) => {
          console.error('[Realtime] Refresh failed:', error);
          addToast('Realtime refresh failed. Please retry the dashboard.', 'error');
        });
      }, 350);
    };

    const channel = supabase.channel('realtime-all-tables')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public' },
        scheduleRealtimeRefresh
      )
      .subscribe((status) => {
        console.info('[Realtime] Channel status:', status);
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          addToast('Realtime connection issue. Data can still be refreshed manually.', 'warning');
        }
      });

    return () => {
      if (realtimeRefreshTimerRef.current) clearTimeout(realtimeRefreshTimerRef.current);
      realtimeRefreshTimerRef.current = null;
      supabase.removeChannel(channel);
    };
  }, [currentUser, dbConnectionError, loadAllData, addToast]);

  // ----------------------------------------------------------------
  // Auth Operations
  // ----------------------------------------------------------------
  const handleLogin = useCallback(async (email, password) => {
    setAuthLoading(true);
    try {
      const res = await signIn(email, password);
      setCurrentUser(res.user);
      addToast(`Welcome back, ${res.user.full_name || email}!`, 'success');
      // Trigger data load after successful login
      const controller = new AbortController();
      await refreshDatabase(controller.signal);
      return { success: true };
    } catch (e) {
      addToast(e.message || 'Login failed.', 'error');
      return { success: false, error: e.message };
    } finally {
      setAuthLoading(false);
    }
  }, [addToast, refreshDatabase]);

  const handleRegister = useCallback(async (email, password, fullName, role = 'Recruiter') => {
    setAuthLoading(true);
    try {
      const res = await signUp(email, password, fullName, role);

      if (res.user && res.session) {
        setCurrentUser(res.user);
        addToast(`Welcome, ${fullName}! Account created successfully.`, 'success');
        const controller = new AbortController();
        await refreshDatabase(controller.signal);
      } else if (res.user && !res.session) {
        addToast('✉️ Check your email! A confirmation link has been sent to ' + email, 'info');
      } else {
        addToast('Check your email to confirm your account.', 'info');
      }
      return { success: true, needsConfirmation: !res.session };
    } catch (e) {
      addToast(e.message || 'Registration failed.', 'error');
      return { success: false, error: e.message };
    } finally {
      setAuthLoading(false);
    }
  }, [addToast, refreshDatabase]);

  const handleGoogleLogin = useCallback(async () => {
    try {
      await signInWithGoogle();
      // the redirect will happen via OAuth provider, AuthCallback will handle the response
      return { success: true };
    } catch (e) {
      addToast(e.message || 'Google Login failed.', 'error');
      return { success: false, error: e.message };
    }
  }, [addToast]);

  const handleLogout = useCallback(async () => {
    setAuthLoading(true);
    try {
      await signOut();
      setCurrentUser(null);
      setJobs([]);
      setCandidates([]);
      setInterviews([]);
      setNotifications([]);
      setActivityLogs([]);
      setAnalytics(null);
      setDbConnectionError(null);
      addToast('Successfully signed out.', 'info');
    } catch (e) {
      addToast('Error logging out.', 'error');
    } finally {
      setAuthLoading(false);
    }
  }, [addToast]);

  const handleResetPassword = useCallback(async (email) => {
    try {
      await resetPassword(email);
      addToast('Password reset link sent.', 'success');
      return { success: true };
    } catch (e) {
      addToast(e.message || 'Failed to send reset link.', 'error');
      return { success: false };
    }
  }, [addToast]);

  const handleUpdatePassword = useCallback(async (newPassword) => {
    try {
      await updatePassword(newPassword);
      addToast('Password updated.', 'success');
      return { success: true };
    } catch (e) {
      addToast(e.message || 'Failed to update password.', 'error');
      return { success: false };
    }
  }, [addToast]);

  // ----------------------------------------------------------------
  // Job Actions
  // ----------------------------------------------------------------
  const handleCreateJob = useCallback(async (jobData) => {
    try {
      const res = await addJob(jobData);
      setJobs(prev => [res, ...prev]);
      addToast(`Job "${res.title}" created.`, 'success');
      return res;
    } catch (e) { addToast('Failed to create job: ' + e.message, 'error'); }
  }, [addToast]);

  const handleUpdateJob = useCallback(async (id, jobData) => {
    try {
      const res = await updateJob(id, jobData);
      setJobs(prev => prev.map(j => j.id === id ? res : j));
      addToast('Job updated.', 'success');
      return res;
    } catch (e) { addToast('Failed to update job: ' + e.message, 'error'); }
  }, [addToast]);

  const handleDeleteJob = useCallback(async (id) => {
    try {
      await deleteJob(id);
      setJobs(prev => prev.filter(j => j.id !== id));
      addToast('Job deleted.', 'warning');
    } catch (e) { addToast('Failed to delete job: ' + e.message, 'error'); }
  }, [addToast]);

  // ----------------------------------------------------------------
  // Candidate / Resume Actions
  // ----------------------------------------------------------------
  const handleProcessScreening = useCallback(async (candData, appData, resumeData) => {
    try {

      const res = await addCandidateAndApplication(candData, appData, resumeData);
      addToast(`Screening complete for ${res.name}!`, 'success');
      // Refresh data after new candidate added
      const controller = new AbortController();
      refreshDatabase(controller.signal);
      return res;
    } catch (e) {
      addToast('Failed to save screening: ' + e.message, 'error');
      throw e;
    }
  }, [addToast, refreshDatabase]);

  const handleUpdateStatus = useCallback(async (appId, status) => {
    try {
      await updateApplicationStatus(appId, status);
      addToast(`Status updated to: ${status}`, 'success');
    } catch (e) { addToast('Failed to update status: ' + e.message, 'error'); }
  }, [addToast]);

  const handleDeleteCandidate = useCallback(async (candId) => {
    try {
      await deleteCandidate(candId);
      setCandidates(prev => prev.filter(c => c.id !== candId));
      addToast('Candidate removed.', 'warning');
    } catch (e) { addToast('Failed to remove candidate: ' + e.message, 'error'); }
  }, [addToast]);

  // ----------------------------------------------------------------
  // Interview Actions
  // ----------------------------------------------------------------
  const handleScheduleInterview = useCallback(async (meetingData) => {
    try {
      const res = await scheduleInterview(meetingData);
      setInterviews(prev => [...prev, res]);
      addToast('Interview scheduled.', 'success');
      return res;
    } catch (e) { addToast('Failed to schedule interview: ' + e.message, 'error'); }
  }, [addToast]);

  // ----------------------------------------------------------------
  // Notification Actions
  // ----------------------------------------------------------------
  const handleMarkNotificationRead = useCallback(async (id) => {
    try {
      await markNotificationRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    } catch {}
  }, []);

  const handleClearNotifications = useCallback(async () => {
    try {
      await clearNotifications();
      setNotifications(prev => prev.filter(n => !n.read));
      addToast('Cleared read notifications.', 'info');
    } catch {}
  }, [addToast]);

  // ----------------------------------------------------------------
  // Provider value
  // ----------------------------------------------------------------
  const providerValue = useMemo(() => ({
    currentUser,
    authLoading,
    jobs,
    candidates,
    interviews,
    notifications,
    activityLogs,
    analytics,
    dbLoading,
    toasts,
    dbConnectionError,
    isSupabaseConnected: isSupabaseConnected(),
    addToast,
    refreshDatabase,
    login: handleLogin,
    register: handleRegister,
    loginWithGoogle: handleGoogleLogin,
    logout: handleLogout,
    resetPassword: handleResetPassword,
    updatePassword: handleUpdatePassword,
    createJob: handleCreateJob,
    updateJob: handleUpdateJob,
    deleteJob: handleDeleteJob,
    processScreening: handleProcessScreening,
    updateStatus: handleUpdateStatus,
    deleteCandidate: handleDeleteCandidate,
    scheduleInterview: handleScheduleInterview,
    markNotificationRead: handleMarkNotificationRead,
    clearNotifications: handleClearNotifications,
    uploadResumeFile
  }), [
    currentUser, authLoading, jobs, candidates, interviews, notifications,
    activityLogs, analytics, dbLoading, toasts, dbConnectionError,
    addToast, refreshDatabase, handleLogin, handleRegister, handleGoogleLogin,
    handleLogout, handleResetPassword, handleUpdatePassword, handleCreateJob,
    handleUpdateJob, handleDeleteJob, handleProcessScreening, handleUpdateStatus,
    handleDeleteCandidate, handleScheduleInterview, handleMarkNotificationRead,
    handleClearNotifications
  ]);

  return (
    <AppContext.Provider value={providerValue}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
