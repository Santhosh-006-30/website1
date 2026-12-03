import React from "react";
import { Link } from "react-router-dom";

interface HeroProps {
  onExploreClick?: () => void;
  onMeetClick?: () => void;
  onOpenJoinModal?: () => void;
}

export const Hero: React.FC<HeroProps> = () => {
  return (
    <section
      id="hero"
      className="relative mt-16 sm:mt-20 bg-[#040812] border-b border-[rgba(245,241,232,0.12)]"
    >
      <div className="relative w-full min-h-[520px] sm:min-h-[600px] lg:min-h-[660px] overflow-hidden">
        {/* Club group photo (hard crop, faces kept clear below/right) */}
        <img
          src="/assets/events/the-one.jpg"
          alt="Rotaract Club of Lead India Ahead members at the 13th Installation Ceremony"
          loading="eager"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />

        {/* Subtle flat/directional scrim top-left so text reads cleanly and faces stay clear */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#07111F]/55 md:bg-transparent md:bg-gradient-to-br md:from-[#07111F]/90 md:via-[#07111F]/45 md:to-transparent"
        />

        {/* Top-left editorial slogan block */}
        <div className="relative z-10 max-w-[1200px] mx-auto px-6 pt-12 pb-16 sm:pt-16 md:pt-20">
          <div className="max-w-xl space-y-5">
            <p className="font-nav text-xs font-semibold uppercase tracking-[0.16em] text-[#C9A961]">
              Rotaract Club of Lead India Ahead
            </p>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#F5F1E8] leading-[1.1] tracking-tight">
              Together, we lead.{" "}
              <span className="block">
                Together, <em className="italic font-normal text-[#F5F1E8]">we serve.</em>
              </span>
              <span className="block mt-1 text-2xl sm:text-3xl font-normal italic text-[#C9A961]">
                Together, we grow.
              </span>
            </h1>

            <p className="font-nav text-xs uppercase tracking-[0.12em] text-[#F5F1E8]/80">
              District 3206 · Coimbatore · Rotary Year 2026–27
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-6">
              <Link
                to="/about"
                className="font-nav text-xs font-semibold uppercase tracking-[0.12em] text-[#C9A961] hover:text-[#A88842] border-b border-[#C9A961] pb-1 transition-colors"
              >
                About the club →
              </Link>
              <Link
                to="/events"
                className="font-nav text-xs font-semibold uppercase tracking-[0.12em] text-[#F5F1E8] hover:text-[#C9A961] transition-colors"
              >
                Upcoming &amp; past events →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
