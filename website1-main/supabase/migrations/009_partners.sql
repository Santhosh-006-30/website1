-- ============================================================
-- Partners & NGOs Directory + Admin CMS Support
-- Migration: 009_partners.sql
-- ============================================================

CREATE TABLE IF NOT EXISTS public.partners (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name           TEXT NOT NULL,
  category       TEXT NOT NULL DEFAULT 'NGO' CHECK (category IN ('NGO', 'Rotary & District', 'Community Partner', 'Club Partner')),
  logo_url       TEXT,
  storage_path   TEXT,
  website_url    TEXT,
  display_order  INTEGER NOT NULL DEFAULT 0,
  published      BOOLEAN NOT NULL DEFAULT TRUE,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_partners_published_order
  ON public.partners(published, display_order ASC, created_at ASC);

DROP TRIGGER IF EXISTS set_partners_updated_at ON public.partners;
CREATE TRIGGER set_partners_updated_at
  BEFORE UPDATE ON public.partners
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.partners ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.partners TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.partners TO authenticated;

DROP POLICY IF EXISTS "Public can read published partners" ON public.partners;
CREATE POLICY "Public can read published partners"
  ON public.partners FOR SELECT
  TO anon, authenticated
  USING (published = TRUE OR public.is_cms_user());

DROP POLICY IF EXISTS "CMS users can insert partners" ON public.partners;
CREATE POLICY "CMS users can insert partners"
  ON public.partners FOR INSERT
  TO authenticated
  WITH CHECK (public.is_cms_user());

DROP POLICY IF EXISTS "CMS users can update partners" ON public.partners;
CREATE POLICY "CMS users can update partners"
  ON public.partners FOR UPDATE
  TO authenticated
  USING (public.is_cms_user())
  WITH CHECK (public.is_cms_user());

DROP POLICY IF EXISTS "CMS users can delete partners" ON public.partners;
CREATE POLICY "CMS users can delete partners"
  ON public.partners FOR DELETE
  TO authenticated
  USING (public.is_cms_user());

-- Storage bucket for partner & NGO logos
INSERT INTO storage.buckets (id, name, public)
VALUES ('partner-logos', 'partner-logos', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public can view partner logos" ON storage.objects;
CREATE POLICY "Public can view partner logos"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'partner-logos');

DROP POLICY IF EXISTS "CMS users can upload partner logos" ON storage.objects;
CREATE POLICY "CMS users can upload partner logos"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'partner-logos' AND public.is_cms_user());

DROP POLICY IF EXISTS "CMS users can update partner logos" ON storage.objects;
CREATE POLICY "CMS users can update partner logos"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'partner-logos' AND public.is_cms_user())
  WITH CHECK (bucket_id = 'partner-logos' AND public.is_cms_user());

DROP POLICY IF EXISTS "Admins can delete partner logos" ON storage.objects;
CREATE POLICY "Admins can delete partner logos"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'partner-logos' AND public.is_cms_user());

-- Baseline seed (NGOs first, alongside Rotary/District/Community/Club partners)
INSERT INTO public.partners (name, category, logo_url, website_url, display_order, published)
SELECT v.name, v.category, v.logo_url, v.website_url, v.display_order, TRUE
FROM (
  VALUES
    ('Siruthuli', 'NGO', '/assets/partners/siruthuli-full.svg', 'https://siruthuli.com', 1),
    ('No Food Waste', 'NGO', '/assets/partners/no-food-waste.png', 'https://nofoodwaste.org', 2),
    ('Bhumi', 'NGO', '/assets/partners/bhumi.png', 'https://bhumi.ngo', 3),
    ('Shanthi Social Services', 'NGO', '/assets/partners/shanthi-social-services.jpg', 'https://shanthisocialservices.org', 4),
    ('Coimbatore Eagles – New Life Sports Football Academy', 'Community Partner', NULL, NULL, 5),
    ('Rotary Club of Coimbatore Texcity', 'Rotary & District', '/assets/partners/rotary-texcity.svg', 'https://rotarytexcity.com', 6),
    ('Rotaract District 3206', 'Rotary & District', '/assets/partners/rotaract-3206-icon.png', 'https://rotaract3206.org', 7),
    ('Rotaract Club of SNS College of Technology', 'Club Partner', '/assets/partners/snsct.png', 'https://snsct.org', 8),
    ('Rotaract Club of Coimbatore Unity', 'Club Partner', '/assets/partners/coimbatore-unity.png', 'https://rotaractcbeunity.in', 9),
    ('Rotaract Club of KAHE', 'Club Partner', '/assets/partners/kahe-color.jpg', 'https://kahedu.edu.in', 10),
    ('Rotaract Club of HICAS', 'Club Partner', '/assets/partners/hicas-color.jpg', 'https://hicas.ac.in', 11)
) AS v(name, category, logo_url, website_url, display_order)
WHERE NOT EXISTS (SELECT 1 FROM public.partners LIMIT 1);
