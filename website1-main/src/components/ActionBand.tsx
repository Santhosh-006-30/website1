import { Link } from "react-router-dom";
import { ArrowRight, Compass, Users, Lightbulb, HeartHandshake } from "lucide-react";
import { Section } from "./Section";

const TILES = [
  {
    index: "01",
    title: "Flagship Programmes",
    description: "Explore Project DHEEMA, Mann Shakthi, Nalaya Vidiyal, and the 5-A-Side Football Tournament.",
    to: "/flagships",
    icon: Compass,
  },
  {
    index: "02",
    title: "Club Leadership",
    description: "Meet the Executive Council and General Board guiding Rotaract LIA for 2026–27.",
    to: "/team",
    icon: Users,
  },
  {
    index: "03",
    title: "Exchange Ideas",
    description: "Collaborate with us on joint club initiatives, fellowships, and district partnerships.",
    to: "/contact",
    icon: Lightbulb,
  },
  {
    index: "04",
    title: "Service Projects",
    description: "Explore documented grassroots programmes and measurable community impact.",
    to: "/projects",
    icon: HeartHandshake,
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
        {TILES.map((tile) => {
          const Icon = tile.icon;
          return (
            <Link
              key={tile.title}
              to={tile.to}
              className="group lia-tile-contrast relative overflow-hidden p-6 flex flex-col justify-between"
            >
              {/* Top Champagne Gold hairline accent */}
              <span className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#9E7828] via-[#D8B45E] to-[#9E7828] opacity-85 group-hover:opacity-100 transition-opacity" />

              <div>
                <div className="flex items-center justify-between mb-5">
                  <span className="w-9 h-9 bg-[#0B1C36] border border-[#C9A961]/45 flex items-center justify-center text-[#E4C77B] shadow-sm transition-transform duration-300 group-hover:scale-105">
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="font-nav text-[11px] font-semibold tracking-[0.16em] text-[#8C6820]">
                    {tile.index}
                  </span>
                </div>

                <div className="space-y-2.5">
                  <h3 className="font-display text-xl font-semibold text-[#0B1B34] group-hover:text-[#15315B] transition-colors">
                    {tile.title}
                  </h3>
                  <p className="text-sm text-[#394B65] leading-relaxed">
                    {tile.description}
                  </p>
                </div>
              </div>

              <div className="pt-4 mt-6 border-t border-[#0B1B34]/12 flex items-center justify-between font-nav text-xs font-semibold uppercase tracking-[0.12em] text-[#8A6214] group-hover:text-[#0B1B34] transition-colors">
                <span>Explore</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
              </div>
            </Link>
          );
        })}
      </div>
    </Section>
  );
};
