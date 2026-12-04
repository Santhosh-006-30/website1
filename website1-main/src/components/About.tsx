import { Link } from "react-router-dom";
import { Section } from "./Section";

export const About = () => {
  return (
    <Section id="about" className="bg-transparent border-b border-[rgba(201,169,97,0.16)]">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-5 space-y-5">
          <div className="space-y-3">
            <p className="font-nav text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A961]">
              About us
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F1E8] leading-tight">
              A fellowship of students and young professionals in{" "}
              <em className="italic font-normal">Coimbatore.</em>
            </h2>
          </div>

          <div className="bg-white border border-[rgba(201,169,97,0.45)] p-4 sm:p-5 max-w-sm shadow-sm">
            <img
              src="/assets/logos/maayon-theme.png"
              alt="MAAYON — Rtr. Hariharan B, President 2026–27, Rotaract Club of Lead India Ahead"
              className="w-full h-auto object-contain"
            />
          </div>
        </div>

        <div className="lg:col-span-7 space-y-5 text-base text-[#8E9DAE] leading-relaxed">
          <p className="text-[#F5F1E8] text-lg leading-relaxed">
            Since 2012, the Rotaract Club of Lead India Ahead has brought together passionate young
            changemakers to learn, lead, and serve.
          </p>
          <p>
            We are a team of students and working professionals dedicated to transforming communities
            and cultivating future-ready leaders. Operating within Rotaract District 3206 and
            proudly sponsored by the Rotary Club of Coimbatore Texcity, our initiatives bridge youth
            passion with institutional accountability.
          </p>
          <div className="pt-2">
            <Link
              to="/about"
              className="inline-block font-nav text-xs font-semibold uppercase tracking-[0.12em] text-[#C9A961] hover:text-[#A88842] transition-colors"
            >
              Read our story, mission &amp; impact →
            </Link>
          </div>
        </div>
      </div>
    </Section>
  );
};
