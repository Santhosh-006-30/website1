import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Calendar,
  ArrowLeft,
  Share2,
  Check,
  ExternalLink,
  AlertTriangle,
} from "lucide-react";
import { getPublishedProjectBySlug } from "../services/projects";
import { PROJECTS } from "../data/projects";
import type { Project as PublicProject } from "../types";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { SEO } from "./SEO";
import { SITE_CONFIG, getAbsoluteImageUrl, getAssetUrl } from "../config/site";

function mapDbProjectToPublicProject(dbProj: any): PublicProject {
  const staticMatch = PROJECTS.find(
    (p) => p.id === dbProj.id || p.slug === dbProj.slug
  );
  const dbImage =
    dbProj.cover_image_url && dbProj.cover_image_url.trim() !== ""
      ? dbProj.cover_image_url
      : null;
  return {
    id: dbProj.id,
    title: dbProj.title,
    slug: dbProj.slug,
    category: dbProj.category ?? staticMatch?.category ?? "Community Service",
    date: dbProj.project_date ?? `${dbProj.year ?? staticMatch?.year ?? new Date().getFullYear()}`,
    year: dbProj.year ?? staticMatch?.year ?? new Date().getFullYear(),
    description: dbProj.description ?? staticMatch?.description ?? "",
    shortDescription:
      dbProj.short_description ??
      dbProj.description ??
      staticMatch?.shortDescription ??
      "",
    image: getAssetUrl(dbImage ?? staticMatch?.image ?? "/assets/events/football.jpg"),
    featured:
      dbProj.featured !== null && dbProj.featured !== undefined
        ? Boolean(dbProj.featured)
        : Boolean(staticMatch?.featured),
    impactMetrics: dbProj.impact_metrics ?? staticMatch?.impactMetrics ?? undefined,
    collaborators: Array.isArray(dbProj.collaborators)
      ? dbProj.collaborators
      : staticMatch?.collaborators ?? undefined,
    source: dbProj.source_platform
      ? {
          platform: dbProj.source_platform as any,
          url: dbProj.source_url ?? undefined,
          verified: Boolean(dbProj.source_verified),
        }
      : staticMatch?.source,
  };
}

