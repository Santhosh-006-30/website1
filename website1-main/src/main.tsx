import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import './index.css';
import App from './App.tsx';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AnalyticsTracker } from './components/AnalyticsTracker';

const AdminApp = lazy(() => import('./admin/AdminApp').then(m => ({ default: m.AdminApp })));
const AboutPage = lazy(() => import('./components/AboutPage').then(m => ({ default: m.AboutPage })));
const FlagshipsPage = lazy(() => import('./components/FlagshipsPage').then(m => ({ default: m.FlagshipsPage })));
const BulletinsPage = lazy(() => import('./components/BulletinsPage').then(m => ({ default: m.BulletinsPage })));
const ContactPage = lazy(() => import('./components/ContactPage').then(m => ({ default: m.ContactPage })));
const JoinPage = lazy(() => import('./components/JoinPage').then(m => ({ default: m.JoinPage })));
const CareersPage = lazy(() => import('./components/CareersPage').then(m => ({ default: m.CareersPage })));
const CareerDetailPage = lazy(() => import('./components/CareerDetailPage').then(m => ({ default: m.CareerDetailPage })));
const EventsPage = lazy(() => import('./components/EventsPage').then(m => ({ default: m.EventsPage })));
const EventDetailPage = lazy(() => import('./components/EventDetailPage').then(m => ({ default: m.EventDetailPage })));
const ProjectsPage = lazy(() => import('./components/ProjectsPage').then(m => ({ default: m.ProjectsPage })));
const ProjectDetailPage = lazy(() => import('./components/ProjectDetailPage').then(m => ({ default: m.ProjectDetailPage })));
const GalleryPage = lazy(() => import('./components/GalleryPage').then(m => ({ default: m.GalleryPage })));
const PostsPage = lazy(() => import('./components/PostsPage').then(m => ({ default: m.PostsPage })));
const PostDetailPage = lazy(() => import('./components/PostDetailPage').then(m => ({ default: m.PostDetailPage })));
const TeamPage = lazy(() => import('./components/TeamPage').then(m => ({ default: m.TeamPage })));
const NotFoundPage = lazy(() => import('./components/NotFoundPage').then(m => ({ default: m.NotFoundPage })));

const RouteLoadingFallback = () => (
  <div className="min-h-screen bg-[#07111F] flex items-center justify-center p-4">
    <div className="w-8 h-8 rounded-full border-2 border-[#C9A961]/20 border-t-[#C9A961] animate-spin" />
  </div>
);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <AnalyticsTracker />
          <ThemeProvider>
            <AuthProvider>
              <Suspense fallback={<RouteLoadingFallback />}>
                <Routes>
                  <Route path="/admin/*" element={<AdminApp />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/impact" element={<Navigate to="/about" replace />} />
                  <Route path="/flagships" element={<FlagshipsPage />} />
                  <Route path="/bulletins" element={<BulletinsPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/join" element={<JoinPage />} />
                  <Route path="/careers" element={<CareersPage />} />
                  <Route path="/careers/:slug" element={<CareerDetailPage />} />
                  <Route path="/events" element={<EventsPage />} />
                  <Route path="/events/:slug" element={<EventDetailPage />} />
                  <Route path="/projects" element={<ProjectsPage />} />
                  <Route path="/projects/:slug" element={<ProjectDetailPage />} />
                  <Route path="/gallery" element={<GalleryPage />} />
                  <Route path="/posts" element={<PostsPage />} />
                  <Route path="/posts/:slug" element={<PostDetailPage />} />
                  <Route path="/team" element={<TeamPage />} />
                  <Route path="/" element={<App />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </Suspense>
            </AuthProvider>
          </ThemeProvider>
        </BrowserRouter>
      </MotionConfig>
    </ErrorBoundary>
  </StrictMode>,
);
