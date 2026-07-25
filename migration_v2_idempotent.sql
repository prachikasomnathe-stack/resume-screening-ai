-- ============================================================
-- TalentScan AI — Idempotent Migration v2
-- Safe to run multiple times (IF NOT EXISTS / DROP … IF EXISTS)
-- Skips: profiles table & its RLS policy (already applied)
-- Creates: jobs, candidates, applications, resumes, interviews,
--          notifications, activity_logs — plus RLS & Realtime
-- ============================================================

-- ============================================================
-- 1. TABLES
-- ============================================================

CREATE TABLE IF NOT EXISTS public.jobs (
    id              TEXT        PRIMARY KEY,
    title           TEXT        NOT NULL,
    department      TEXT        NOT NULL,
    location        TEXT,
    salary_bracket  TEXT,
    experience_required TEXT,
    skills_required TEXT[],
    description     TEXT,
    status          TEXT        DEFAULT 'Active',
    created_at      TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.candidates (
    id               TEXT        PRIMARY KEY,
    name             TEXT        NOT NULL,
    email            TEXT        NOT NULL,
    phone            TEXT,
    education        TEXT,
    experience_years INTEGER     DEFAULT 0,
    summary          TEXT,
    resume_url       TEXT,
    created_at       TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.applications (
    id                 TEXT        PRIMARY KEY,
    candidate_id       TEXT        REFERENCES public.candidates(id) ON DELETE CASCADE,
    job_id             TEXT        REFERENCES public.jobs(id)        ON DELETE CASCADE,
    ats_score          INTEGER     DEFAULT 0,
    suitability_rating TEXT,
    experience_match   TEXT,
    education_match    TEXT,
    skill_match        INTEGER     DEFAULT 0,
    status             TEXT        DEFAULT 'New',
    created_at         TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.resumes (
    id                  TEXT        PRIMARY KEY,
    candidate_id        TEXT        REFERENCES public.candidates(id) ON DELETE CASCADE,
    parsed_text         TEXT,
    education_json      JSONB       DEFAULT '[]'::jsonb,
    experience_json     JSONB       DEFAULT '[]'::jsonb,
    projects_json       JSONB       DEFAULT '[]'::jsonb,
    certificates_json   JSONB       DEFAULT '[]'::jsonb,
    languages_json      JSONB       DEFAULT '[]'::jsonb,
    summary             TEXT,
    skills_json         JSONB       DEFAULT '{}'::jsonb,
    created_at          TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.interviews (
    id              TEXT        PRIMARY KEY,
    application_id  TEXT        REFERENCES public.applications(id) ON DELETE CASCADE,
    title           TEXT,
    date            TEXT,
    time            TEXT,
    interviewer     TEXT,
    notes           TEXT,
    created_at      TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.notifications (
    id         TEXT        PRIMARY KEY,
    title      TEXT,
    message    TEXT,
    type       TEXT        DEFAULT 'info',
    read       BOOLEAN     DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.activity_logs (
    id          TEXT        PRIMARY KEY,
    action      TEXT,
    target_type TEXT,
    target_name TEXT,
    created_at  TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- 2. ROW LEVEL SECURITY — enable on each new table
-- ============================================================

ALTER TABLE public.jobs           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.candidates     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resumes        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interviews     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs  ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- 3. RLS POLICIES
--    DROP … IF EXISTS before CREATE so re-runs never error.
-- ============================================================

DROP POLICY IF EXISTS "Allow all for authenticated" ON public.jobs;
CREATE POLICY "Allow all for authenticated"
    ON public.jobs FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all for authenticated" ON public.candidates;
CREATE POLICY "Allow all for authenticated"
    ON public.candidates FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all for authenticated" ON public.applications;
CREATE POLICY "Allow all for authenticated"
    ON public.applications FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all for authenticated" ON public.resumes;
CREATE POLICY "Allow all for authenticated"
    ON public.resumes FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all for authenticated" ON public.interviews;
CREATE POLICY "Allow all for authenticated"
    ON public.interviews FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all for authenticated" ON public.notifications;
CREATE POLICY "Allow all for authenticated"
    ON public.notifications FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all for authenticated" ON public.activity_logs;
CREATE POLICY "Allow all for authenticated"
    ON public.activity_logs FOR ALL USING (true) WITH CHECK (true);

-- ============================================================
-- 4. SUPABASE REALTIME PUBLICATION
--    ADD TABLE is idempotent in Supabase (no error if already
--    added), but wrap in a DO block for safety across PG versions.
-- ============================================================

DO $$
BEGIN
    -- jobs
    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime'
          AND schemaname = 'public'
          AND tablename  = 'jobs'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.jobs;
    END IF;

    -- candidates
    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime'
          AND schemaname = 'public'
          AND tablename  = 'candidates'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.candidates;
    END IF;

    -- applications
    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime'
          AND schemaname = 'public'
          AND tablename  = 'applications'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.applications;
    END IF;

    -- resumes
    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime'
          AND schemaname = 'public'
          AND tablename  = 'resumes'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.resumes;
    END IF;

    -- interviews
    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime'
          AND schemaname = 'public'
          AND tablename  = 'interviews'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.interviews;
    END IF;

    -- notifications
    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime'
          AND schemaname = 'public'
          AND tablename  = 'notifications'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
    END IF;

    -- activity_logs
    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime'
          AND schemaname = 'public'
          AND tablename  = 'activity_logs'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.activity_logs;
    END IF;
END
$$;

-- ============================================================
-- 5. STORAGE BUCKET (run manually if not already created)
-- ============================================================
-- INSERT INTO storage.buckets (id, name, public)
-- VALUES ('resumes', 'resumes', true)
-- ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- Done. All statements are safe to re-run without errors.
-- ============================================================
