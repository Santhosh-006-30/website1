-- ============================================================
-- Add Email & Profession fields to Team Members
-- Migration: 010_team_member_details.sql
-- ============================================================

ALTER TABLE public.team_members
  ADD COLUMN IF NOT EXISTS email TEXT,
  ADD COLUMN IF NOT EXISTS profession TEXT;

-- Sync missing blood_group values from verified static directory
UPDATE public.team_members
SET blood_group = 'B+ve'
WHERE blood_group IS NULL
  AND LOWER(name) IN ('rtr. nagaraj', 'rtr. guruprasath s');
