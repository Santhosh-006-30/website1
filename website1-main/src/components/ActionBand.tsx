import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  HeartHandshake,
  Lightbulb,
  Users,
} from "lucide-react";
import { Section } from "./Section";
import { getAssetUrl } from "../config/site";
import type { ApplicationType } from "./JoinSection";

interface AvenueSpotlight {
  id: string;
  index: string;
  shortLabel: string;
  tagline: string;
  title: string;
  summary: string;
  image: string;
  imageAlt: string;
  highlights: string[];
  exploreLabel: string;
  exploreTo: string;
  recommendedRole: ApplicationType;
  recommendedInterest: string;
  icon: React.ComponentType<{ className?: string }>;
}

const AVENUES: AvenueSpotlight[] = [
  {
    id: "dheema",
    index: "01",
    shortLabel: "Public Health & DHEEMA",
    tagline: "Flagship Health Mission",
    title: "Lead real awareness & campus health camps",
    summary:
      "Through Project DHEEMA and community wellness drives, you organize sanitary hygiene workshops, blood donation drives, and stigma-breaking sessions across Coimbatore colleges and schools.",
    image: "/assets/events/dheema.jpg",
    imageAlt: "Rotaract LIA members leading Project DHEEMA community awareness",
    highlights: [
      "Hands-on camp planning & medical partner coordination",
      "Verified community service hours & project certificates",
      "Direct grassroots outreach across schools & neighbourhoods",
    ],
    exploreLabel: "Explore Flagships",
    exploreTo: "/flagships",
    recommendedRole: "rotaractor",
    recommendedInterest: "Public Health Awareness (DHEEMA)",
    icon: Compass,
  },
  {
    id: "sports",
    index: "02",
    shortLabel: "Kids Football & Service",
    tagline: "Grassroots Youth Impact",
    title: "Coach, host tournaments & serve communities",
    summary:
      "From the 5-A-Side Kids Football Tournament with Coimbatore Eagles to Nalaya Vidiyal orphanages and shelter drives, turn weekends into energetic teamwork that changes young lives.",
    image: "/assets/events/football.jpg",
    imageAlt: "Coimbatore Eagles kids football initiative supported by Rotaract LIA",
    highlights: [
      "Weekend volunteering options without heavy weekday load",
      "Partner directly with grassroots academies & local NGOs",
      "Field logistics, event hosting & youth mentorship",
    ],
    exploreLabel: "View Service Projects",
    exploreTo: "/projects",
    recommendedRole: "volunteer",
    recommendedInterest: "Youth Sports & Athletic Events",
    icon: HeartHandshake,
  },
  {
    id: "leadership",
    index: "03",
    shortLabel: "Leadership & District 3206",
    tagline: "Governance & Stage",
    title: "Lead teams across Rotary District 3206",
    summary:
      "Step into club avenues, organize the Annual Installation, represent LIA at District Assemblies, and build real-world confidence running teams, budgets, and stage events.",
    image: "/assets/events/the-one.jpg",
    imageAlt: "Rotaract LIA members at the 13th Installation Ceremony",
    highlights: [
      "Chartered Rotary International Rotaract membership",
      "District-wide leadership & inter-club networking",
      "Speak, anchor & lead 30+ committed peers in Team MAAYON",
    ],
    exploreLabel: "Meet 2026–27 Team",
    exploreTo: "/team",
    recommendedRole: "rotaractor",
    recommendedInterest: "Youth Leadership & Governance",
    icon: Users,
  },
  {
    id: "skills",
    index: "04",
    shortLabel: "Mind Matters & Careers",
    tagline: "Fellowship & Growth",
    title: "Grow your skills, mind & professional circle",
    summary:
      "Join Mind Matters mental wellness circles, tech & career panels, creative media teams, and open fellowships alongside students and young professionals from top Coimbatore institutions.",
    image: "/assets/events/mind-matters.jpg",
    imageAlt: "Mind Matters wellness and skill fellowship session at Rotaract LIA",
    highlights: [
      "Attend an open fellowship first as a Guest Fellow",
      "Build design, PR, tech & event-management portfolios",
      "Cross-campus friendships with SNS, KAHE, HICAS & more",
    ],
    exploreLabel: "Browse Events",
    exploreTo: "/events",
    recommendedRole: "guest",
    recommendedInterest: "Professional Skills & Technology",
    icon: Lightbulb,
  },
];

const CLUB_PROOF_METRICS = [
  { value: "14+", label: "Years Active" },
  { value: "30+", label: "Board Leaders" },
  { value: "RI 3206", label: "Coimbatore" },
];

