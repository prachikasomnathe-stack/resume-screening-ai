-- ============================================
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
-- Row Level Security
-- ============================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.candidates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resumes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- Policies (allow all for authenticated users)
CREATE POLICY "Allow all for authenticated" ON public.profiles FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for authenticated" ON public.jobs FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for authenticated" ON public.candidates FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for authenticated" ON public.applications FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for authenticated" ON public.resumes FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for authenticated" ON public.interviews FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for authenticated" ON public.notifications FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for authenticated" ON public.activity_logs FOR ALL USING (true) WITH CHECK (true);

-- ============================================
-- Supabase Realtime
-- ============================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.jobs;
ALTER PUBLICATION supabase_realtime ADD TABLE public.candidates;
ALTER PUBLICATION supabase_realtime ADD TABLE public.applications;
ALTER PUBLICATION supabase_realtime ADD TABLE public.resumes;
ALTER PUBLICATION supabase_realtime ADD TABLE public.interviews;
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE public.activity_logs;

-- ============================================
-- Storage bucket for resumes
-- Run this separately in Supabase SQL Editor:
-- INSERT INTO storage.buckets (id, name, public) VALUES ('resumes', 'resumes', true);
-- ============================================
