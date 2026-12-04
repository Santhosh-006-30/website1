-- ============================================================
-- LIA Website — Public Join & Contact Submissions
-- Migration: 008_submissions.sql
-- ============================================================

CREATE TABLE IF NOT EXISTS public.join_submissions (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  role_type      TEXT NOT NULL CHECK (role_type IN ('rotaractor', 'volunteer', 'partner', 'guest')),
  full_name      TEXT NOT NULL,
  email          TEXT NOT NULL,
  phone          TEXT NOT NULL,
  organization   TEXT NOT NULL,
  interest_area  TEXT NOT NULL,
  motivation     TEXT NOT NULL,
  status         TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewed', 'accepted', 'archived')),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.contact_submissions (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name   TEXT NOT NULL,
  email       TEXT NOT NULL,
  subject     TEXT,
  message     TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'replied', 'archived')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_join_submissions_created_at ON public.join_submissions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_join_submissions_status     ON public.join_submissions(status);
CREATE INDEX IF NOT EXISTS idx_contact_submissions_created_at ON public.contact_submissions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_contact_submissions_status     ON public.contact_submissions(status);

ALTER TABLE public.join_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_submissions ENABLE ROW LEVEL SECURITY;

GRANT INSERT ON public.join_submissions TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.join_submissions TO authenticated;

GRANT INSERT ON public.contact_submissions TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.contact_submissions TO authenticated;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'set_join_submissions_updated_at') THEN
    CREATE TRIGGER set_join_submissions_updated_at BEFORE UPDATE ON public.join_submissions FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'set_contact_submissions_updated_at') THEN
    CREATE TRIGGER set_contact_submissions_updated_at BEFORE UPDATE ON public.contact_submissions FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='join_submissions' AND policyname='Public can submit join applications') THEN
    CREATE POLICY "Public can submit join applications" ON public.join_submissions
      FOR INSERT TO anon, authenticated
      WITH CHECK (length(trim(full_name)) > 0 AND length(trim(email)) > 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='join_submissions' AND policyname='CMS users can view join applications') THEN
    CREATE POLICY "CMS users can view join applications" ON public.join_submissions
      FOR SELECT TO authenticated
      USING (public.is_viewer_or_above());
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='join_submissions' AND policyname='CMS users can update join applications') THEN
    CREATE POLICY "CMS users can update join applications" ON public.join_submissions
      FOR UPDATE TO authenticated
      USING (public.is_cms_user())
      WITH CHECK (public.is_cms_user());
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='join_submissions' AND policyname='Admins can delete join applications') THEN
    CREATE POLICY "Admins can delete join applications" ON public.join_submissions
      FOR DELETE TO authenticated
      USING (public.is_admin());
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='contact_submissions' AND policyname='Public can submit contact messages') THEN
    CREATE POLICY "Public can submit contact messages" ON public.contact_submissions
      FOR INSERT TO anon, authenticated
      WITH CHECK (length(trim(full_name)) > 0 AND length(trim(email)) > 0 AND length(trim(message)) > 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='contact_submissions' AND policyname='CMS users can view contact messages') THEN
    CREATE POLICY "CMS users can view contact messages" ON public.contact_submissions
      FOR SELECT TO authenticated
      USING (public.is_viewer_or_above());
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='contact_submissions' AND policyname='CMS users can update contact messages') THEN
    CREATE POLICY "CMS users can update contact messages" ON public.contact_submissions
      FOR UPDATE TO authenticated
      USING (public.is_cms_user())
      WITH CHECK (public.is_cms_user());
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='contact_submissions' AND policyname='Admins can delete contact messages') THEN
    CREATE POLICY "Admins can delete contact messages" ON public.contact_submissions
      FOR DELETE TO authenticated
      USING (public.is_admin());
  END IF;
END $$;
