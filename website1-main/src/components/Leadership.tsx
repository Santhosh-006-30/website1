import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { TEAM_MEMBERS } from "../data/team";
import type { TeamMember } from "../types";
import { getPublishedTeamMembers } from "../services/team";
import { mapDbTeamMemberToPublic, selectHomeLeadership } from "../lib/publicQueries";
import { getAssetUrl } from "../config/site";
import { Section } from "./Section";

export const Leadership = () => {
  const [membersList, setMembersList] = useState<TeamMember[]>(TEAM_MEMBERS);

  useEffect(() => {
    let isMounted = true;
    getPublishedTeamMembers()
      .then((data) => {
        if (isMounted && data && data.length > 0) {
          setMembersList(data.map(mapDbTeamMemberToPublic));
        }
      })
      .catch((err) => {
        console.warn("Could not load team members from database, using static fallback:", err);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const homeLeaders = selectHomeLeadership(membersList);

  return (
    <Section id="leadership" className="bg-transparent">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
        <div className="space-y-2">
          <p className="font-nav text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A961]">
            Leadership
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F1E8]">
            Meet our team <em className="italic font-normal">2026–27</em>
          </h2>
        </div>

        <Link
          to="/team"
          className="font-nav text-xs font-semibold uppercase tracking-[0.12em] text-[#C9A961] hover:text-[#A88842] transition-colors shrink-0"
        >
          View full team →
        </Link>
      </div>

      {/* President + two Secretaries only */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {homeLeaders.map((member) => (
          <article
            key={member.id}
            className="group lia-card-interactive flex flex-col"
          >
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

            <div className="p-6 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <p className="font-nav text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9A961]">
                  {member.position}
                </p>
                <h3 className="font-display text-xl font-semibold text-[#F5F1E8] mt-1">
                  {member.name}
                </h3>
                {member.bio && (
                  <p className="text-sm text-[#8E9DAE] leading-relaxed mt-3 line-clamp-3">
                    {member.bio}
                  </p>
                )}
              </div>

              {member.collegeOrCompany && (
                <p className="pt-3 border-t border-[rgba(245,241,232,0.12)] text-xs text-[#8E9DAE]">
                  {member.collegeOrCompany}
                </p>
              )}
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
};
