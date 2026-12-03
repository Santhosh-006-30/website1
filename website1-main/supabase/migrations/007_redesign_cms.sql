-- ============================================================
-- LIA Website Redesign & CMS Extensions
-- Migration: 007_redesign_cms.sql
-- Adds:
--   1. events: end_date, featured_on_home, event_status ('upcoming' | 'past')
--   2. team_members: show_on_home, home_order
--   3. meetings table + RLS + triggers
--   4. meeting-minutes storage bucket + policies
-- ============================================================

-- 1. Extend EVENTS table
ALTER TABLE public.events
  ADD COLUMN IF NOT EXISTS end_date DATE,
  ADD COLUMN IF NOT EXISTS featured_on_home BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS event_status TEXT CHECK (event_status IN ('upcoming', 'past'));

CREATE INDEX IF NOT EXISTS idx_events_featured_on_home ON public.events(featured_on_home);
CREATE INDEX IF NOT EXISTS idx_events_event_status     ON public.events(event_status);

-- Sync existing featured events to featured_on_home if none are set yet
UPDATE public.events
SET featured_on_home = TRUE
WHERE featured = TRUE AND featured_on_home = FALSE;

-- 2. Extend TEAM_MEMBERS table
ALTER TABLE public.team_members
  ADD COLUMN IF NOT EXISTS show_on_home BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS home_order INTEGER NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_team_members_show_on_home ON public.team_members(show_on_home, home_order);

-- Seed home spotlight flags for President + two Secretaries if present
UPDATE public.team_members
SET show_on_home = TRUE, home_order = 1
WHERE LOWER(designation) LIKE '%club president%' OR LOWER(designation) = 'president';

UPDATE public.team_members
SET show_on_home = TRUE, home_order = 2
WHERE LOWER(designation) LIKE '%secretary communication%';

UPDATE public.team_members
SET show_on_home = TRUE, home_order = 3
WHERE LOWER(designation) LIKE '%secretary administration%';

-- 3. Create MEETINGS table
CREATE TABLE IF NOT EXISTS public.meetings (
  id                   UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type                 TEXT NOT NULL DEFAULT 'BOD' CHECK (type IN ('BOD', 'General Body', 'District', 'Other')),
  title                TEXT NOT NULL,
  meeting_date         DATE NOT NULL,
  start_time           TEXT,
  end_time             TEXT,
  mode                 TEXT NOT NULL DEFAULT 'In person' CHECK (mode IN ('In person', 'Online', 'Hybrid')),
  venue                TEXT,
  meeting_link         TEXT,
  agenda               TEXT,
  minutes_file_url     TEXT,
  minutes_storage_path TEXT,
  minutes_public       BOOLEAN NOT NULL DEFAULT FALSE,
  status               TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'held', 'cancelled')),
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by           UUID REFERENCES auth.users(id),
  updated_by           UUID REFERENCES auth.users(id)
);

CREATE INDEX IF NOT EXISTS idx_meetings_date   ON public.meetings(meeting_date ASC);
CREATE INDEX IF NOT EXISTS idx_meetings_status ON public.meetings(status);

DROP TRIGGER IF EXISTS set_meetings_updated_at ON public.meetings;
CREATE TRIGGER set_meetings_updated_at
  BEFORE UPDATE ON public.meetings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.meetings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read meetings" ON public.meetings;
CREATE POLICY "Public can read meetings" ON public.meetings
  FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Admins can manage all meetings" ON public.meetings;
CREATE POLICY "Admins can manage all meetings" ON public.meetings
  FOR ALL USING (public.is_admin());

DROP POLICY IF EXISTS "Editors can insert meetings" ON public.meetings;
CREATE POLICY "Editors can insert meetings" ON public.meetings
  FOR INSERT WITH CHECK (public.is_cms_user());

DROP POLICY IF EXISTS "Editors can update meetings" ON public.meetings;
CREATE POLICY "Editors can update meetings" ON public.meetings
  FOR UPDATE USING (public.is_cms_user());

-- 4. Storage bucket for Meeting Minutes PDFs
INSERT INTO storage.buckets (id, name, public)
VALUES ('meeting-minutes', 'meeting-minutes', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public can view meeting minutes" ON storage.objects;
CREATE POLICY "Public can view meeting minutes"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'meeting-minutes');

DROP POLICY IF EXISTS "CMS users can upload meeting minutes" ON storage.objects;
CREATE POLICY "CMS users can upload meeting minutes"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'meeting-minutes' AND public.is_cms_user());

DROP POLICY IF EXISTS "Admins can delete meeting minutes" ON storage.objects;
CREATE POLICY "Admins can delete meeting minutes"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'meeting-minutes' AND public.is_admin());
