import { supabase, isSupabaseConnected } from '../lib/supabaseClient';

const checkConnection = () => {
  if (!isSupabaseConnected() || !supabase) {
    throw new Error('Supabase is not configured. Please check your environment variables.');
  }
};

/** Safely logs activity — never throws even if table missing */
const safeLog = async (action, target_type, target_name) => {
  try {
    const { addActivityLog } = await import('./db');
    await addActivityLog(action, target_type, target_name);
  } catch (e) {
    // Production safe silent failure for activity logging
  }
};

export const signUp = async (email, password, fullName, role = 'Recruiter') => {
  checkConnection();

  if (!email || !password) {
    throw new Error('Email and password are required for registration.');
  }

  try {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName,
          role
        }
      }
    });

    if (error) {
      const msg = error.message || '';
      if (msg.includes('weak_password') || msg.toLowerCase().includes('password is known to be weak')) {
        throw new Error('Your password is too weak. Please choose a stronger password.');
      }
      if (msg.includes('already registered')) {
        throw new Error('An account already exists with this email.');
      }
      if (msg.includes('Failed to fetch') || msg.includes('NetworkError')) {
        throw new Error('Failed to connect to Supabase. The project may be deleted, paused, or the URL in .env is incorrect.');
      }
      throw new Error(msg || 'Registration failed. Please try again.');
    }

    if (!data?.user) {
      // Supabase returns user: null when the email is already registered (to prevent enumeration).
      throw new Error('An account already exists with this email.');
    }

    // Profile creation is now handled automatically by the Supabase database trigger
    // (see migration_v3_profiles_and_triggers.sql). No frontend insert needed.
    
    if (data?.user) {
      await safeLog('User Signed Up', 'System', email.trim());
    }
    
    return data;
  } catch (err) {
    throw err;
  }
};

export const signIn = async (email, password) => {
  checkConnection();

  if (!email || !password) {
    throw new Error('Email and password are required to sign in.');
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password
    });
    
    if (error) {
      const msg = error.message || '';
      if (msg.includes('Invalid login credentials')) {
        throw new Error('Invalid credentials. Please check your email and password.');
      }
      if (msg.includes('Email not confirmed')) {
        throw new Error('Please confirm your email address before logging in.');
      }
      if (msg.includes('User not found')) {
        throw new Error('Invalid credentials. Please check your email and password.');
      }
      if (msg.includes('Failed to fetch') || msg.includes('NetworkError')) {
        throw new Error('Failed to connect to Supabase. The project may be deleted, paused, or the URL in .env is incorrect.');
      }
      throw new Error(msg || 'Sign in failed. Please try again.');
    }

    // Fetch profile
    let profile = null;
    try {
      const { data: p } = await supabase
        .from('profiles')
        .select('role, full_name')
        .eq('id', data.user.id)
        .maybeSingle();
      profile = p;
    } catch (e) {
      // Safe fail
    }

    const userWithProfile = {
      ...data.user,
      role: profile?.role || data.user.user_metadata?.role || 'Recruiter',
      full_name: profile?.full_name || data.user.user_metadata?.full_name || email.split('@')[0]
    };

    await safeLog('User Logged In', 'System', email.trim());
    return { user: userWithProfile, session: data.session };
  } catch (err) {
    throw err;
  }
};

export const signInWithGoogle = async () => {
  checkConnection();
  const appUrl = import.meta.env.VITE_APP_URL?.replace(/\/$/, '') || window.location.origin;
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${appUrl}/auth/callback`
    }
  });
  if (error) throw error;
  return data;
};

export const signOut = async () => {
  if (supabase) {
    await supabase.auth.signOut();
  }
  return true;
};

export const resetPassword = async (email) => {
  checkConnection();
  const appUrl = import.meta.env.VITE_APP_URL?.replace(/\/$/, '') || window.location.origin;
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${appUrl}/reset-password`
  });
  if (error) throw new Error('Unable to process password reset. Please try again.');
  return true;
};

export const updatePassword = async (newPassword) => {
  checkConnection();
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw new Error('Unable to update password. Please try again.');
  return true;
};

/**
 * Get the current authenticated user from the live Supabase session.
 * Returns null if not authenticated or session has expired.
 */
export const getCurrentUser = async () => {
  if (!supabase) return null;
  try {
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error || !session?.user) return null;

    const user = session.user;
    let profile = null;
    try {
      const { data: p } = await supabase
        .from('profiles')
        .select('role, full_name')
        .eq('id', user.id)
        .maybeSingle();
      profile = p;
    } catch {}

    return {
      ...user,
      role: profile?.role || user.user_metadata?.role || 'Recruiter',
      full_name: profile?.full_name || user.user_metadata?.full_name || user.email?.split('@')[0]
    };
  } catch {
    return null;
  }
};

/**
 * Listen for Supabase auth state changes.
 */
export const onAuthStateChange = (callback) => {
  if (!supabase) return () => {};

  const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
    if ((event === 'INITIAL_SESSION' || event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') && session?.user) {
      const user = session.user;

      let profile = null;
      try {
        const { data: p } = await supabase
          .from('profiles')
          .select('role, full_name')
          .eq('id', user.id)
          .maybeSingle();
        profile = p;
      } catch (e) {
        // Safe fail
      }

      const fullName = profile?.full_name || user.user_metadata?.full_name || user.email;
      const role = profile?.role || user.user_metadata?.role || 'Recruiter';

      const enrichedUser = { ...user, full_name: fullName, role };
      callback(enrichedUser);

    } else if (event === 'SIGNED_OUT') {
      callback(null);
    }
  });

  return () => subscription.unsubscribe();
};
