# Rotaract Club of Lead India Ahead (LIA) — Official Website & Admin CMS

Official web platform for the **Rotaract Club of Lead India Ahead** (Rotaract District 3206, Coimbatore, Club ID: 90062), sponsored by the **Rotary Club of Coimbatore Texcity**.
Built for Rotary Year 2026–27 (`TEAM LIA` · `MAAYON`) with a dark navy and gold editorial design system (`#07111F`, `#0E1F38`, `#152A4A`, `#040812`, `#C9A961`, `#F5F1E8`) paired with a Supabase-powered **Admin CMS**.

---

## Key Pages & Routes

### Public Portal
- **Home (`/`)**: Hero group photo & slogan, About us summary, Leadership spotlight (President + two Secretaries), 4-tile Action Band, Latest 3 Events + Next Meeting strip, and Footer.
- **About (`/about`)**: Who we are, Charter record, Vision & Mission, Theme 2026–27 (`MAAYON` / `TEAM LIA`), Six Avenues of Service, The 4-Way Test, Timeline, Impact figures, and Partners. (`/impact` redirects to `/about`.)
- **Team (`/team`)**: Full 2026–27 Board of Directors separated into **Executive Council** and **General Board**, with profile and appointment-letter modals.
- **Events (`/events`, `/events/:slug`)**: Tabs for **Upcoming**, **Past**, and **Meetings**, with year and category filters, role badges, and public meeting minutes PDF downloads.
- **Projects (`/projects`, `/projects/:slug`)**: Featured project spotlight, category filters, and impact metrics.
- **Flagships (`/flagships`)**: Signature club programmes (Project DHEEMA, Mann Shakthi / Mind Matters, Nalaya Vidiyal, 5-A-Side Kids Football Tournament).
- **Gallery (`/gallery`)**: All Photos and By Album views with full-screen lightbox.
- **Contact (`/contact`)**: Official secretariat contact details and inquiry form.
- **Join (`/join`)**: Two application paths (**Join as a Member** and **Join as a Volunteer**).
- **News & Careers (`/posts`, `/careers`)**: Linked from the footer for articles and career/fellowship opportunities.
- **Zero-Downtime Fallbacks**: Automatically falls back to static verified club records if Supabase is offline or unconfigured.

### Admin CMS (`/admin`)
- **Secure Authentication**: Supabase Auth with server-side Row Level Security (RLS) enforcement and role verification (demo fallback disabled in production builds).
- **Dashboard**: Counts for upcoming events, next meeting, and pending drafts, with shortcuts to add events and meetings.
- **Events Management**: Create, edit, publish/unpublish, archive, manage multi-photo galleries, start/end times, `featured_on_home`, and `upcoming`/`past` status.
- **Meetings & Minutes (`/admin/meetings`)**: Schedule BOD, General Body, and District meetings, upload minutes PDFs to Supabase Storage, and toggle `minutes_public`.
- **Team & Leadership (`/admin/team`)**: Manage board appointments, display order, `show_on_home`, `home_order`, profile photos, and appointment letters.
- **Posts, Projects, Gallery, Careers, Content & Settings**: Full CMS modules with audit logging.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS 3.4
- **Typography**: Playfair Display, Inter, Poppins
- **Routing**: React Router v7
- **Icons**: Lucide React
- **Rich Text**: Tiptap
- **Backend & Database**: Supabase (PostgreSQL, Auth, Storage, RLS)
- **Deployment**: Vercel (SPA rewrites configured in `vercel.json`)

---

## Quick Start

### 1. Prerequisites
- Node.js 20+
- A Supabase project ([supabase.com](https://supabase.com))

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env.local` and fill in your Supabase credentials:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 4. Run Locally
```bash
npm run dev
```
- Public website: `http://localhost:5173` (or next available port if `5173` is in use)
- Admin CMS login: `/admin/login`

---

## Supabase Database & Storage Setup

Run the SQL migrations in order via the **Supabase SQL Editor**:
1. `supabase/migrations/001_initial_schema.sql` — Core tables, triggers, and RLS policies.
2. `supabase/migrations/002_seed_data.sql` — Seed club events, projects, team members, gallery items, and copy.
3. `supabase/migrations/003_storage_policies.sql` — Storage bucket policies for `event-images`, `project-images`, `gallery-images`, and `team-images`.
4. `supabase/migrations/004_cms_v2.sql` — Multi-role RBAC (`super_admin`, `admin`, `editor`, `viewer`) and `audit_logs`.
5. `supabase/migrations/005_careers.sql` — Careers & opportunities module.
6. `supabase/migrations/006_admin_transition.sql` — Primary admin governance setup.
7. `supabase/migrations/007_redesign_cms.sql` — `events` (`end_date`, `featured_on_home`, `event_status`), `team_members` (`show_on_home`, `home_order`), `meetings` table, and `meeting-minutes` storage bucket.

---

## Production Deployment (Vercel)

`vercel.json` includes SPA routing rewrites to `/index.html`.
Set these Environment Variables in your Vercel Project Settings:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
