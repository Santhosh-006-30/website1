import React, { useState, useEffect, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { PROJECTS } from "../data/projects";
import type { Project as PublicProject } from "../types";
import { getPublishedProjects } from "../services/projects";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { SEO } from "./SEO";
import { SITE_CONFIG, getCanonicalUrl, getAssetUrl } from "../config/site";

function mapDbProjectToPublicProject(dbProj: any): PublicProject {
  const staticMatch = PROJECTS.find(
    (p) => p.id === dbProj.id || p.slug === dbProj.slug
  );
  const dbImage =
    dbProj.cover_image_url && dbProj.cover_image_url.trim() !== ""
      ? dbProj.cover_image_url
      : null;
  const staticImage = staticMatch?.image ?? "/assets/events/football.jpg";
  return {
    id: dbProj.id,
    title: dbProj.title,
    slug: dbProj.slug,
    category: dbProj.category ?? staticMatch?.category ?? "Community Service",
    date:
      dbProj.project_date ??
      `${dbProj.year ?? staticMatch?.year ?? new Date().getFullYear()}`,
    year: dbProj.year ?? staticMatch?.year ?? new Date().getFullYear(),
    description: dbProj.description ?? staticMatch?.description ?? "",
    shortDescription:
      dbProj.short_description ??
      dbProj.description ??
      staticMatch?.shortDescription ??
      "",
    image: getAssetUrl(dbImage ?? staticImage),
    featured:
      dbProj.featured !== null && dbProj.featured !== undefined
        ? Boolean(dbProj.featured)
        : Boolean(staticMatch?.featured),
    impactMetrics:
      dbProj.impact_metrics ?? staticMatch?.impactMetrics ?? undefined,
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

export const ProjectsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const catParam = searchParams.get("category");

  const [projectsList, setProjectsList] = useState<PublicProject[]>(() =>
    PROJECTS.map((p) => ({ ...p, image: getAssetUrl(p.image) }))
  );
  const [selectedCategory, setSelectedCategory] = useState(
    catParam ? catParam.toUpperCase() : "ALL"
  );

  useEffect(() => {
    if (catParam) {
      setSelectedCategory(catParam.toUpperCase());
    } else {
      setSelectedCategory("ALL");
    }
  }, [catParam]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });

    let isMounted = true;
    getPublishedProjects()
      .then((data) => {
        if (isMounted && data && data.length > 0) {
          setProjectsList(data.map(mapDbProjectToPublicProject));
        }
      })
      .catch((err) => {
        console.warn("Could not load projects from database, using fallback:", err);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const categories = [
    { label: "All Categories", value: "ALL" },
    { label: "Community Service & Sports", value: "COMMUNITY" },
    { label: "Health & Wellness", value: "HEALTH" },
    { label: "Sports & Youth Development", value: "SPORTS" },
  ];

  const featuredProject = useMemo(
    () => projectsList.find((p) => p.featured) || projectsList[0],
    [projectsList]
  );

  const filteredProjects = useMemo(() => {
    return projectsList.filter(
      (proj) =>
        selectedCategory === "ALL" ||
        proj.category.toUpperCase().includes(selectedCategory)
    );
  }, [projectsList, selectedCategory]);

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Projects & Initiatives | Rotaract Club of Lead India Ahead",
    url: getCanonicalUrl("/projects"),
    isPartOf: {
      "@type": "WebSite",
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.siteUrl,
    },
  };

  return (
    <div className="min-h-screen bg-[#07111F] text-[#F5F1E8] flex flex-col">
      <SEO
        title="Projects & Initiatives | Rotaract Club of Lead India Ahead"
        description="Service projects with measurable outcomes led by the Rotaract Club of Lead India Ahead."
        canonicalPath="/projects"
        jsonLd={collectionJsonLd}
      />

      <Navbar />

      <main id="main-content" className="flex-grow pt-24 sm:pt-28 pb-20">
        {/* Header */}
        <section className="py-12 md:py-16 border-b border-[rgba(245,241,232,0.12)]">
          <div className="max-w-[1200px] mx-auto px-6 space-y-4">
            <p className="font-nav text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A961]">
              Service Projects
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#F5F1E8]">
              Projects &amp; <em className="italic font-normal">impact</em>
            </h1>
            <p className="max-w-2xl text-base text-[#8E9DAE] leading-relaxed">
              Community service, public health education, mental wellness advocacy, and youth sports
              initiatives with measurable outcomes.
            </p>
          </div>
        </section>

        {/* Featured Project */}
        {featuredProject && selectedCategory === "ALL" && (
          <section className="py-12 border-b border-[rgba(245,241,232,0.12)]">
            <div className="max-w-[1200px] mx-auto px-6">
              <p className="font-nav text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A961] mb-4">
                Featured Project
              </p>
              <Link
                to={`/projects/${featuredProject.slug}`}
                className="group grid grid-cols-1 lg:grid-cols-12 bg-[#152A4A] border border-[rgba(245,241,232,0.12)] hover:border-[#C9A961] transition-colors"
              >
                <div className="lg:col-span-6 aspect-[16/10] lg:aspect-auto bg-[#040812] overflow-hidden">
                  <img
                    src={featuredProject.image}
                    alt={featuredProject.title}
                    className="w-full h-full object-cover object-center"
                  />
                </div>
                <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between space-y-5">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="px-2.5 py-0.5 bg-[#C9A961] text-[#07111F] font-nav text-[11px] font-semibold uppercase tracking-[0.1em]">
                        {featuredProject.date}
                      </span>
                      <span className="font-nav text-[11px] uppercase tracking-[0.12em] text-[#8E9DAE]">
                        {featuredProject.category}
                      </span>
                    </div>
                    <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F1E8] group-hover:text-[#C9A961] transition-colors">
                      {featuredProject.title}
                    </h2>
                    <p className="text-sm text-[#8E9DAE] leading-relaxed">
                      {featuredProject.description}
                    </p>
                  </div>

                  {featuredProject.impactMetrics && featuredProject.impactMetrics.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[rgba(245,241,232,0.12)]">
                      {featuredProject.impactMetrics.map((m) => (
                        <div key={m.label}>
                          <div className="font-display text-lg font-semibold text-[#C9A961]">
                            {m.value}
                          </div>
                          <div className="font-nav text-[10px] uppercase tracking-[0.08em] text-[#8E9DAE]">
                            {m.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </Link>
            </div>
          </section>
        )}

        {/* Filter & Project Grid */}
        <section className="py-12 md:py-16">
          <div className="max-w-[1200px] mx-auto px-6 space-y-8">
            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => {
                const active = selectedCategory === cat.value;
                return (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setSelectedCategory(cat.value)}
                    className={`px-4 py-2 font-nav text-xs font-semibold uppercase tracking-[0.1em] border transition-colors cursor-pointer ${
                      active
                        ? "bg-[#C9A961] text-[#07111F] border-[#C9A961]"
                        : "bg-[#152A4A] text-[#F5F1E8] border-[rgba(245,241,232,0.12)] hover:border-[#C9A961]"
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredProjects.map((proj) => (
                <Link
                  key={proj.id}
                  to={`/projects/${proj.slug}`}
                  className="group bg-[#152A4A] border border-[rgba(245,241,232,0.12)] hover:border-[#C9A961] transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[16/9] bg-[#040812] overflow-hidden border-b border-[rgba(245,241,232,0.12)]">
                      <img
                        src={proj.image}
                        alt={proj.title}
                        loading="eager"
                        decoding="async"
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                    <div className="p-6 space-y-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="px-2.5 py-0.5 bg-[#C9A961] text-[#07111F] font-nav text-[11px] font-semibold uppercase tracking-[0.1em]">
                          {proj.date}
                        </span>
                        <span className="font-nav text-[11px] uppercase tracking-[0.1em] text-[#8E9DAE]">
                          {proj.category}
                        </span>
                      </div>
                      <h3 className="font-display text-2xl font-semibold text-[#F5F1E8] group-hover:text-[#C9A961] transition-colors">
                        {proj.title}
                      </h3>
                      <p className="text-sm text-[#8E9DAE] leading-relaxed line-clamp-3">
                        {proj.shortDescription || proj.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 py-4 border-t border-[rgba(245,241,232,0.12)] flex items-center justify-between text-xs">
                    <span className="text-[#8E9DAE]">
                      {proj.impactMetrics && proj.impactMetrics[0]
                        ? `${proj.impactMetrics[0].value} ${proj.impactMetrics[0].label}`
                        : "Verified Impact"}
                    </span>
                    <span className="font-nav text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9A961]">
                      Project Record →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};
