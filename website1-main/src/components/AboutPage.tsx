import React, { useEffect } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { MILESTONES } from "../data/journey";
import { CLUB_INFO } from "../data/club";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { SEO } from "./SEO";
import { getCanonicalUrl } from "../config/site";

// Hide unconfirmed club-wide impact totals until verified with club officers.
const SHOW_CONFIRMED_IMPACT_FIGURES = false;

const IMPACT_FIGURES: { value: string; label: string }[] = [];

const AVENUES = [
  {
    number: "01",
    title: "Community service",
    description:
      "Delivering grassroots solutions for civic welfare, anti-drug and anti-violence awareness, and public service campaigns.",
    to: "/projects?category=COMMUNITY",
  },
  {
    number: "02",
    title: "Youth and education",
    description:
      "Supporting student growth, academic coaching, school drives, and equipping underserved youth with learning resources.",
    to: "/flagships#nalaya-vidiyal",
  },
  {
    number: "03",
    title: "Health and wellness",
    description:
      "Promoting physical wellness, hepatitis screenings (Project DHEEMA), and youth psychological well-being (Mann Shakthi).",
    to: "/flagships#dheema",
  },
  {
    number: "04",
    title: "Environmental action",
    description:
      "Conducting tree plantations, conservation awareness, and eco-initiatives dedicated to building sustainable living spaces.",
    to: "/projects",
  },
  {
    number: "05",
    title: "Club service / leadership",
    description:
      "Empowering Rotaractors through executive governance, district assemblies (TAKEOFF, FLIGHT PATH), and ethical leadership.",
    to: "/events",
  },
  {
    number: "06",
    title: "Professional development",
    description:
      "Conducting masterclasses in technology, editorial design, media editing, public speaking, and team management.",
    to: "/projects",
  },
];

const PARTNERS = [
  {
    name: "Rotary Club of Coimbatore Texcity",
    role: "Sponsor and charter club",
  },
  {
    name: "Rotaract District 3206",
    role: "District organization",
  },
  {
    name: "Rotaract Club of SNS College of Technology",
    role: "Partner — DHEEMA",
  },
  {
    name: "Rotaract Club of Coimbatore Unity",
    role: "Partner — DHEEMA",
  },
  {
    name: "Rotaract Club of Coimbatore Gaalaxy",
    role: "Partner — MIND MATTERS",
  },
  {
    name: "Rotaract Club of KAHE",
    role: "Partner — FUSION",
  },
  {
    name: "Coimbatore Eagles – New Life Sports Football Academy",
    role: "Partner — Kids Football",
  },
  {
    name: "Rotaract Club of HICAS",
    role: "Partner — MIND MATTERS, LAYOUT",
  },
  {
    name: "Rotaract Club of Madras Cosmos",
    role: "Partner — MIND MATTERS",
  },
];

