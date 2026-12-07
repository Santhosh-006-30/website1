import React, { useState, useEffect, useMemo } from "react";
import { FileText, GraduationCap, X, Building, Search } from "lucide-react";
import { TEAM_MEMBERS } from "../data/team";
import type { TeamMember } from "../types";
import { getPublishedTeamMembers } from "../services/team";
import { mapDbTeamMemberToPublic } from "../lib/publicQueries";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { SEO } from "./SEO";
import { getCanonicalUrl, getAssetUrl } from "../config/site";

function normalizeName(s?: string) {
  return (s || "")
    .toLowerCase()
    .replace(/rtr\.?\s*/i, "")
    .replace(/ipp\.?\s*/i, "")
    .replace(/pp\.?\s*/i, "")
    .trim();
}

export const TeamPage: React.FC = () => {
  const [membersList, setMembersList] = useState<TeamMember[]>(TEAM_MEMBERS);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [showLetterModal, setShowLetterModal] = useState<TeamMember | null>(null);

  useEffect(() => {
    if (!window.location.hash) {
      window.scrollTo({ top: 0, behavior: "instant" });
    } else {
      const el = document.getElementById(window.location.hash.replace("#", ""));
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }

    let isMounted = true;
    getPublishedTeamMembers()
      .then((data) => {
        if (isMounted && data && data.length > 0) {
          const dbMapped = data.map(mapDbTeamMemberToPublic);
          const merged = dbMapped.map((dbMember) => {
            const staticMatch = TEAM_MEMBERS.find(
              (s) =>
                s.id === dbMember.id ||
                normalizeName(s.name) === normalizeName(dbMember.name)
            );
            if (!staticMatch) return dbMember;
            return {
              ...staticMatch,
              ...dbMember,
              image: dbMember.image || staticMatch.image,
              letterImage: dbMember.letterImage || staticMatch.letterImage,
            };
          });
          setMembersList(merged);
        }
      })
      .catch((err) => {
        console.warn("Could not load team members from database, using static fallback:", err);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedMember && !showLetterModal) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedMember(null);
        setShowLetterModal(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedMember, showLetterModal]);

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return membersList;
    return membersList.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.position.toLowerCase().includes(q) ||
        (m.collegeOrCompany && m.collegeOrCompany.toLowerCase().includes(q))
    );
  }, [membersList, searchQuery]);

  const executiveCouncil = useMemo(
    () => filteredMembers.filter((m) => m.isExecutive),
    [filteredMembers]
  );

  const generalBoard = useMemo(
    () => filteredMembers.filter((m) => !m.isExecutive),
    [filteredMembers]
  );

  const renderMemberCard = (member: TeamMember) => (
    <article
      key={member.id}
      onClick={() => setSelectedMember(member)}
      role="button"
      tabIndex={0}
      aria-label={`View profile of ${member.name}`}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setSelectedMember(member);
        }
      }}
      className="group lia-card-interactive flex flex-col justify-between cursor-pointer"
    >
      <div>
        <div className="relative aspect-square w-full overflow-hidden bg-gradient-to-b from-[#0D2140] via-[#09182F] to-[#061021] border-b border-[rgba(245,241,232,0.12)]">
          {member.image ? (
            <>
              <img
                src={getAssetUrl(member.image, "")}
                alt={member.name}
                loading="eager"
                decoding="async"
                className="w-full h-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#081428]/75 to-transparent" />
            </>
          ) : (
            <div className="w-full h-full flex items-center justify-center font-display text-2xl text-[#C9A961]">
              {member.name.slice(0, 2).toUpperCase()}
            </div>
          )}
        </div>

        <div className="p-5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-nav text-[11px] font-semibold uppercase tracking-[0.1em] text-[#C9A961]">
              {member.position}
            </span>
            <span className="font-nav text-[10px] text-[#8E9DAE] shrink-0">
              {member.term}
            </span>
          </div>

          <h3 className="font-display text-lg font-semibold text-[#F5F1E8] group-hover:text-[#C9A961] transition-colors leading-snug">
            {member.name}
          </h3>
        </div>
      </div>

      <div className="px-5 py-3 border-t border-[rgba(245,241,232,0.12)] flex items-center justify-between gap-2 text-xs text-[#8E9DAE]">
        <span className="truncate">{member.collegeOrCompany || "Rotaract District 3206"}</span>
        {member.letterImage && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowLetterModal(member);
            }}
            className="font-nav text-[10px] font-semibold uppercase tracking-[0.1em] text-[#C9A961] hover:text-[#A88842] shrink-0 flex items-center gap-1 cursor-pointer"
          >
            <FileText className="w-3 h-3" />
            <span>Letter</span>
          </button>
        )}
      </div>
    </article>
  );

  return (
    <div className="min-h-screen lia-page text-[#F5F1E8] flex flex-col">
      <SEO
        title="Team LIA 2026–27 | Rotaract Club of Lead India Ahead"
        description="Meet the Executive Council and General Board leading the Rotaract Club of Lead India Ahead for Rotary Year 2026–27."
        canonicalUrl={getCanonicalUrl("/team")}
      />

      <Navbar />

      <main id="main-content" className="flex-grow pt-24 sm:pt-28 pb-20">
        {/* Header */}
        <section className="py-12 md:py-16 border-b border-[rgba(245,241,232,0.12)]">
          <div className="site-container flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-4">
              <p className="font-nav text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A961]">
                Board of Directors · Rotary Year 2026–27
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#F5F1E8] leading-tight">
                Team LIA <em className="italic font-normal">directory</em>
              </h1>
              <p className="text-base text-[#8E9DAE] leading-relaxed">
                Executive Council and General Board leading club service, community initiatives, and
                district fellowship in Coimbatore.
              </p>
            </div>

            <div className="relative w-full md:w-72 shrink-0">
              <Search className="w-4 h-4 text-[#8E9DAE] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, role, college..."
                aria-label="Search team members"
                className="w-full pl-10 pr-4 py-2.5 bg-[#152A4A] border border-[rgba(245,241,232,0.12)] text-sm text-[#F5F1E8] placeholder-[#8E9DAE] focus:outline-none focus:border-[#C9A961]"
              />
            </div>
          </div>
        </section>

        {/* Executive Council */}
        <section id="executive" className="scroll-mt-28 py-12 md:py-16 border-b border-[rgba(245,241,232,0.12)]">
          <div className="site-container">
            <div className="flex items-baseline justify-between mb-8">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F1E8]">
                Executive Council
              </h2>
              <span className="font-nav text-xs uppercase tracking-[0.12em] text-[#8E9DAE]">
                {executiveCouncil.length} members
              </span>
            </div>

            {executiveCouncil.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-5 gap-6">
                {executiveCouncil.map(renderMemberCard)}
              </div>
            ) : (
              <p className="text-sm text-[#8E9DAE]">No Executive Council members match your search.</p>
            )}
          </div>
        </section>

        {/* General Board */}
        <section id="general" className="scroll-mt-28 py-12 md:py-16">
          <div className="site-container">
            <div className="flex items-baseline justify-between mb-8">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F1E8]">
                General Board
              </h2>
              <span className="font-nav text-xs uppercase tracking-[0.12em] text-[#8E9DAE]">
                {generalBoard.length} members
              </span>
            </div>

            {generalBoard.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-5 gap-6">
                {generalBoard.map(renderMemberCard)}
              </div>
            ) : (
              <p className="text-sm text-[#8E9DAE]">No General Board members match your search.</p>
            )}
          </div>
        </section>
      </main>

      {/* Member Profile Modal */}
      {selectedMember && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="member-modal-title"
        >
          <div
            onClick={() => setSelectedMember(null)}
            className="fixed inset-0 bg-[#040812]/85"
          />

          <div className="relative max-w-lg w-full bg-[#0E1F38] border border-[rgba(245,241,232,0.12)] z-10 p-6 sm:p-8 max-h-[92vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setSelectedMember(null)}
              className="absolute top-4 right-4 p-2 text-[#8E9DAE] hover:text-[#F5F1E8] cursor-pointer"
              aria-label="Close profile modal"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-4">
              {selectedMember.image && (
                <div className="w-36 h-36 bg-[#081428] border border-[rgba(201,169,97,0.35)] overflow-hidden">
                  <img
                    src={getAssetUrl(selectedMember.image, "")}
                    alt={selectedMember.name}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              )}

              <div>
                <p className="font-nav text-xs font-semibold uppercase tracking-[0.12em] text-[#C9A961]">
                  {selectedMember.position} · {selectedMember.term}
                </p>
                <h3
                  id="member-modal-title"
                  className="font-display text-2xl font-semibold text-[#F5F1E8] mt-1"
                >
                  {selectedMember.name}
                </h3>
              </div>

              {selectedMember.bio && (
                <p className="text-sm text-[#8E9DAE] leading-relaxed border-t border-b border-[rgba(245,241,232,0.12)] py-4">
                  {selectedMember.bio}
                </p>
              )}

              {selectedMember.collegeOrCompany && (
                <div className="flex items-center gap-2 text-xs text-[#F5F1E8]">
                  <Building className="w-4 h-4 text-[#C9A961] shrink-0" />
                  <span>{selectedMember.collegeOrCompany}</span>
                </div>
              )}

              {!selectedMember.collegeOrCompany && selectedMember.department && (
                <div className="flex items-center gap-2 text-xs text-[#F5F1E8]">
                  <GraduationCap className="w-4 h-4 text-[#C9A961] shrink-0" />
                  <span>{selectedMember.department}</span>
                </div>
              )}

              {(selectedMember.linkedin || selectedMember.instagram) && (
                <div className="flex items-center gap-4 pt-2 text-xs font-nav uppercase tracking-[0.1em]">
                  {selectedMember.linkedin && (
                    <a
                      href={selectedMember.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#C9A961] hover:text-[#A88842]"
                    >
                      LinkedIn →
                    </a>
                  )}
                  {selectedMember.instagram && (
                    <a
                      href={selectedMember.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#C9A961] hover:text-[#A88842]"
                    >
                      Instagram →
                    </a>
                  )}
                </div>
              )}

              {selectedMember.letterImage && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      const m = selectedMember;
                      setSelectedMember(null);
                      setShowLetterModal(m);
                    }}
                    className="lia-btn-outline w-full py-3 text-xs flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <FileText className="w-4 h-4" />
                    <span>View Official Appointment Letter</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Appointment Letter Modal */}
      {showLetterModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="letter-modal-title"
        >
          <div
            onClick={() => setShowLetterModal(null)}
            className="fixed inset-0 bg-[#040812]/90"
          />

          <div className="relative max-w-2xl w-full bg-[#0E1F38] border border-[rgba(245,241,232,0.12)] z-10 p-5 max-h-[92vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-[rgba(245,241,232,0.12)]">
              <div className="min-w-0 pr-4">
                <div id="letter-modal-title" className="font-display text-lg font-semibold text-[#F5F1E8] truncate">
                  Appointment Letter — {showLetterModal.name}
                </div>
                <div className="font-nav text-xs text-[#C9A961] truncate">
                  {showLetterModal.position} · {showLetterModal.term}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowLetterModal(null)}
                className="p-2 text-[#8E9DAE] hover:text-[#F5F1E8] cursor-pointer"
                aria-label="Close letter modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto mt-4 p-3 bg-[#040812] flex items-center justify-center">
              {showLetterModal.letterImage && (
                <img
                  src={showLetterModal.letterImage}
                  alt={`Appointment letter of ${showLetterModal.name}`}
                  className="max-h-[70vh] w-auto max-w-full object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};
