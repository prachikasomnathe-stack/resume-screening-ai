import React, { useState } from 'react';
import { Database, ServerCrash, Copy, Check, RefreshCw, FileCode, ExternalLink } from 'lucide-react';
import MASTER_SCHEMA_SQL from '../../database_setup.sql?raw';

const _FULL_SCHEMA_SQL = `-- ============================================
-- TalentScan AI — Full Database Schema
-- Run this in your Supabase SQL Editor
-- ============================================

-- 1. Profiles
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    full_name TEXT,
    role TEXT DEFAULT 'Recruiter',
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Jobs
CREATE TABLE IF NOT EXISTS public.jobs (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    department TEXT NOT NULL,
    location TEXT,
    salary_bracket TEXT,
    experience_required TEXT,
    skills_required TEXT[],
    description TEXT,
    status TEXT DEFAULT 'Active',
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Candidates
CREATE TABLE IF NOT EXISTS public.candidates (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    education TEXT,
    experience_years INTEGER DEFAULT 0,
    summary TEXT,
    resume_url TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Applications
CREATE TABLE IF NOT EXISTS public.applications (
    id TEXT PRIMARY KEY,
    candidate_id TEXT REFERENCES public.candidates(id) ON DELETE CASCADE,
    job_id TEXT REFERENCES public.jobs(id) ON DELETE CASCADE,
    ats_score INTEGER DEFAULT 0,
    suitability_rating TEXT,
    experience_match TEXT,
    education_match TEXT,
    skill_match INTEGER DEFAULT 0,
    status TEXT DEFAULT 'New',
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. Resumes
CREATE TABLE IF NOT EXISTS public.resumes (
    id TEXT PRIMARY KEY,
    candidate_id TEXT REFERENCES public.candidates(id) ON DELETE CASCADE,
    parsed_text TEXT,
    education_json JSONB DEFAULT '[]'::jsonb,
    experience_json JSONB DEFAULT '[]'::jsonb,
    projects_json JSONB DEFAULT '[]'::jsonb,
    certificates_json JSONB DEFAULT '[]'::jsonb,
    languages_json JSONB DEFAULT '[]'::jsonb,
    summary TEXT,
    skills_json JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 6. Interviews
CREATE TABLE IF NOT EXISTS public.interviews (
    id TEXT PRIMARY KEY,
    application_id TEXT REFERENCES public.applications(id) ON DELETE CASCADE,
    title TEXT,
    date TEXT,
    time TEXT,
    interviewer TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 7. Notifications
CREATE TABLE IF NOT EXISTS public.notifications (
    id TEXT PRIMARY KEY,
    title TEXT,
    message TEXT,
    type TEXT DEFAULT 'info',
    read BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 8. Activity Logs
CREATE TABLE IF NOT EXISTS public.activity_logs (
    id TEXT PRIMARY KEY,
    action TEXT,
    target_type TEXT,
    target_name TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- Row Level Security (allow all for anon/authenticated)
-- ============================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.candidates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resumes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all for authenticated" ON public.profiles FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for authenticated" ON public.jobs FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for authenticated" ON public.candidates FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for authenticated" ON public.applications FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for authenticated" ON public.resumes FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for authenticated" ON public.interviews FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for authenticated" ON public.notifications FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for authenticated" ON public.activity_logs FOR ALL USING (true) WITH CHECK (true);

-- ============================================
-- Supabase Realtime (enable for all tables)
-- ============================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.jobs;
ALTER PUBLICATION supabase_realtime ADD TABLE public.candidates;
ALTER PUBLICATION supabase_realtime ADD TABLE public.applications;
ALTER PUBLICATION supabase_realtime ADD TABLE public.resumes;
ALTER PUBLICATION supabase_realtime ADD TABLE public.interviews;
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE public.activity_logs;

-- ============================================
-- Storage bucket for resumes (run separately if needed)
-- INSERT INTO storage.buckets (id, name, public) VALUES ('resumes', 'resumes', true);
-- ============================================
`;

