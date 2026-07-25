import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Mail, ArrowLeft, RefreshCw } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ForgotPassword = () => {
  const { resetPassword, addToast } = useApp();

  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      addToast('Please enter your email address.', 'warning');
      return;
    }

    setSubmitting(true);
    const res = await resetPassword(email);
    setSubmitting(false);

    if (res.success) {
      setSent(true);
    }
  };

  return (
    <div className="bg-[#0B0F19] text-gray-100 min-h-screen flex items-center justify-center relative overflow-hidden px-6 py-12">
      {/* Background decoration */}
      <div className="absolute top-[-10%] left-[-10%] w-[350px] h-[350px] rounded-full bg-purple-900/10 blur-[80px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[350px] h-[350px] rounded-full bg-cyan-900/10 blur-[80px] pointer-events-none" />

      <div className="w-full max-w-md">
        {/* Branding header */}
        <div className="text-center mb-8 flex flex-col items-center">
          <Link to="/" className="inline-flex items-center gap-2.5 mb-3 hover:opacity-90 transition">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-purple-950/40">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <span className="font-extrabold text-2xl tracking-tight text-white">TalentScan<span className="text-cyan-400 font-bold ml-0.5">AI</span></span>
          </Link>
          <p className="text-gray-400 text-sm">Intelligent Hiring. Smarter Decisions.</p>
        </div>

        {/* Card Form */}
        <div className="glass p-8 rounded-2xl border border-[#272D4D]/60 relative shadow-2xl">
          <h2 className="text-xl font-bold text-white mb-4 text-center">Reset Password</h2>
          
          {sent ? (
            <div className="space-y-6 text-center">
              <div className="p-4 rounded-xl border border-green-500/20 bg-green-950/20 text-green-300 text-sm">
                If the email is registered in our database, a recovery link will be delivered within a few minutes.
              </div>
              <Link 
                to="/login"
                className="inline-flex items-center gap-2 text-sm font-semibold text-purple-400 hover:text-purple-300 transition"
              >
                <ArrowLeft className="w-4 h-4" /> Back to Sign In
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <p className="text-xs text-gray-400 leading-relaxed text-center">
                Enter your email address below. We will send you instructions to reset your account password.
              </p>
              
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Email Address</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-500">
                    <Mail className="w-4.5 h-4.5" />
                  </span>
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#272D4D] bg-[#0E1220] text-sm text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/20"
                    placeholder="recruiter@talentscan.ai"
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col gap-4">
                <button 
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-xl bg-gradient-brand text-sm font-bold text-white shadow-lg shadow-purple-950/40 hover:opacity-95 flex items-center justify-center gap-2 transition disabled:opacity-50"
                >
                  {submitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
                  Send Recovery Link
                </button>
                
                <Link 
                  to="/login"
                  className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-gray-400 hover:text-white transition"
                >
                  <ArrowLeft className="w-4 h-4" /> Cancel & Return
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
