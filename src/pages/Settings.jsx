import React, { useState, useEffect } from 'react';
import {
  User,
  Key,
  Bell,
  Database,
  Clipboard,
  Wifi
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Settings = () => {
  const { currentUser, addToast, updatePassword } = useApp();

  const [profile, setProfile] = useState({
    fullName: currentUser?.full_name || '',
    email: currentUser?.email || '',
    company: currentUser?.company || 'TalentScan Corp'
  });

  const [apiKeys, setApiKeys] = useState({
    supabaseUrl: '',
    supabaseAnonKey: '',
  });

  const [passwordFields, setPasswordFields] = useState({
    newPassword: '',
    confirmPassword: ''
  });

  const [notifPref, setNotifPref] = useState(true);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('screener_settings');
      if (stored) {
        const parsed = JSON.parse(stored);
        setApiKeys({
          supabaseUrl: parsed.supabaseUrl || '',
          supabaseAnonKey: parsed.supabaseAnonKey || ''
        });
      }
    } catch {}
  }, []);

  const handleProfileSubmit = (e) => {
    e.preventDefault();
    const session = localStorage.getItem('talentscan_session');
    if (session) {
      const parsed = JSON.parse(session);
      parsed.full_name = profile.fullName;
      parsed.company = profile.company;
      localStorage.setItem('talentscan_session', JSON.stringify(parsed));
    }
    addToast('Profile updated.', 'success');
  };

  const handleKeysSubmit = (e) => {
    e.preventDefault();
    // Only store Supabase connection values locally; OpenAI key is stored securely in Supabase Secrets
    const toStore = { supabaseUrl: apiKeys.supabaseUrl, supabaseAnonKey: apiKeys.supabaseAnonKey };
    localStorage.setItem('screener_settings', JSON.stringify(toStore));
    addToast('Credentials saved. Refresh to apply.', 'success');
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordFields.newPassword !== passwordFields.confirmPassword) {
      addToast('Passwords do not match.', 'warning');
      return;
    }
    const res = await updatePassword(passwordFields.newPassword);
    if (res?.success) {
      setPasswordFields({ newPassword: '', confirmPassword: '' });
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto animate-fade-in">
      {/* Profile */}
      <div className="glass p-6 rounded-2xl border border-[#272D4D]/60 shadow-md">
        <h4 className="text-sm font-bold text-white mb-6 flex items-center gap-2">
          <User className="w-4.5 h-4.5 text-purple-400" /> Account Settings
        </h4>
        <form onSubmit={handleProfileSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Full Name</label>
              <input
                type="text"
                value={profile.fullName}
                onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-[#272D4D] bg-[#0B0F19] text-xs text-white focus:outline-none focus:border-purple-500"
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Email</label>
              <input
                type="email"
                value={profile.email}
                disabled
                className="w-full px-3 py-2.5 rounded-xl border border-[#272D4D] bg-[#0B0F19]/40 text-xs text-gray-500 focus:outline-none cursor-not-allowed"
              />
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Company</label>
            <input
              type="text"
              value={profile.company}
              onChange={(e) => setProfile({ ...profile, company: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl border border-[#272D4D] bg-[#0B0F19] text-xs text-white focus:outline-none focus:border-purple-500"
            />
          </div>
          <button type="submit" className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-xs font-bold text-white shadow-md transition cursor-pointer">
            Update Details
          </button>
        </form>
      </div>

      {/* Connection Status */}
      <div className="glass p-6 rounded-2xl border border-emerald-500/20 bg-[#121625] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-600/10 rounded-full blur-2xl pointer-events-none" />
        <h4 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
          <Wifi className="w-4.5 h-4.5 text-emerald-400" /> Live Database Connection
        </h4>
        <div className="flex items-center gap-2 p-4 rounded-xl bg-[#0B0F19] border border-[#272D4D]/50">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-bold text-white">Connected — Supabase Cloud (Realtime Enabled)</span>
        </div>
      </div>

      {/* API Credentials */}
      <div className="glass p-6 rounded-2xl border border-purple-500/20 bg-[#171B2E] glow-purple">
        <h4 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
          <Database className="w-4.5 h-4.5 text-purple-400" /> Supabase & OpenAI Credentials
        </h4>
        <p className="text-gray-400 text-xs leading-relaxed mb-6">
          Credentials are read from .env first. Override here if needed (requires page refresh).
        </p>
        <form onSubmit={handleKeysSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Supabase URL</label>
            <input
              type="url"
              value={apiKeys.supabaseUrl}
              onChange={(e) => setApiKeys({ ...apiKeys, supabaseUrl: e.target.value })}
              placeholder="https://xyz.supabase.co"
              className="w-full px-3 py-2.5 rounded-xl border border-[#272D4D] bg-[#0B0F19] text-xs text-white placeholder-gray-700 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Supabase Anon Key</label>
            <input
              type="password"
              value={apiKeys.supabaseAnonKey}
              onChange={(e) => setApiKeys({ ...apiKeys, supabaseAnonKey: e.target.value })}
              placeholder="eyJhbGciOiJIUzI1NiIs..."
              className="w-full px-3 py-2.5 rounded-xl border border-[#272D4D] bg-[#0B0F19] text-xs text-white placeholder-gray-700 focus:outline-none"
            />
          </div>
          <div className="text-xs text-gray-400">
            OpenAI API keys are managed securely in your Supabase project Secrets as `OPENAI_API_KEY`. Do not store them in the browser.
          </div>
          <button type="submit" className="px-4 py-2.5 rounded-xl bg-gradient-brand text-xs font-bold text-white shadow-lg transition cursor-pointer">
            Save Connections
          </button>
        </form>
      </div>

      {/* Change Password */}
      <div className="glass p-6 rounded-2xl border border-[#272D4D]/60 shadow-md">
        <h4 className="text-sm font-bold text-white mb-6 flex items-center gap-2">
          <Key className="w-4.5 h-4.5 text-cyan-400" /> Change Password
        </h4>
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">New Password</label>
              <input
                type="password"
                value={passwordFields.newPassword}
                onChange={(e) => setPasswordFields({ ...passwordFields, newPassword: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-[#272D4D] bg-[#0B0F19] text-xs text-white focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Confirm Password</label>
              <input
                type="password"
                value={passwordFields.confirmPassword}
                onChange={(e) => setPasswordFields({ ...passwordFields, confirmPassword: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-[#272D4D] bg-[#0B0F19] text-xs text-white focus:outline-none"
                required
              />
            </div>
          </div>
          <button type="submit" className="px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-xs font-bold text-white shadow-md transition cursor-pointer">
            Update Password
          </button>
        </form>
      </div>

      {/* Notifications */}
      <div className="glass p-6 rounded-2xl border border-[#272D4D]/60 flex items-center justify-between shadow-md">
        <div>
          <h4 className="text-sm font-bold text-white mb-1 flex items-center gap-2">
            <Bell className="w-4.5 h-4.5 text-indigo-400" /> Workspace Alerts
          </h4>
          <p className="text-gray-400 text-xs mt-1">Receive real-time alerts for new candidates, shortlists, and interviews.</p>
        </div>
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={notifPref}
            onChange={() => setNotifPref(!notifPref)}
            className="sr-only peer"
          />
          <div className="w-9 h-5 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-600"></div>
        </label>
      </div>

      {/* Billing */}
      <div className="glass p-6 rounded-2xl border border-[#272D4D]/60 flex items-center justify-between shadow-md">
        <div>
          <h4 className="text-sm font-bold text-white mb-1">Billing & Plan</h4>
          <p className="text-gray-400 text-xs mt-1">Active Plan: <strong>TalentScan AI Enterprise</strong></p>
        </div>
        <span className="px-3 py-1.5 rounded-full border border-emerald-500/20 bg-emerald-950/20 text-[10px] font-bold text-emerald-400 uppercase tracking-wide">
          live production
        </span>
      </div>
    </div>
  );
};
