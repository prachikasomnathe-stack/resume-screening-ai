import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

export const AuthCallback = () => {
  const navigate = useNavigate();
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!supabase) {
      navigate('/login', { replace: true });
      return;
    }

    // Subscribe to auth state changes to catch the successful OAuth sign-in
    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session) {
        navigate('/dashboard', { replace: true });
      }
    });

    // Fallback: check session manually in case the event fired before we mounted
    const timer = setTimeout(async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          navigate('/dashboard', { replace: true });
        } else {
          setError('Authentication failed. Please try again.');
          setTimeout(() => navigate('/login', { replace: true }), 2000);
        }
      } catch (err) {
        setError('Authentication failed.');
        setTimeout(() => navigate('/login', { replace: true }), 2000);
      }
    }, 1500);

    return () => {
      clearTimeout(timer);
      if (authListener?.subscription) {
        authListener.subscription.unsubscribe();
      }
    };
  }, [navigate]);

  return (
    <div className="bg-[#0B0F19] min-h-screen flex items-center justify-center px-6">
      <div className="text-center">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-500 flex items-center justify-center shadow-xl mx-auto mb-5">
          <Sparkles className="w-6 h-6 text-white" />
        </div>
        <h2 className="text-white font-bold text-lg mb-2">
          {error ? 'Authentication Failed' : 'Completing Sign In…'}
        </h2>
        <p className={`text-sm ${error ? 'text-red-400' : 'text-gray-500'}`}>
          {error || 'Please wait while we verify your account credentials.'}
        </p>
      </div>
    </div>
  );
};
