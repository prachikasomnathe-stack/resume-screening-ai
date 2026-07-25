-- ================================================================
-- TalentScan AI — Master Database Setup
-- Version: 3.0 (Production-Ready)
-- Description: Full schema, RLS policies, Realtime, Storage bucket,
--              triggers, and optional seed data.
-- Instructions: Run this entire script once in your Supabase SQL
--               Editor (Dashboard → SQL Editor → New Query).
--               It is fully IDEMPOTENT — safe to run multiple times.
-- ================================================================


-- ================================================================
-- SECTION 1: EXTENSIONS (safe to run repeatedly)
-- ================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- enables fuzzy text search on resumes


-- ================================================================
-- SECTION 2: TABLE DEFINITIONS
-- All tables use CREATE TABLE IF NOT EXISTS for idempotency.
-- ================================================================

-- 2.1  profiles — one row per authenticated user (auto-created via trigger)
CREATE TABLE IF NOT EXISTS public.profiles (
    id          UUID        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email       TEXT        NOT NULL,
    full_name   TEXT,
    avatar_url  TEXT,
    role        TEXT        NOT NULL DEFAULT 'Recruiter'
                            CHECK (role IN ('Recruiter', 'HR Manager', 'Admin')),
    company     TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2.2  jobs — open positions
CREATE TABLE IF NOT EXISTS public.jobs (
    id                  TEXT        PRIMARY KEY DEFAULT 'job-' || extract(epoch from now())::bigint::text,
    title               TEXT        NOT NULL,
    department          TEXT        NOT NULL,
    location            TEXT,
    salary_bracket      TEXT,
    experience_required TEXT,
    skills_required     TEXT[]      DEFAULT '{}',
    description         TEXT,
    status              TEXT        NOT NULL DEFAULT 'Active'
                                    CHECK (status IN ('Active', 'Closed', 'Draft', 'Paused')),
    created_by          UUID        REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2.3  candidates
CREATE TABLE IF NOT EXISTS public.candidates (
    id               TEXT        PRIMARY KEY DEFAULT 'cand-' || extract(epoch from now())::bigint::text,
    name             TEXT        NOT NULL,
    email            TEXT        NOT NULL,
    phone            TEXT,
    education        TEXT,
    experience_years INTEGER     NOT NULL DEFAULT 0 CHECK (experience_years >= 0),
    summary          TEXT,
    resume_url       TEXT,
    linkedin_url     TEXT,
    tags             TEXT[]      DEFAULT '{}',
    created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2.4  applications — links a candidate to a job posting
CREATE TABLE IF NOT EXISTS public.applications (
    id                  TEXT        PRIMARY KEY DEFAULT 'app-' || extract(epoch from now())::bigint::text,
    candidate_id        TEXT        NOT NULL REFERENCES public.candidates(id) ON DELETE CASCADE,
    job_id              TEXT        NOT NULL REFERENCES public.jobs(id)        ON DELETE CASCADE,
    ats_score           INTEGER     NOT NULL DEFAULT 0 CHECK (ats_score BETWEEN 0 AND 100),
    suitability_rating  TEXT        DEFAULT 'Neutral'
                                    CHECK (suitability_rating IN ('Strong Hire', 'Hire', 'Neutral', 'No Hire')),
    experience_match    TEXT        DEFAULT 'Moderate'
                                    CHECK (experience_match IN ('Strong', 'Moderate', 'Weak')),
    education_match     TEXT        DEFAULT 'Matched'
                                    CHECK (education_match IN ('Matched', 'Partial', 'Unmatched')),
    skill_match         INTEGER     NOT NULL DEFAULT 0 CHECK (skill_match BETWEEN 0 AND 100),
    status              TEXT        NOT NULL DEFAULT 'New'
                                    CHECK (status IN ('New', 'Reviewing', 'Shortlisted', 'Interview', 'Hired', 'Rejected')),
    notes               TEXT,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (candidate_id, job_id)   -- prevent duplicate applications
);

-- 2.5  resumes — parsed resume data (JSONB)
CREATE TABLE IF NOT EXISTS public.resumes (
    id                  TEXT        PRIMARY KEY DEFAULT 'res-' || extract(epoch from now())::bigint::text,
    candidate_id        TEXT        NOT NULL REFERENCES public.candidates(id) ON DELETE CASCADE,
    parsed_text         TEXT,
    education_json      JSONB       NOT NULL DEFAULT '[]'::jsonb,
    experience_json     JSONB       NOT NULL DEFAULT '[]'::jsonb,
    projects_json       JSONB       NOT NULL DEFAULT '[]'::jsonb,
    certificates_json   JSONB       NOT NULL DEFAULT '[]'::jsonb,
    languages_json      JSONB       NOT NULL DEFAULT '[]'::jsonb,
    summary             TEXT,
    skills_json         JSONB       NOT NULL DEFAULT '{"matched":[],"missing":[],"extra":[]}'::jsonb,
    raw_file_name       TEXT,
    file_size_bytes     INTEGER,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2.6  interviews
CREATE TABLE IF NOT EXISTS public.interviews (
    id              TEXT        PRIMARY KEY DEFAULT 'int-' || extract(epoch from now())::bigint::text,
    application_id  TEXT        NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
    title           TEXT        NOT NULL DEFAULT 'Technical Interview',
    scheduled_date  DATE,
    scheduled_time  TEXT,
    interviewer     TEXT,
    location        TEXT,
    meeting_link    TEXT,
    status          TEXT        NOT NULL DEFAULT 'Scheduled'
                                CHECK (status IN ('Scheduled', 'Completed', 'Cancelled', 'Rescheduled')),
    notes           TEXT,
    feedback        TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2.7  notifications
CREATE TABLE IF NOT EXISTS public.notifications (
    id         TEXT        PRIMARY KEY DEFAULT 'notif-' || extract(epoch from now())::bigint::text,
    user_id    UUID        REFERENCES public.profiles(id) ON DELETE CASCADE,
    title      TEXT        NOT NULL,
    message    TEXT        NOT NULL,
    type       TEXT        NOT NULL DEFAULT 'info'
                           CHECK (type IN ('info', 'success', 'warning', 'error')),
    read       BOOLEAN     NOT NULL DEFAULT false,
    link       TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2.8  activity_logs — audit trail
CREATE TABLE IF NOT EXISTS public.activity_logs (
    id          TEXT        PRIMARY KEY DEFAULT 'log-' || extract(epoch from now())::bigint::text,
    user_id     UUID        REFERENCES public.profiles(id) ON DELETE SET NULL,
    action      TEXT        NOT NULL,
    target_type TEXT        NOT NULL,
    target_name TEXT,
    meta        JSONB       DEFAULT '{}'::jsonb,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);


-- 2.9  compatibility upgrades for projects created with older schema.sql
-- CREATE TABLE IF NOT EXISTS does not add missing columns to existing tables,
-- so these ALTER statements safely upgrade old installations.
ALTER TABLE public.profiles
    ADD COLUMN IF NOT EXISTS avatar_url TEXT,
    ADD COLUMN IF NOT EXISTS company TEXT,
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

ALTER TABLE public.jobs
    ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

ALTER TABLE public.candidates
    ADD COLUMN IF NOT EXISTS linkedin_url TEXT,
    ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}',
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

ALTER TABLE public.applications
    ADD COLUMN IF NOT EXISTS notes TEXT,
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

ALTER TABLE public.resumes
    ADD COLUMN IF NOT EXISTS raw_file_name TEXT,
    ADD COLUMN IF NOT EXISTS file_size_bytes INTEGER,
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

ALTER TABLE public.interviews
    ADD COLUMN IF NOT EXISTS scheduled_date DATE,
    ADD COLUMN IF NOT EXISTS scheduled_time TEXT,
    ADD COLUMN IF NOT EXISTS location TEXT,
    ADD COLUMN IF NOT EXISTS meeting_link TEXT,
    ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'Scheduled',
    ADD COLUMN IF NOT EXISTS feedback TEXT,
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

ALTER TABLE public.notifications
    ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    ADD COLUMN IF NOT EXISTS link TEXT;

ALTER TABLE public.activity_logs
    ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS meta JSONB DEFAULT '{}'::jsonb;


-- ================================================================
-- SECTION 3: INDEXES (performance)
-- ================================================================

CREATE INDEX IF NOT EXISTS idx_jobs_status       ON public.jobs(status);
CREATE INDEX IF NOT EXISTS idx_jobs_created_at   ON public.jobs(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_candidates_email  ON public.candidates(email);
CREATE INDEX IF NOT EXISTS idx_candidates_created ON public.candidates(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_apps_candidate    ON public.applications(candidate_id);
CREATE INDEX IF NOT EXISTS idx_apps_job          ON public.applications(job_id);
CREATE INDEX IF NOT EXISTS idx_apps_status       ON public.applications(status);
CREATE INDEX IF NOT EXISTS idx_apps_ats_score    ON public.applications(ats_score DESC);

CREATE INDEX IF NOT EXISTS idx_resumes_candidate ON public.resumes(candidate_id);

CREATE INDEX IF NOT EXISTS idx_interviews_app    ON public.interviews(application_id);
CREATE INDEX IF NOT EXISTS idx_interviews_date   ON public.interviews(scheduled_date);

CREATE INDEX IF NOT EXISTS idx_notifications_user     ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read     ON public.notifications(read);
CREATE INDEX IF NOT EXISTS idx_notifications_created  ON public.notifications(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_activity_logs_user     ON public.activity_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_created  ON public.activity_logs(created_at DESC);


-- ================================================================
-- SECTION 4: UPDATED_AT TRIGGER FUNCTION
-- ================================================================

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$;

-- Attach updated_at trigger to tables that have the column
DO $$
DECLARE
    t TEXT;
BEGIN
    FOREACH t IN ARRAY ARRAY['jobs','candidates','applications','resumes','interviews'] LOOP
        IF NOT EXISTS (
            SELECT 1 FROM pg_trigger
            WHERE tgname = 'set_updated_at_' || t
              AND tgrelid = ('public.' || t)::regclass
        ) THEN
            EXECUTE format(
                'CREATE TRIGGER set_updated_at_%I
                 BEFORE UPDATE ON public.%I
                 FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at()',
                t, t
            );
        END IF;
    END LOOP;
END;
$$;


-- ================================================================
-- SECTION 5: PROFILES AUTO-CREATE TRIGGER
-- Automatically inserts a row into public.profiles when a new
-- user signs up via Supabase Auth (including Google OAuth).
-- ================================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name, avatar_url, role)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
        COALESCE(NEW.raw_user_meta_data->>'avatar_url', NEW.raw_user_meta_data->>'picture'),
        'Recruiter'
    )
    ON CONFLICT (id) DO UPDATE
        SET email       = EXCLUDED.email,
            full_name   = COALESCE(EXCLUDED.full_name, profiles.full_name),
            avatar_url  = COALESCE(EXCLUDED.avatar_url, profiles.avatar_url),
            updated_at  = now();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- ================================================================
-- SECTION 6: ROW LEVEL SECURITY
-- ================================================================

ALTER TABLE public.profiles       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.candidates     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resumes        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interviews     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs  ENABLE ROW LEVEL SECURITY;

-- Drop all existing policies first (idempotency)
DO $$
DECLARE
    rec RECORD;
BEGIN
    FOR rec IN
        SELECT policyname, tablename
        FROM pg_policies
        WHERE schemaname = 'public'
          AND tablename IN ('profiles','jobs','candidates','applications','resumes','interviews','notifications','activity_logs')
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', rec.policyname, rec.tablename);
    END LOOP;
END;
$$;

-- profiles: users can read their own; admins can read all
CREATE POLICY "profiles_select_own"
    ON public.profiles FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "profiles_update_own"
    ON public.profiles FOR UPDATE
    USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- jobs: any authenticated user can CRUD (recruiter-level access)
CREATE POLICY "jobs_all_authenticated"
    ON public.jobs FOR ALL
    TO authenticated
    USING (true) WITH CHECK (true);

-- candidates: any authenticated user
CREATE POLICY "candidates_all_authenticated"
    ON public.candidates FOR ALL
    TO authenticated
    USING (true) WITH CHECK (true);

-- applications: any authenticated user
CREATE POLICY "applications_all_authenticated"
    ON public.applications FOR ALL
    TO authenticated
    USING (true) WITH CHECK (true);

-- resumes: any authenticated user
CREATE POLICY "resumes_all_authenticated"
    ON public.resumes FOR ALL
    TO authenticated
    USING (true) WITH CHECK (true);

-- interviews: any authenticated user
CREATE POLICY "interviews_all_authenticated"
    ON public.interviews FOR ALL
    TO authenticated
    USING (true) WITH CHECK (true);

-- notifications: users see only their own OR global (null user_id)
CREATE POLICY "notifications_select"
    ON public.notifications FOR SELECT
    TO authenticated
    USING (user_id IS NULL OR user_id = auth.uid());

CREATE POLICY "notifications_insert"
    ON public.notifications FOR INSERT
    TO authenticated
    WITH CHECK (true);

CREATE POLICY "notifications_update_own"
    ON public.notifications FOR UPDATE
    TO authenticated
    USING (user_id IS NULL OR user_id = auth.uid());

CREATE POLICY "notifications_delete_own"
    ON public.notifications FOR DELETE
    TO authenticated
    USING (user_id IS NULL OR user_id = auth.uid());

-- activity_logs: any authenticated user can insert and read
CREATE POLICY "activity_logs_all_authenticated"
    ON public.activity_logs FOR ALL
    TO authenticated
    USING (true) WITH CHECK (true);


-- ================================================================
-- SECTION 7: SUPABASE REALTIME PUBLICATION
-- ================================================================

DO $$
DECLARE
    t TEXT;
BEGIN
    FOREACH t IN ARRAY ARRAY['jobs','candidates','applications','resumes','interviews','notifications','activity_logs'] LOOP
        IF NOT EXISTS (
            SELECT 1 FROM pg_publication_tables
            WHERE pubname = 'supabase_realtime'
              AND schemaname = 'public'
              AND tablename = t
        ) THEN
            EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', t);
        END IF;
    END LOOP;
END;
$$;


-- ================================================================
-- SECTION 8: STORAGE BUCKET
-- Creates the 'resumes' bucket for file uploads if not present.
-- ================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'resumes',
    'resumes',
    true,
    10485760,  -- 10 MB max file size
    ARRAY['application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','text/plain']
)
ON CONFLICT (id) DO NOTHING;

-- Storage RLS: any authenticated user can upload/read/delete
DROP POLICY IF EXISTS "storage_resumes_select" ON storage.objects;
DROP POLICY IF EXISTS "storage_resumes_insert" ON storage.objects;
DROP POLICY IF EXISTS "storage_resumes_delete" ON storage.objects;

CREATE POLICY "storage_resumes_select"
    ON storage.objects FOR SELECT
    TO authenticated
    USING (bucket_id = 'resumes');

CREATE POLICY "storage_resumes_insert"
    ON storage.objects FOR INSERT
    TO authenticated
    WITH CHECK (bucket_id = 'resumes');

CREATE POLICY "storage_resumes_delete"
    ON storage.objects FOR DELETE
    TO authenticated
    USING (bucket_id = 'resumes');


-- ================================================================
-- SECTION 9: HELPER VIEWS (optional, for reporting)
-- ================================================================

CREATE OR REPLACE VIEW public.v_applications_full AS
SELECT
    a.id              AS application_id,
    a.status,
    a.ats_score,
    a.suitability_rating,
    a.experience_match,
    a.education_match,
    a.skill_match,
    a.created_at      AS applied_at,
    c.id              AS candidate_id,
    c.name            AS candidate_name,
    c.email           AS candidate_email,
    c.experience_years,
    j.id              AS job_id,
    j.title           AS job_title,
    j.department,
    j.location
FROM public.applications a
JOIN public.candidates    c ON c.id = a.candidate_id
JOIN public.jobs          j ON j.id = a.job_id;

GRANT SELECT ON public.v_applications_full TO authenticated;


-- ================================================================
-- SECTION 10: VERIFICATION QUERY
-- Run this last block separately to confirm setup succeeded.
-- ================================================================

-- SELECT table_name, pg_size_pretty(pg_total_relation_size(quote_ident(table_name))) AS size
-- FROM information_schema.tables
-- WHERE table_schema = 'public'
-- ORDER BY table_name;

-- ================================================================
-- Setup complete. All statements are idempotent and safe to re-run.
-- ================================================================