export const ActionBand = () => {
  const [activeId, setActiveId] = useState<string>(AVENUES[0].id);
  const active = AVENUES.find((item) => item.id === activeId) ?? AVENUES[0];

  const handleApplyWithAvenue = () => {
    window.dispatchEvent(
      new CustomEvent("lia:select-join", {
        detail: {
          roleType: active.recommendedRole,
          interest: active.recommendedInterest,
        },
      }),
    );

    const formEl = document.getElementById("join-application-form");
    if (formEl) {
      formEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <Section className="lia-band">
      <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="font-nav text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A961]">
            Experience LIA
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F1E8]">
            See what you&apos;ll <em className="italic font-normal">actually do</em>
          </h2>
        </div>

        <p className="text-sm text-[#A5B4C7] max-w-md">
          Pick an avenue below to preview real projects — or jump straight into joining with your
          chosen interest pre-selected.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Interactive Avenue Tabs + Credibility Metrics */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4">
          <div className="space-y-3" role="tablist" aria-label="Club Avenues">
            {AVENUES.map((avenue) => {
              const Icon = avenue.icon;
              const isActive = avenue.id === active.id;

              return (
                <button
                  key={avenue.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveId(avenue.id)}
                  className={`w-full text-left p-4 sm:p-5 border transition-all duration-300 cursor-pointer flex items-center justify-between gap-4 ${
                    isActive
                      ? "bg-[#142D54] border-[#E4C77B] shadow-[0_12px_28px_-12px_rgba(0,0,0,0.6)]"
                      : "bg-[#09182F]/80 border-[rgba(245,241,232,0.12)] hover:border-[#C9A961]/55 hover:bg-[#0E2241]"
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      className={`w-10 h-10 shrink-0 flex items-center justify-center border transition-colors ${
                        isActive
                          ? "bg-[#C9A961] border-[#E4C77B] text-[#07111F]"
                          : "bg-[#07111F] border-[rgba(245,241,232,0.16)] text-[#C9A961]"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>

                    <div className="min-w-0">
                      <span className="block font-nav text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C9A961]">
                        {avenue.index} · {avenue.tagline}
                      </span>
                      <span className="block font-display text-lg font-semibold text-[#F5F1E8] truncate">
                        {avenue.shortLabel}
                      </span>
                    </div>
                  </div>

                  <ArrowRight
                    className={`w-4 h-4 shrink-0 transition-transform duration-300 ${
                      isActive ? "text-[#E4C77B] translate-x-0.5" : "text-[#6E7E91]"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Club Credibility Proof Strip */}
          <div className="grid grid-cols-3 gap-3 pt-2">
            {CLUB_PROOF_METRICS.map((metric) => (
              <div
                key={metric.label}
                className="bg-[#07111F]/80 border border-[rgba(245,241,232,0.12)] px-3 py-3 text-center"
              >
                <p className="font-display text-lg sm:text-xl font-semibold text-[#E4C77B]">
                  {metric.value}
                </p>
                <p className="font-nav text-[10px] uppercase tracking-[0.1em] text-[#8E9DAE] mt-0.5">
                  {metric.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: High-Contrast Warm Ivory Interactive Spotlight */}
        <div className="lg:col-span-7 lia-tile-contrast relative overflow-hidden flex flex-col justify-between">
          <span className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#9E7828] via-[#D8B45E] to-[#9E7828] z-10" />

          <div>
            <div className="relative h-52 sm:h-60 w-full overflow-hidden bg-[#0B1C36]">
              <img
                key={active.image}
                src={getAssetUrl(active.image, "")}
                alt={active.imageAlt}
                loading="eager"
                decoding="async"
                className="w-full h-full object-cover object-[center_35%] transition-transform duration-700"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09172E]/85 via-[#09172E]/25 to-transparent" />
              <div className="absolute bottom-4 left-6 right-6 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#07111F]/90 border border-[#C9A961]/55 font-nav text-[10px] font-semibold uppercase tracking-[0.14em] text-[#E4C77B]">
                  <Award className="w-3 h-3" />
                  {active.tagline}
                </span>
                <span className="font-nav text-[11px] font-semibold uppercase tracking-[0.12em] text-[#F5F1E8]/90">
                  Avenue {active.index} of 04
                </span>
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-5">
              <div className="space-y-2.5">
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B1B34] leading-snug">
                  {active.title}
                </h3>
                <p className="text-sm sm:text-[15px] text-[#394B65] leading-relaxed">
                  {active.summary}
                </p>
              </div>

              <ul className="space-y-2 pt-1">
                {active.highlights.map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-sm text-[#1E314D]">
                    <CheckCircle2 className="w-4 h-4 text-[#9E7828] shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="px-6 sm:px-8 pb-6 sm:pb-8 pt-4 border-t border-[#0B1B34]/12 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleApplyWithAvenue}
              className="inline-flex items-center gap-2 px-5 py-3 bg-[#0B1B34] hover:bg-[#15315B] text-[#F5F1E8] font-nav text-xs font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer"
            >
              <span>Join with this interest</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#E4C77B]" />
            </button>

            <Link
              to={active.exploreTo}
              className="inline-flex items-center gap-1.5 font-nav text-xs font-semibold uppercase tracking-[0.12em] text-[#8A6214] hover:text-[#0B1B34] transition-colors"
            >
              <span>{active.exploreLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </Section>
  );
};