export const DatabaseErrorScreen = ({ error, onRetry }) => {
  const [copied, setCopied] = useState(false);
  const [retrying, setRetrying] = useState(false);

  const handleRetry = async () => {
    setRetrying(true);
    if (onRetry) await onRetry();
    setTimeout(() => setRetrying(false), 1200);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(MASTER_SCHEMA_SQL);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  // Build SQL Editor link from Supabase URL
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
  const projectRef = supabaseUrl.replace('https://', '').split('.')[0];
  const sqlEditorLink = projectRef ? `https://supabase.com/dashboard/project/${projectRef}/sql/new` : 'https://supabase.com/dashboard';

  return (
    <div className="min-h-screen bg-[#070A13] flex flex-col items-center justify-center p-6 text-gray-200">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.08),transparent_50%)] pointer-events-none" />

      <div className="w-full max-w-2xl bg-[#0F1424]/85 border border-[#272D4D]/80 rounded-3xl p-8 md:p-10 shadow-2xl backdrop-blur-xl relative z-10">

        {/* Branding */}
        <div className="flex items-center gap-3 mb-8 justify-center">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-600/20">
            <Database className="w-5.5 h-5.5 text-white" />
          </div>
          <div>
            <span className="font-extrabold text-xl tracking-tight text-white">TalentScan</span>
            <span className="text-purple-400 font-bold text-xl ml-0.5">AI</span>
          </div>
        </div>

        {/* Error */}
        <div className="text-center mb-8">
          <div className="inline-flex p-3 rounded-full bg-red-950/45 border border-red-500/20 text-red-400 mb-4 animate-pulse">
            {error.errorType === 'SCHEMA_UNINITIALIZED' ? <FileCode className="w-8 h-8" /> : <ServerCrash className="w-8 h-8" />}
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight mb-3">
            {error.errorType === 'CONNECTION_MISSING' && 'Supabase Configuration Missing'}
            {error.errorType === 'SCHEMA_UNINITIALIZED' && 'One-Click Database Setup Required'}
            {error.errorType === 'CONNECTION_ERROR' && 'Database Connection Failed'}
          </h2>
          <p className="text-gray-400 text-sm max-w-md mx-auto leading-relaxed">{error.message}</p>
        </div>

        {/* Instructions */}
        <div className="bg-[#171D34]/50 border border-[#272D4D]/50 rounded-2xl p-6 mb-8 text-left space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-purple-400">Quick Setup — 3 Steps</h3>

          {error.errorType === 'CONNECTION_MISSING' && (
            <div className="text-sm space-y-3 text-gray-300">
                <p>Add these to the <code className="text-purple-400">.env</code> file in your project root (Supabase secrets hold server-only values):</p>
              <div className="bg-[#0A0D1A] p-4 rounded-xl font-mono text-xs border border-[#272D4D]/30 space-y-1 text-purple-300">
                <p>VITE_SUPABASE_URL=https://your-project.supabase.co</p>
                <p>VITE_SUPABASE_ANON_KEY=your-anon-key</p>
              </div>
              <p className="text-xs text-gray-500">Set your OpenAI API key in your Supabase Project Secrets as <code className="text-purple-400">OPENAI_API_KEY</code>.</p>
              <p className="text-xs text-gray-500">Then restart <code className="text-purple-400">npm run dev</code>.</p>
            </div>
          )}

          {error.errorType === 'SCHEMA_UNINITIALIZED' && (
            <div className="text-sm space-y-4 text-gray-300">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-purple-600 text-white flex items-center justify-center text-[10px] font-bold">1</span>
                  <span>Copy the full SQL schema below</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-purple-600 text-white flex items-center justify-center text-[10px] font-bold">2</span>
                  <span>Open your <a href={sqlEditorLink} target="_blank" rel="noopener noreferrer" className="text-purple-400 underline hover:text-purple-300">Supabase SQL Editor ↗</a> and run it</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-purple-600 text-white flex items-center justify-center text-[10px] font-bold">3</span>
                  <span>Click <strong>"Verify & Connect"</strong> below</span>
                </div>
              </div>

              <div className="bg-[#0A0D1A] rounded-xl border border-[#272D4D]/30 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#272D4D]/30">
                  <span className="text-[10px] font-mono text-gray-500">database_setup.sql - tables + RLS + Realtime + Storage</span>
                  <button
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-purple-600 hover:bg-purple-500 text-xs font-semibold text-white transition cursor-pointer"
                  >
                    {copied ? <><Check className="w-3.5 h-3.5" /> Copied!</> : <><Copy className="w-3.5 h-3.5" /> Copy SQL</>}
                  </button>
                </div>
                <pre className="p-4 text-[10px] font-mono text-gray-400 max-h-48 overflow-y-auto leading-relaxed whitespace-pre-wrap">{MASTER_SCHEMA_SQL.slice(0, 1200)}...</pre>
              </div>

              <p className="text-xs text-gray-500">
                This setup also creates the public <code className="text-purple-400">resumes</code> storage bucket used for resume file uploads.
              </p>
            </div>
          )}

          {error.errorType === 'CONNECTION_ERROR' && (
            <div className="text-sm space-y-3 text-gray-300">
              <div className="bg-[#1C1215] border border-red-500/20 text-red-300 p-4 rounded-xl font-mono text-xs max-h-32 overflow-y-auto">{error.message}</div>
              <p className="text-xs text-gray-500">Verify your network and <code className="text-purple-400">.env</code> credentials match your Supabase project.</p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center gap-4 justify-center">
          <button
            onClick={handleRetry}
            disabled={retrying}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-sm font-bold text-white transition flex items-center justify-center gap-2 shadow-lg shadow-purple-600/10 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${retrying ? 'animate-spin' : ''}`} />
            {retrying ? 'Verifying...' : 'Verify & Connect'}
          </button>

          {error.errorType === 'SCHEMA_UNINITIALIZED' && (
            <a
              href={sqlEditorLink}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gray-800/80 hover:bg-gray-700/80 text-sm font-bold text-white transition flex items-center justify-center gap-2 border border-[#272D4D]/80 shadow-md cursor-pointer"
            >
              <ExternalLink className="w-4 h-4 text-purple-400" />
              Open SQL Editor
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
