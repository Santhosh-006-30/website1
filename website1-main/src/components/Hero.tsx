import React from "react";
import { Link } from "react-router-dom";
import { MottoSignature } from "./MottoSignature";

interface HeroProps {
  onExploreClick?: () => void;
  onMeetClick?: () => void;
  onOpenJoinModal?: () => void;
}

export const Hero: React.FC<HeroProps> = () => {
  return (
    <section
      id="hero"
      className="mt-16 sm:mt-20 bg-[#07111F] border-b border-[rgba(245,241,232,0.12)]"
    >
      <div className="max-w-[1200px] mx-auto px-6 py-12 sm:py-16 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Top-left slogan block */}
          <div className="lg:col-span-5 space-y-6 pt-1">
            <p className="font-nav text-xs font-semibold uppercase tracking-[0.16em] text-[#C9A961]">
              Rotaract Club of Lead India Ahead
            </p>

            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#F5F1E8] leading-[1.1] tracking-tight">
              Together, we lead.{" "}
              <span className="block">
                Together, <em className="italic font-normal">we serve.</em>
              </span>
              <span className="block">
                Together, <em className="italic font-normal text-[#C9A961]">we grow.</em>
              </span>
            </h1>

            <MottoSignature />

            <p className="font-nav text-xs uppercase tracking-[0.12em] text-[#8E9DAE]">
              Est. 2012 · Club ID 90062 · District 3206 · Coimbatore
            </p>

            {/* Two button levels only: gold outline primary, text link with arrow secondary */}
            <div className="pt-2 flex flex-wrap items-center gap-6">
              <Link
                to="/join"
                className="lia-btn-outline px-6 py-3 text-xs"
              >
                Join Team LIA
              </Link>
              <Link
                to="/about"
                className="font-nav text-xs font-semibold uppercase tracking-[0.12em] text-[#C9A961] hover:text-[#A88842] transition-colors"
              >
                About the club →
              </Link>
            </div>
          </div>

          {/* Unobstructed hard-cropped installation photograph (no overlay, clear faces) */}
          <div className="lg:col-span-7 bg-[#040812] border border-[rgba(245,241,232,0.12)] overflow-hidden">
            <div className="aspect-[16/10] sm:aspect-[16/11] w-full overflow-hidden">
              <img
                src="/assets/events/the-one.jpg"
                alt="Rotaract Club of Lead India Ahead members at the 13th Installation Ceremony"
                loading="eager"
                decoding="async"
                className="w-full h-full object-cover object-center"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
