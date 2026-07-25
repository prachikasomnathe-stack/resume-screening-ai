import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Sparkles, User, Mail, Lock, Shield, RefreshCw, Eye, EyeOff, CheckCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Register = () => {
  const navigate = useNavigate();
  const { register, loginWithGoogle, addToast } = useApp();

  const [formData, setFormData] = useState({ fullName: '', email: '', password: '', role: 'Recruiter' });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  // When Supabase requires email confirmation, show a dedicated confirmation screen
  const [confirmationSent, setConfirmationSent] = useState(false);
  const [confirmedEmail, setConfirmedEmail] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.fullName || !formData.email || !formData.password) {
      addToast('Please fill in all fields.', 'warning');
      return;
    }
    if (formData.password.length < 6) {
      addToast('Password must be at least 6 characters.', 'warning');
      return;
    }

    setSubmitting(true);
    const res = await register(formData.email, formData.password, formData.fullName, formData.role);
    setSubmitting(false);

    if (res.success) {
      if (res.needsConfirmation) {
        // Email confirmation required — show confirmation screen instead of navigating to dashboard
        setConfirmedEmail(formData.email);
        setConfirmationSent(true);
      } else {
        // Auto-confirmed (email confirmation disabled in Supabase) — go to dashboard
        navigate('/dashboard');
      }
    }
  };


  if (confirmationSent) {
    return (
      <div className="bg-[#0B0F19] text-gray-100 min-h-screen flex items-center justify-center relative overflow-hidden px-6 py-12">
        <div className="absolute top-[-10%] left-[-10%] w-[350px] h-[350px] rounded-full bg-purple-900/10 blur-[80px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[350px] h-[350px] rounded-full bg-cyan-900/10 blur-[80px] pointer-events-none" />

        <div className="w-full max-w-md text-center">
          <div className="flex flex-col items-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2.5 mb-3 hover:opacity-90 transition">
              <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-white shadow-[0_0_20px_rgba(168,85,247,0.4)] border border-white/10 overflow-hidden group p-0.5">
                <img src="/logo.jpg" alt="TalentScan AI Logo" className="w-full h-full object-contain rounded-lg relative z-10" />
              </div>
              <span className="font-extrabold text-2xl tracking-tight text-white">TalentScan<span className="text-cyan-400 font-bold ml-0.5">AI</span></span>
            </Link>
          </div>

          <div className="glass p-10 rounded-2xl border border-green-500/20 shadow-2xl">
            <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-9 h-9 text-green-400" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-3">Check Your Inbox!</h2>
            <p className="text-gray-400 text-sm leading-relaxed mb-2">
              A confirmation link has been sent to:
            </p>
            <p className="text-purple-300 font-bold text-sm mb-6 break-all">{confirmedEmail}</p>
            <p className="text-gray-500 text-xs leading-relaxed mb-8">
              Click the link in the email to verify your account and access your TalentScan AI dashboard. 
              Check your spam folder if you don't see it within a minute.
            </p>

            <div className="space-y-3">
              <button
                onClick={() => navigate('/login')}
                className="w-full py-3 rounded-xl bg-gradient-brand text-sm font-bold text-white shadow-lg hover:opacity-95 transition"
              >
                Go to Sign In
              </button>
              <button
                onClick={() => { setConfirmationSent(false); setFormData({ fullName: '', email: '', password: '', role: 'Recruiter' }); }}
                className="w-full py-3 rounded-xl border border-[#272D4D] text-sm font-semibold text-gray-400 hover:text-white hover:border-gray-600 transition"
              >
                Register Different Email
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Main Registration Form ─────────────────────────────────────────────────
  return (
    <div className="bg-[#0B0F19] text-gray-100 min-h-screen flex items-center justify-center relative overflow-hidden px-6 py-12">
      <div className="absolute top-[-10%] left-[-10%] w-[350px] h-[350px] rounded-full bg-purple-900/10 blur-[80px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[350px] h-[350px] rounded-full bg-cyan-900/10 blur-[80px] pointer-events-none" />

      <div className="w-full max-w-md">
        {/* Branding */}
        <div className="text-center mb-8 flex flex-col items-center">
          <Link to="/" className="inline-flex items-center gap-2.5 mb-3 hover:opacity-90 transition">
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-white shadow-[0_0_20px_rgba(168,85,247,0.4)] border border-white/10 overflow-hidden group p-0.5">
              <img src="/logo.jpg" alt="TalentScan AI Logo" className="w-full h-full object-contain rounded-lg relative z-10" />
            </div>
            <span className="font-extrabold text-2xl tracking-tight text-white">TalentScan<span className="text-cyan-400 font-bold ml-0.5">AI</span></span>
          </Link>
          <p className="text-gray-400 text-sm">Intelligent Hiring. Smarter Decisions.</p>
        </div>

        {/* Card */}
        <div className="glass p-8 rounded-2xl border border-[#272D4D]/60 relative shadow-2xl">
          <h2 className="text-xl font-bold text-white mb-6 text-center">Create Account</h2>

          <button
            type="button"
            onClick={() => loginWithGoogle()}
            className="w-full py-3 mb-6 rounded-xl border border-[#272D4D] bg-[#0E1220] hover:bg-[#1A1F36] text-sm font-bold text-white flex items-center justify-center gap-3 transition cursor-pointer shadow-lg"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5 bg-white rounded-full p-0.5">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Continue with Google
          </button>

          <div className="relative flex items-center mb-6">
            <div className="flex-grow border-t border-[#272D4D]"></div>
            <span className="flex-shrink-0 mx-4 text-[10px] font-bold text-gray-500 uppercase tracking-wider">Or continue with email</span>
            <div className="flex-grow border-t border-[#272D4D]"></div>
          </div>

          <form id="form-email-register" onSubmit={handleSubmit} className="space-y-5">
            {/* Full Name */}
            <div>
              <label htmlFor="reg-fullname" className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Full Name</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-500 pointer-events-none">
                  <User className="w-4 h-4" />
                </span>
                <input
                  id="reg-fullname"
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#272D4D] bg-[#0E1220] text-sm text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/20 transition"
                  placeholder="Emma Recruit"
                  autoComplete="name"
                  required
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="reg-email" className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Email Address</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-500 pointer-events-none">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  id="reg-email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#272D4D] bg-[#0E1220] text-sm text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/20 transition"
                  placeholder="emma@company.com"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="reg-password" className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-500 pointer-events-none">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full pl-10 pr-10 py-3 rounded-xl border border-[#272D4D] bg-[#0E1220] text-sm text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/20 transition"
                  placeholder="Min. 6 characters"
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-500 hover:text-gray-300 transition"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Role */}
            <div>
              <label htmlFor="reg-role" className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Select User Role</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-500 pointer-events-none">
                  <Shield className="w-4 h-4" />
                </span>
                <select
                  id="reg-role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#272D4D] bg-[#0E1220] text-sm text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/20 appearance-none cursor-pointer transition"
                >
                  <option value="Recruiter">HR Recruiter</option>
                  <option value="Admin">Administrator</option>
                </select>
              </div>
            </div>

            {/* Submit */}
            <button
              id="btn-register-submit"
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-gradient-brand text-sm font-bold text-white shadow-lg shadow-purple-950/40 hover:opacity-95 flex items-center justify-center gap-2 transition disabled:opacity-50"
            >
              {submitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
              Create Account
            </button>
          </form>
        </div>

        {/* Footer */}
        <p className="text-center text-sm text-gray-500 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-purple-400 hover:text-purple-300 transition">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};
