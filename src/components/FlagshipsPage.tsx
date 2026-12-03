import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { FLAGSHIP_PROGRAMMES } from "../data/flagships";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { SEO } from "./SEO";
import { getCanonicalUrl } from "../config/site";

export const FlagshipsPage: React.FC = () => {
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
        title="Flagship Programmes | Rotaract Club of Lead India Ahead"
        description="Signature programmes of the Rotaract Club of Lead India Ahead: Project DHEEMA, Mann Shakthi / Mind Matters, Nalaya Vidiyal, and the 5-A-Side Kids Football Tournament."
        canonicalUrl={getCanonicalUrl("/flagships")}
      />

      <Navbar />

      <main id="main-content" className="flex-grow pt-24 sm:pt-28 pb-20">
        <section className="py-12 md:py-16 border-b border-[rgba(245,241,232,0.12)]">
          <div className="max-w-[1200px] mx-auto px-6 space-y-4">
            <p className="font-nav text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A961]">
              Signature Programmes
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#F5F1E8] leading-tight">
              Flagship <em className="italic font-normal">initiatives</em>
            </h1>
            <p className="max-w-2xl text-base text-[#8E9DAE] leading-relaxed">
              Recurring community, health, mental wellness, and youth sports programmes defining the
              Rotaract Club of Lead India Ahead across District 3206.
            </p>
          </div>
        </section>

        <section className="py-12 md:py-16">
          <div className="max-w-[1200px] mx-auto px-6 space-y-10">
            {FLAGSHIP_PROGRAMMES.map((item) => (
              <article
                key={item.id}
                id={item.id}
                className="scroll-mt-28 grid grid-cols-1 lg:grid-cols-12 bg-[#152A4A] border border-[rgba(245,241,232,0.12)]"
              >
                <div className="lg:col-span-5 aspect-[16/10] lg:aspect-auto bg-[#040812] overflow-hidden border-b lg:border-b-0 lg:border-r border-[rgba(245,241,232,0.12)]">
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="eager"
                    decoding="async"
                    className="w-full h-full object-cover object-center"
                  />
                </div>

                <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="px-2.5 py-0.5 bg-[#C9A961] text-[#07111F] font-nav text-[11px] font-semibold uppercase tracking-[0.1em]">
                        {item.cadence}
                      </span>
                      <span className="font-nav text-[11px] uppercase tracking-[0.12em] text-[#8E9DAE]">
                        {item.avenue}
                      </span>
                    </div>

                    <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F1E8]">
                      {item.title}
                    </h2>
                    <p className="font-nav text-xs uppercase tracking-[0.1em] text-[#C9A961]">
                      {item.subtitle}
                    </p>
                    <p className="text-sm sm:text-base text-[#8E9DAE] leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[rgba(245,241,232,0.12)]">
                      {item.metrics.map((m) => (
                        <div key={m.label}>
                          <div className="font-display text-lg font-semibold text-[#C9A961]">
                            {m.value}
                          </div>
                          <div className="font-nav text-[11px] uppercase tracking-[0.08em] text-[#8E9DAE]">
                            {m.label}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-[rgba(245,241,232,0.12)]">
                      <p className="text-xs text-[#8E9DAE]">
                        Partners: {item.partners.join(" · ")}
                      </p>
                      <Link
                        to={item.relatedPath}
                        className="font-nav text-xs font-semibold uppercase tracking-[0.12em] text-[#C9A961] hover:text-[#A88842] shrink-0"
                      >
                        {item.relatedLabel} →
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};
