import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { CLUB_INFO } from "../data/club";
import { TEAM_MEMBERS } from "../data/team";
import type { TeamMember } from "../types";
import { getPublishedTeamMembers } from "../services/team";
import { mapDbTeamMemberToPublic } from "../lib/publicQueries";
import { getAssetUrl } from "../config/site";

const MemberGroupIcon = () => (
  <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10 shrink-0">
    <circle cx="24" cy="14" r="4.5" />
    <path d="M16.5 30c0-4.2 3.4-7 7.5-7s7.5 2.8 7.5 7v2H16.5v-2z" />
    <circle cx="13" cy="18" r="3.2" />
    <path d="M7.5 31c0-3 2.4-5.2 5.5-5.2 1.2 0 2.3.3 3.2.9" />
    <circle cx="35" cy="18" r="3.2" />
    <path d="M40.5 31c0-3-2.4-5.2-5.5-5.2-1.2 0-2.3.3-3.2.9" />
  </svg>
);

const VolunteerHandsIcon = () => (
  <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10 shrink-0">
    <path d="M14 27V14.5a1.5 1.5 0 0 1 3 0V22" />
    <path d="M17 22V11.5a1.5 1.5 0 0 1 3 0V22" />
    <path d="M20 22V13a1.5 1.5 0 0 1 3 0v13.5" />
    <path d="M14 23.5l-2.2-2.2a1.5 1.5 0 0 0-2.1 2.1l4.8 6.4A6 6 0 0 0 19.3 32H21" />
    <path d="M27 25V12.5a1.5 1.5 0 0 1 3 0V21" />
    <path d="M30 21V10.5a1.5 1.5 0 0 1 3 0V21" />
    <path d="M33 21V13.5a1.5 1.5 0 0 1 3 0V26a6.5 6.5 0 0 1-6.5 6.5h-2.5A5.5 5.5 0 0 1 21.5 27v-3.5" />
    <path d="M16 37h17" />
  </svg>
);

const ExchangeIdeasIcon = () => (
  <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10 shrink-0">
    <path d="M18.5 34h5" />
    <path d="M19.5 37.5h3" />
    <path d="M16 29.5c-1.8-1.5-2.8-3.6-2.8-6 0-4.3 3.5-7.8 7.8-7.8s7.8 3.5 7.8 7.8c0 2.4-1 4.5-2.8 6l-.8 1.5h-8.4l-.8-1.5z" />
    <path d="M21 21v5" />
    <circle cx="33.5" cy="14.5" r="4" />
    <path d="M33.5 8.5v1.6M33.5 18.9v1.6M27.5 14.5h1.6M37.9 14.5h1.6M29.3 10.3l1.1 1.1M36.6 17.6l1.1 1.1M37.7 10.3l-1.1 1.1M30.4 17.6l-1.1 1.1" />
    <path d="M13 13a10 10 0 0 1 9.5-5" />
    <path d="M38 25.5a10 10 0 0 1-7 6.5" />
  </svg>
);

const ServiceProjectsIcon = () => (
  <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10 shrink-0">
    <circle cx="24" cy="16.5" r="4" />
    <path d="M24 9v1.8M24 22.2V24M16.5 16.5h1.8M29.7 16.5h1.8M18.7 11.2l1.3 1.3M28 20.5l1.3 1.3M29.3 11.2L28 12.5M20 20.5l-1.3 1.3" />
    <path d="M22.2 16.5l1.2 1.2 2.4-2.4" />
    <path d="M9 32.5h5.5a3 3 0 0 1 2.2 1l2.8 3h10.8a2.2 2.2 0 0 0 0-4.4H24.5" />
    <path d="M12.5 32.5l4-3.2c1.2-.9 2.8-1.1 4.2-.6l7.8 2.4" />
    <path d="M9 32.5v6h6v-6" />
  </svg>
);

const ACTION_TILES = [
  {
    label: "Become a Member",
    to: "/join?type=rotaractor",
    bgClass: "bg-[#F7A626] hover:bg-[#FCA923]",
    Icon: MemberGroupIcon,
  },
  {
    label: "Volunteer",
    to: "/join?type=volunteer",
    bgClass: "bg-[#EA541D] hover:bg-[#F35B23]",
    Icon: VolunteerHandsIcon,
  },
  {
    label: "Exchange Ideas",
    to: "/contact",
    bgClass: "bg-[#F7A626] hover:bg-[#FCA923]",
    Icon: ExchangeIdeasIcon,
  },
  {
    label: "Service Projects",
    to: "/projects",
    bgClass: "bg-[#EA541D] hover:bg-[#F35B23]",
    Icon: ServiceProjectsIcon,
  },
];

