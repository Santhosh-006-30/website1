import type { CSSProperties } from "react";
import { Images } from "lucide-react";
import type { EventPhoto } from "../lib/publicQueries";

interface EventPhotoStageProps {
  photos: EventPhoto[];
  title: string;
  variant: "detail" | "card";
  fallbackUrl?: string;
}

const DEFAULT_FALLBACK = "/assets/events/the-one.jpg";

function repeatToMin<T>(items: T[], minCount: number): T[] {
  if (items.length === 0) return [];
  const repeats = Math.max(1, Math.ceil(minCount / items.length));
  return Array.from({ length: repeats }).flatMap(() => items);
}

/**
 * Renders event photography cleanly: a static full image when only one exists,
 * or a seamless right-to-left continuous marquee loop when multiple photos exist.
 */
export const EventPhotoStage = ({
  photos,
  title,
  variant,
  fallbackUrl = DEFAULT_FALLBACK,
}: EventPhotoStageProps) => {
  const normalizedPhotos: EventPhoto[] =
    photos.length > 0
      ? photos
      : variant === "card"
      ? [{ url: fallbackUrl, caption: null }]
      : [];

  if (normalizedPhotos.length === 0) {
    return null;
  }

  const handleImgError = (target: HTMLImageElement) => {
    if (!target.src.includes(fallbackUrl)) {
      target.src = fallbackUrl;
    }
  };

  // Single photo: static full view
  if (normalizedPhotos.length === 1) {
    const single = normalizedPhotos[0];
    if (variant === "detail") {
      return (
        <div className="w-full bg-[#040812] border-b border-[rgba(245,241,232,0.12)] flex items-center justify-center p-2 sm:p-4">
          <img
            src={single.url}
            alt={single.caption || title}
            onError={(e) => handleImgError(e.currentTarget)}
            className="w-full h-auto max-h-[85vh] object-contain mx-auto"
          />
        </div>
      );
    }

    return (
      <img
        src={single.url}
        alt={single.caption || title}
        loading="eager"
        decoding="async"
        onError={(e) => handleImgError(e.currentTarget)}
        className="w-full h-full object-cover object-center"
      />
    );
  }

  // Multiple photos: dynamic continuous right-to-left loop
  if (variant === "detail") {
    const groupSlides = repeatToMin(normalizedPhotos, 4);
    const durationSec = Math.max(20, groupSlides.length * 6);

    return (
      <div className="w-full bg-[#040812] border-b border-[rgba(245,241,232,0.12)] py-4 sm:py-6 relative">
        <div className="px-4 sm:px-6 pb-3 flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 px-3 py-1 bg-[#152A4A]/90 border border-[rgba(201,169,97,0.4)] font-nav text-[11px] font-semibold uppercase tracking-[0.1em] text-[#E4C77B]">
            <Images className="w-3.5 h-3.5" />
            <span>{normalizedPhotos.length} Event Photos</span>
          </span>
          <span className="font-nav text-[10px] uppercase tracking-[0.1em] text-[#8E9DAE]">
            Hover to pause
          </span>
        </div>

        <div
          className="lia-marquee-viewport"
          style={{ "--marquee-duration": `${durationSec}s` } as CSSProperties}
        >
          <div className="lia-marquee-track">
            {[0, 1].map((groupIdx) => (
              <div
                key={groupIdx}
                aria-hidden={groupIdx === 1}
                className="flex items-stretch gap-4 sm:gap-6 pr-4 sm:pr-6 shrink-0"
              >
                {groupSlides.map((photo, slideIdx) => (
                  <figure
                    key={`${groupIdx}-${slideIdx}-${photo.url}`}
                    className="group/slide shrink-0 w-[84vw] sm:w-[68vw] md:w-[54vw] lg:w-[44vw] max-w-[780px] bg-[#07111F] border border-[rgba(245,241,232,0.14)] hover:border-[#E4C77B]/65 transition-colors duration-300 flex flex-col justify-between overflow-hidden"
                  >
                    <div className="w-full h-[260px] sm:h-[380px] md:h-[460px] flex items-center justify-center bg-[#040812] p-2 overflow-hidden">
                      <img
                        src={photo.url}
                        alt={photo.caption || `${title} photo ${(slideIdx % normalizedPhotos.length) + 1}`}
                        loading="eager"
                        decoding="async"
                        onError={(e) => handleImgError(e.currentTarget)}
                        className="w-full h-full object-contain mx-auto transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/slide:scale-[1.03]"
                      />
                    </div>
                    {photo.caption && (
                      <figcaption className="px-4 py-2.5 text-xs text-[#8E9DAE] border-t border-[rgba(245,241,232,0.12)] truncate">
                        {photo.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Card variant with multiple photos: horizontal filmstrip moving right-to-left inside the card media box
  const cardSlides = repeatToMin(normalizedPhotos, 3);
  const durationSec = Math.max(10, cardSlides.length * 4);
  return (
    <div className="relative w-full h-full bg-[#040812] overflow-hidden">
      <div
        className="lia-marquee-viewport h-full"
        style={{ "--marquee-duration": `${durationSec}s` } as CSSProperties}
      >
        <div className="lia-marquee-track h-full">
          {[0, 1].map((groupIdx) => (
            <div
              key={groupIdx}
              aria-hidden={groupIdx === 1}
              className="flex items-stretch gap-1.5 pr-1.5 h-full shrink-0"
            >
              {cardSlides.map((photo, idx) => (
                <div
                  key={`${groupIdx}-${idx}-${photo.url}`}
                  className="h-full w-64 sm:w-72 shrink-0 overflow-hidden bg-[#040812]"
                >
                  <img
                    src={photo.url}
                    alt={photo.caption || title}
                    loading="eager"
                    decoding="async"
                    onError={(e) => handleImgError(e.currentTarget)}
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <span className="pointer-events-none absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1 px-2 py-0.5 bg-[#040812]/85 border border-[rgba(201,169,97,0.5)] text-[10px] font-nav font-semibold uppercase tracking-wider text-[#E4C77B]">
        <Images className="w-3 h-3" />
        {normalizedPhotos.length}
      </span>
    </div>
  );
};
