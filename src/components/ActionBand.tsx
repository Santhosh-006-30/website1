import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Section } from "./Section";

const TILES = [
  {
    title: "Become a Member",
    description: "Join Rotaract LIA as an active student or young professional member in District 3206.",
    to: "/join?type=member",
  },
  {
    title: "Volunteer",
    description: "Contribute your time and skills to health camps, youth sports, and community drives.",
    to: "/join?type=volunteer",
  },
  {
    title: "Exchange Ideas",
    description: "Collaborate with us on joint club initiatives, fellowships, and district partnerships.",
    to: "/contact",
  },
  {
    title: "Service Projects",
    description: "Explore documented grassroots programmes and measurable community impact.",
    to: "/projects",
  },
];

export const ActionBand = () => {
  return (
    <Section className="lia-band">
      <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="font-nav text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A961]">
            Get involved
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F1E8]">
            Four ways to <em className="italic font-normal">participate</em>
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {TILES.map((tile) => (
          <Link
            key={tile.title}
            to={tile.to}
            className="group bg-[#152A4A] border border-[rgba(245,241,232,0.12)] hover:border-[#C9A961] p-6 flex flex-col justify-between transition-colors"
          >
            <div className="space-y-3">
              <h3 className="font-display text-xl font-semibold text-[#F5F1E8] group-hover:text-[#C9A961] transition-colors">
                {tile.title}
              </h3>
              <p className="text-sm text-[#8E9DAE] leading-relaxed">
                {tile.description}
              </p>
            </div>
            <div className="pt-6 flex items-center gap-2 font-nav text-xs font-semibold uppercase tracking-[0.12em] text-[#C9A961] group-hover:text-[#A88842]">
              <span>Explore</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
            </div>
          </Link>
        ))}
      </div>
    </Section>
  );
};