export const ProjectDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [project, setProject] = useState<PublicProject | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    if (!slug) return;

    let isMounted = true;
    async function load() {
      setLoading(true);
      try {
        const dbProj = await getPublishedProjectBySlug(slug!);
        if (isMounted && dbProj) {
          setProject(mapDbProjectToPublicProject(dbProj));
          return;
        }
        const staticProj = PROJECTS.find((p) => p.slug === slug);
        if (isMounted) setProject(staticProj || null);
      } catch {
        const staticProj = PROJECTS.find((p) => p.slug === slug);
        if (isMounted) setProject(staticProj || null);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    void load();
    return () => {
      isMounted = false;
    };
  }, [slug]);

  const handleShare = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }
    } catch {
      // ignore
    }
  };

  const safeSourceUrl = (url?: string): string | null => {
    if (!url) return null;
    const lower = url.trim().toLowerCase();
    if (lower.startsWith("http://") || lower.startsWith("https://")) {
      return url.trim();
    }
    return null;
  };

  const projectJsonLd = project
    ? {
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: project.title,
        description: project.shortDescription || project.description,
        image: getAbsoluteImageUrl(project.image),
        publisher: {
          "@type": "Organization",
          name: SITE_CONFIG.name,
          url: SITE_CONFIG.siteUrl,
        },
      }
    : undefined;

  return (
    <div className="min-h-screen bg-[#07111F] text-[#F5F1E8] flex flex-col">
      <SEO
        title={loading ? "Loading Project..." : project ? `${project.title} — Project` : "Project Not Found"}
        description={
          project
            ? `${project.title}. ${project.shortDescription || project.description}`
            : "Service projects of the Rotaract Club of Lead India Ahead."
        }
        canonicalPath={project ? `/projects/${project.slug}` : undefined}
        ogImage={project?.image || null}
        noindex={!loading && !project}
        jsonLd={projectJsonLd}
      />

      <Navbar />

      <main className="flex-grow pt-24 sm:pt-28 pb-20">
        <div className="max-w-[1200px] mx-auto px-6 space-y-8">
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 font-nav text-xs font-semibold uppercase tracking-[0.12em] text-[#C9A961] hover:text-[#A88842]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Projects</span>
          </Link>

          {loading ? (
            <div className="bg-[#0E1F38] border border-[rgba(245,241,232,0.12)] p-10 text-sm text-[#8E9DAE]">
              Loading project record…
            </div>
          ) : !project ? (
            <div className="bg-[#0E1F38] border border-[rgba(245,241,232,0.12)] p-10 max-w-xl space-y-4">
              <AlertTriangle className="w-6 h-6 text-[#C9A961]" />
              <h1 className="font-display text-2xl font-semibold text-[#F5F1E8]">
                Project Record Not Found
              </h1>
              <Link to="/projects" className="lia-btn-outline inline-block px-5 py-2.5 text-xs">
                Explore All Projects
              </Link>
            </div>
          ) : (
            <article className="bg-[#0E1F38] border border-[rgba(245,241,232,0.12)]">
              {project.image && (
                <div className="aspect-[16/9] max-h-[460px] w-full bg-[#040812] overflow-hidden border-b border-[rgba(245,241,232,0.12)]">
                  <img
                    src={project.image}
                    alt={project.title}
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              )}

              <div className="p-6 sm:p-10 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[rgba(245,241,232,0.12)]">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="px-3 py-1 bg-[#C9A961] text-[#07111F] font-nav text-xs font-semibold uppercase tracking-[0.1em]">
                      {project.date}
                    </span>
                    <span className="font-nav text-xs uppercase tracking-[0.1em] text-[#8E9DAE]">
                      {project.category}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleShare}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-[#152A4A] border border-[rgba(245,241,232,0.12)] hover:border-[#C9A961] text-xs font-nav uppercase tracking-[0.1em] text-[#F5F1E8] cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-[#C9A961]" /> : <Share2 className="w-3.5 h-3.5 text-[#C9A961]" />}
                    <span>{copied ? "Copied" : "Share"}</span>
                  </button>
                </div>

                <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F1E8]">
                  {project.title}
                </h1>

                {project.impactMetrics && project.impactMetrics.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {project.impactMetrics.map((m) => (
                      <div
                        key={m.label}
                        className="bg-[#152A4A] border border-[rgba(245,241,232,0.12)] p-4"
                      >
                        <div className="font-display text-2xl font-semibold text-[#C9A961]">
                          {m.value}
                        </div>
                        <div className="font-nav text-[11px] uppercase tracking-[0.08em] text-[#8E9DAE] mt-1">
                          {m.label}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="pt-4 border-t border-[rgba(245,241,232,0.12)] space-y-3">
                  <h2 className="font-nav text-xs font-semibold uppercase tracking-[0.12em] text-[#C9A961]">
                    Story &amp; Impact
                  </h2>
                  <p className="text-base text-[#F5F1E8]/90 leading-relaxed whitespace-pre-line">
                    {project.description || project.shortDescription}
                  </p>
                </div>

                {project.collaborators && project.collaborators.length > 0 && (
                  <div className="pt-4 border-t border-[rgba(245,241,232,0.12)] space-y-2">
                    <h3 className="font-nav text-xs font-semibold uppercase tracking-[0.12em] text-[#C9A961]">
                      Collaborators
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {project.collaborators.map((partner, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1 bg-[#152A4A] border border-[rgba(245,241,232,0.12)] text-xs text-[#F5F1E8]"
                        >
                          {partner}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {project.source && safeSourceUrl(project.source.url) && (
                  <div className="pt-4 border-t border-[rgba(245,241,232,0.12)] flex flex-wrap items-center justify-between gap-4">
                    <span className="text-xs text-[#8E9DAE] flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-[#C9A961]" />
                      Source: {project.source.platform}
                    </span>
                    <a
                      href={safeSourceUrl(project.source.url)!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-nav text-xs font-semibold uppercase tracking-[0.1em] text-[#C9A961] hover:text-[#A88842]"
                    >
                      <span>View Source</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>
            </article>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};