export const AboutPage: React.FC = () => {
  useEffect(() => {
    if (!window.location.hash) {
      window.scrollTo({ top: 0, behavior: "instant" });
    } else {
      const el = document.getElementById(window.location.hash.replace("#", ""));
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#07111F] text-[#F5F1E8] flex flex-col">
      <SEO
        title="About Team LIA | Rotaract Club of Lead India Ahead"
        description="Learn about the Rotaract Club of Lead India Ahead — chartered in 2012 under Rotary Club of Coimbatore Texcity in Rotaract District 3206."
        canonicalUrl={getCanonicalUrl("/about")}
      />

      <Navbar />

      <main id="main-content" className="flex-grow pt-24 sm:pt-28">
        {/* Page Header & Who We Are */}
        <section className="py-16 md:py-24 border-b border-[rgba(245,241,232,0.12)]">
          <div className="max-w-[1200px] mx-auto px-6">
            <p className="font-nav text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A961] mb-3">
              About the club · Est. 2012 · Club ID {CLUB_INFO.clubId} · {CLUB_INFO.district}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#F5F1E8] max-w-3xl leading-tight mb-8">
              Who we <em className="italic font-normal">are</em>
            </h1>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-7 space-y-5 text-base text-[#8E9DAE] leading-relaxed">
                <p className="text-[#F5F1E8] text-lg leading-relaxed">
                  Since 2012, the Rotaract Club of Lead India Ahead has brought together passionate
                  young changemakers to learn, lead, and serve.
                </p>
                <p>
                  We are a team of students and working professionals dedicated to transforming
                  communities and cultivating future-ready leaders. Operating within Rotaract
                  District 3206 and proudly sponsored by the Rotary Club of Coimbatore Texcity, our
                  initiatives bridge youth passion with institutional accountability.
                </p>
                <p>
                  Chartered under Rotaract District 3206 (Club ID: 90062), Lead India Ahead serves
                  as a vital platform for youth to learn, lead, and serve with enduring purpose.
                </p>
              </div>

              {/* Club Facts Card */}
              <div className="lg:col-span-5 bg-[#152A4A] border border-[rgba(245,241,232,0.12)] p-6 sm:p-8 space-y-4">
                <h2 className="font-nav text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A961]">
                  Charter Record
                </h2>
                <dl className="divide-y divide-[rgba(245,241,232,0.12)] text-sm">
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-[#8E9DAE]">Established</dt>
                    <dd className="text-[#F5F1E8] font-medium">2012 (13+ years)</dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-[#8E9DAE]">District</dt>
                    <dd className="text-[#F5F1E8] font-medium">{CLUB_INFO.district}</dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-[#8E9DAE]">Club ID</dt>
                    <dd className="text-[#F5F1E8] font-medium">{CLUB_INFO.clubId}</dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-[#8E9DAE]">Sponsor Club</dt>
                    <dd className="text-[#F5F1E8] font-medium text-right">{CLUB_INFO.sponsorClub}</dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-[#8E9DAE]">Location</dt>
                    <dd className="text-[#F5F1E8] font-medium text-right">{CLUB_INFO.location}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </section>

        {/* Mission & Vision */}
        <section className="lia-band py-16 md:py-20">
          <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[#152A4A] border border-[rgba(245,241,232,0.12)] p-8 space-y-3">
              <p className="font-nav text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A961]">
                Vision
              </p>
              <p className="font-display text-xl sm:text-2xl text-[#F5F1E8] leading-snug">
                “To be a leading platform that empowers youth to become responsible leaders and
                compassionate community contributors.”
              </p>
            </div>

            <div className="bg-[#152A4A] border border-[rgba(245,241,232,0.12)] p-8 space-y-3">
              <p className="font-nav text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A961]">
                Mission
              </p>
              <p className="font-display text-xl sm:text-2xl text-[#F5F1E8] leading-snug">
                “To foster youth leadership, execute impactful community service, and build lasting
                fellowship through purposeful action.”
              </p>
            </div>
          </div>
        </section>

        {/* Theme 2026–27 */}
        <section className="py-16 md:py-20 border-b border-[rgba(245,241,232,0.12)]">
          <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-4 bg-[#040812] border border-[rgba(245,241,232,0.12)] p-6 flex items-center justify-center">
              <img
                src="/assets/logos/maayon-theme.png"
                alt="Presidential Theme MAAYON 2026–27"
                className="max-h-52 w-auto object-contain"
              />
            </div>

            <div className="lg:col-span-8 space-y-4">
              <p className="font-nav text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A961]">
                Theme 2026–27
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F1E8]">
                Presidential theme <em className="italic font-normal">MAAYON</em> · TEAM LIA
              </h2>
              <p className="font-display italic text-xl text-[#C9A961]">
                “Together, We Lead. Together, We Serve. Together, We Grow.”
              </p>
              <p className="text-base text-[#8E9DAE] leading-relaxed">
                Team LIA represents a collective commitment to leadership, service, fellowship and
                meaningful growth. Throughout Rotary Year 2026–27, we strive to create purposeful
                impact, strengthen our community and grow together through service and leadership.
              </p>
            </div>
          </div>
        </section>

        {/* Avenues of Service (Text-led numbered rows 01–06) */}
        <section className="py-16 md:py-24 border-b border-[rgba(245,241,232,0.12)]">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="max-w-2xl mb-12 space-y-3">
              <p className="font-nav text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A961]">
                Avenues of Service
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F1E8]">
                Comprehensive impact across six spheres
              </h2>
              <p className="text-base text-[#8E9DAE] leading-relaxed">
                Rooted in Rotary International values, our avenues of service create comprehensive
                impact across social, athletic, and vocational spheres.
              </p>
            </div>

            <ol className="divide-y divide-[rgba(245,241,232,0.12)] border-t border-b border-[rgba(245,241,232,0.12)]">
              {AVENUES.map((avenue) => (
                <li key={avenue.number}>
                  <Link
                    to={avenue.to}
                    className="group py-6 sm:py-7 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-8 items-center transition-colors hover:bg-[#0E1F38]/50 px-2 sm:px-4"
                  >
                    <div className="md:col-span-4 flex items-baseline gap-4">
                      <span className="font-nav text-xs font-semibold tracking-[0.14em] text-[#C9A961]">
                        {avenue.number}
                      </span>
                      <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#F5F1E8] group-hover:text-[#C9A961] transition-colors">
                        {avenue.title}
                      </h3>
                    </div>

                    <p className="md:col-span-7 text-base text-[#8E9DAE] leading-relaxed">
                      {avenue.description}
                    </p>

                    <div className="md:col-span-1 flex md:justify-end">
                      <ArrowRight
                        className="w-4 h-4 text-[#C9A961] transition-transform group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Guiding Principles */}
        <section
          id="guiding-principles"
          className="lia-band py-16 md:py-24 scroll-mt-24"
        >
          <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-3">
              <p className="font-nav text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A961]">
                Guiding Principles
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F1E8]">
                The 4-Way Test
              </h2>
              <p className="font-nav text-xs font-semibold uppercase tracking-[0.12em] text-[#C9A961] pt-2">
                Motto: Service Above Self
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { n: "01", text: "Is it the TRUTH?" },
                { n: "02", text: "Is it FAIR to all concerned?" },
                { n: "03", text: "Will it build GOODWILL and BETTER FRIENDSHIPS?" },
                { n: "04", text: "Will it be BENEFICIAL to all concerned?" },
              ].map((item) => (
                <div
                  key={item.n}
                  className="bg-[#152A4A] border border-[rgba(245,241,232,0.12)] p-6 space-y-2"
                >
                  <span className="font-nav text-xs font-semibold text-[#C9A961]">
                    {item.n}
                  </span>
                  <p className="font-display text-lg text-[#F5F1E8]">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Timeline Spine (2012–2026) */}
        <section className="py-16 md:py-24 border-b border-[rgba(245,241,232,0.12)]">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="mb-12 space-y-2">
              <p className="font-nav text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A961]">
                Timeline · Est. {CLUB_INFO.established} · Club ID {CLUB_INFO.clubId} · {CLUB_INFO.district}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F1E8]">
                Milestones from <em className="italic font-normal">2012 to 2026</em>
              </h2>
            </div>

            <div className="relative pl-8 sm:pl-12 border-l border-[#C9A961]/70 space-y-10">
              {MILESTONES.map((m) => (
                <article key={m.year + m.title} className="relative space-y-2">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[37px] sm:-left-[53px] top-1.5 w-2.5 h-2.5 bg-[#C9A961] border border-[#07111F]"
                  />
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-block px-3 py-1 bg-[#C9A961] text-[#07111F] font-nav text-xs font-semibold uppercase tracking-[0.12em]">
                      {m.year}
                    </span>
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-[#F5F1E8]">
                    {m.title}
                  </h3>
                  <p className="text-base text-[#8E9DAE] leading-relaxed max-w-3xl">
                    {m.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Impact Figures — shown only once confirmed with club leadership */}
        {SHOW_CONFIRMED_IMPACT_FIGURES && IMPACT_FIGURES.length > 0 && (
          <section className="lia-band py-16 md:py-24">
            <div className="max-w-[1200px] mx-auto px-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div className="space-y-2">
                  <p className="font-nav text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A961]">
                    Impact
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F1E8]">
                    Documented reach
                  </h2>
                </div>
                <Link
                  to="/projects"
                  className="font-nav text-xs font-semibold uppercase tracking-[0.12em] text-[#C9A961] hover:text-[#A88842]"
                >
                  Explore projects →
                </Link>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                {IMPACT_FIGURES.map((stat) => (
                  <div
                    key={stat.label}
                    className="bg-[#152A4A] border border-[rgba(245,241,232,0.12)] p-6 space-y-2"
                  >
                    <div className="font-display text-3xl sm:text-4xl font-semibold text-[#C9A961]">
                      {stat.value}
                    </div>
                    <div className="font-nav text-xs font-medium uppercase tracking-[0.1em] text-[#F5F1E8]">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Partners */}
        <section className="py-16 md:py-24">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="mb-10 space-y-2">
              <p className="font-nav text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A961]">
                Partners
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F1E8]">
                Collaborating clubs &amp; organizations
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {PARTNERS.map((partner) => (
                <div
                  key={partner.name}
                  className="bg-[#152A4A] border border-[rgba(245,241,232,0.12)] p-6 space-y-2"
                >
                  <p className="font-nav text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9A961]">
                    {partner.role}
                  </p>
                  <h3 className="font-display text-lg font-semibold text-[#F5F1E8]">
                    {partner.name}
                  </h3>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};