function selectClubPresident(members: TeamMember[]): TeamMember {
  return (
    members.find(
      (m) =>
        m.homeOrder === 1 ||
        m.position.toLowerCase().includes("club president") ||
        m.roleCategory === "PRESIDENT",
    ) || TEAM_MEMBERS[0]
  );
}

export const ActionBand = () => {
  const [president, setPresident] = useState<TeamMember>(() => selectClubPresident(TEAM_MEMBERS));

  useEffect(() => {
    let isMounted = true;
    getPublishedTeamMembers()
      .then((rows) => {
        if (isMounted && rows && rows.length > 0) {
          const publicMembers = rows.map(mapDbTeamMemberToPublic);
          setPresident(selectClubPresident(publicMembers));
        }
      })
      .catch(() => {
        // Fallback to static TEAM_MEMBERS president
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const yearsOfExistence = Math.max(14, new Date().getFullYear() - CLUB_INFO.established);

  return (
    <section className="relative pt-16 sm:pt-20 pb-16 sm:pb-20 scroll-mt-24">
      {/* Upper Rotary Navy Backdrop that cleanly frames the overlapping white President card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 bottom-[110px] sm:bottom-[145px] bg-gradient-to-b from-[#09274C] via-[#0D3566] to-[#0B2D57] border-t border-[rgba(201,169,97,0.22)]"
      />

      <div className="site-container relative z-10">
        {/* Centered Existence Heading matching reference layout */}
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-lg sm:text-2xl font-light text-white/95 tracking-wide">
            {CLUB_INFO.shortName} Coimbatore, in its over
          </p>
          <h2 className="mt-1.5 text-3xl sm:text-5xl font-bold text-white tracking-tight leading-tight">
            {yearsOfExistence} years of existence
          </h2>
        </div>

        {/* Four Alternating Amber-Gold & Terracotta-Orange Action Tiles */}
        <div className="mt-10 sm:mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {ACTION_TILES.map(({ label, to, bgClass, Icon }) => (
            <Link
              key={label}
              to={to}
              className={`group ${bgClass} text-white px-5 py-6 sm:py-7 flex items-center justify-center gap-3.5 shadow-[0_14px_30px_-10px_rgba(3,12,28,0.65)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:shadow-[0_20px_36px_-10px_rgba(3,12,28,0.85)]`}
            >
              <span className="transition-transform duration-300 group-hover:scale-105">
                <Icon />
              </span>
              <span className="font-nav text-sm sm:text-[15px] font-medium tracking-wide text-white">
                {label}
              </span>
            </Link>
          ))}
        </div>

        {/* Overlapping White President's Message Card */}
        <div className="mt-10 sm:mt-14 max-w-5xl mx-auto bg-white text-[#1E293B] shadow-[0_24px_60px_-15px_rgba(2,8,20,0.65)] border border-slate-200/80 p-6 sm:p-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-7 sm:gap-10 items-center">
            <div className="md:col-span-4">
              <div className="aspect-square w-full max-w-[260px] mx-auto md:max-w-none overflow-hidden bg-gradient-to-b from-[#0D2140] via-[#09182F] to-[#061021] border border-slate-200 shadow-sm">
                <img
                  src={getAssetUrl(president.image || "/assets/members/hariharan.jpg", "/assets/members/hariharan.jpg")}
                  alt={president.name}
                  loading="eager"
                  decoding="async"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>

            <div className="md:col-span-8 space-y-4">
              <div>
                <p className="font-nav text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                  PRESIDENT&apos;S
                </p>
                <h3 className="font-display text-3xl sm:text-4xl font-bold text-[#0B1B34] tracking-tight mt-0.5">
                  MESSAGE
                </h3>
                <div className="w-10 h-1 bg-[#94A3B8] mt-3 rounded-full" />
              </div>

              <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                {president.bio ||
                  "Leading Team LIA under our presidential theme MAAYON for Rotary Year 2026–27 is a collective commitment to service, leadership, and fellowship across Coimbatore."}
              </p>

              <p className="text-sm text-slate-600 leading-relaxed">
                Through our flagship initiatives — Project DHEEMA, Mann Shakthi, Nalaya Vidiyal, and
                community partnerships across Rotaract District 3206 — we empower young leaders to
                create purposeful, measurable change together.
              </p>

              <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-display text-base font-semibold text-[#0B1B34]">
                    {president.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {president.position} · {president.term} · {CLUB_INFO.clubName}
                  </p>
                </div>

                <Link
                  to="/team"
                  className="inline-flex items-center gap-1.5 font-nav text-xs font-semibold uppercase tracking-[0.12em] text-[#EA541D] hover:text-[#0B2D57] transition-colors"
                >
                  <span>Meet our team</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
