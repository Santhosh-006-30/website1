import { useState, useEffect, type CSSProperties } from "react";
import { STATIC_PARTNERS, type PublicPartner } from "../data/partners";
import { getPublishedPartners, mapDbPartnerToPublic } from "../services/partners";

function getMonogram(name: string): string {
  const words = name
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0 && !["of", "and", "the"].includes(w.toLowerCase()));
  if (words.length === 0) return "LIA";
  if (words.length === 1) return words[0].slice(0, 3).toUpperCase();
  return words
    .slice(0, 3)
    .map((w) => w[0].toUpperCase())
    .join("");
}

export const PartnersMarquee = () => {
  const [partners, setPartners] = useState<PublicPartner[]>(STATIC_PARTNERS);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    getPublishedPartners()
      .then((rows) => {
        if (isMounted && rows && rows.length > 0) {
          setPartners(rows.map(mapDbPartnerToPublic));
        }
      })
      .catch((err) => {
        console.warn("Could not load partners from database, using fallback:", err);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  // Keep NGOs prioritized first while respecting display order
  const ordered = [...partners].sort((a, b) => {
    const aNgo = a.category === "NGO" ? 0 : 1;
    const bNgo = b.category === "NGO" ? 0 : 1;
    if (aNgo !== bNgo) return aNgo - bNgo;
    return a.displayOrder - b.displayOrder;
  });

  const loopItems =
    ordered.length > 1 && ordered.length < 6
      ? Array.from({ length: Math.ceil(6 / ordered.length) }).flatMap(() => ordered)
      : ordered;
  const durationSec = Math.max(24, loopItems.length * 4.2);

  const renderCard = (partner: PublicPartner, cardKey: string, isDuplicateGroup: boolean) => {
    const isActive = hoveredKey === cardKey;
    const content = (
      <div
        onPointerEnter={(e) => {
          if (e.pointerType !== "touch") setHoveredKey(cardKey);
        }}
        onPointerLeave={(e) => {
          if (e.pointerType !== "touch") {
            setHoveredKey((prev) => (prev === cardKey ? null : prev));
          }
        }}
        className={`lia-event-card w-[210px] sm:w-[240px] shrink-0 group lia-card-interactive p-5 flex flex-col items-center justify-between text-center gap-3.5 ${
          isActive
            ? "lia-event-card-active -translate-y-2 scale-[1.04] z-20 border-[#E4C77B] shadow-[0_20px_44px_-14px_rgba(2,8,20,0.9),0_0_24px_-8px_rgba(228,199,123,0.4)]"
            : "hover:-translate-y-2 hover:scale-[1.04] hover:z-20"
        }`}
      >
        <div className="w-full h-24 sm:h-28 bg-[#FAF8F2] border border-white/25 group-hover:border-[#E4C77B] px-4 py-3 flex items-center justify-center overflow-hidden transition-colors duration-300">
          {partner.logoUrl ? (
            <img
              src={partner.logoUrl}
              alt={partner.name}
              loading="eager"
              decoding="async"
              className="max-h-full max-w-full object-contain transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#0A1830] to-[#1A3868] border border-[#C9A961]/70 flex items-center justify-center font-display text-base font-bold tracking-wider text-[#E4C77B]">
              {getMonogram(partner.name)}
            </div>
          )}
        </div>

        <h3 className="font-display text-sm sm:text-base font-semibold text-[#F5F1E8] group-hover:text-[#E4C77B] transition-colors leading-snug line-clamp-2 min-h-[2.5rem] flex items-center justify-center">
          {partner.name}
        </h3>
      </div>
    );

    if (partner.websiteUrl) {
      return (
        <a
          key={cardKey}
          href={partner.websiteUrl}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={isDuplicateGroup ? -1 : undefined}
          className="flex"
        >
          {content}
        </a>
      );
    }

    return (
      <div key={cardKey} className="flex">
        {content}
      </div>
    );
  };

  return (
    <section className="py-16 md:py-20">
      <div className="site-container">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="font-nav text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A961]">
              NGOs &amp; Partners
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F1E8]">
              Partner NGOs &amp; collaborating organizations
            </h2>
          </div>
          {ordered.length > 1 && (
            <span className="font-nav text-[11px] uppercase tracking-[0.12em] text-[#8E9DAE] shrink-0">
              {ordered.length} organizations · Hover to pause
            </span>
          )}
        </div>
      </div>

      {ordered.length === 1 ? (
        <div className="site-container py-4">
          {renderCard(ordered[0], `single-${ordered[0].id}`, false)}
        </div>
      ) : ordered.length > 1 ? (
        <div
          className={`lia-marquee-viewport lia-marquee-edge-fade py-6 ${
            hoveredKey ? "lia-marquee-paused" : ""
          }`}
          style={{ "--marquee-duration": `${durationSec}s` } as CSSProperties}
        >
          <div className="lia-marquee-track">
            {[0, 1].map((groupIdx) => (
              <div
                key={groupIdx}
                aria-hidden={groupIdx === 1}
                className="flex items-stretch gap-5 pr-5 shrink-0"
              >
                {loopItems.map((partner, idx) =>
                  renderCard(partner, `${groupIdx}-${idx}-${partner.id}`, groupIdx === 1)
                )}
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
};
