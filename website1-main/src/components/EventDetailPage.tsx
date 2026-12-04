import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Calendar,
  Clock,
  MapPin,
  ArrowLeft,
  Share2,
  Check,
  ExternalLink,
  AlertTriangle,
} from "lucide-react";
import {
  getPublishedEventBySlug,
  getPublishedEventImages,
  getPublishedEvents,
} from "../services/events";
import { EVENTS } from "../data/events";
import type { Event as PublicEvent } from "../types";
import type { EventImage } from "../types/supabase";
import { mapDbEventToPublicEvent } from "../lib/publicQueries";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { SEO } from "./SEO";
import { SITE_CONFIG, getAbsoluteImageUrl } from "../config/site";
import { buildEventPhotos } from "../lib/publicQueries";
import { EventPhotoStage } from "./EventPhotoStage";

const ROLE_LABELS: Record<string, string> = {
  ORGANIZER: "Organizer",
  CO_ORGANIZER: "Joint",
  PARTICIPANT: "Participant",
  REPRESENTATIVE: "District",
};

export const EventDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [event, setEvent] = useState<PublicEvent | null>(null);
  const [galleryImages, setGalleryImages] = useState<EventImage[]>([]);
  const [allEvents, setAllEvents] = useState<PublicEvent[]>(EVENTS);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    if (!slug) return;

    let isMounted = true;
    async function load() {
      setLoading(true);
      setGalleryImages([]);
      try {
        const [dbEvent, dbList] = await Promise.all([
          getPublishedEventBySlug(slug!),
          getPublishedEvents().catch(() => []),
        ]);
        if (isMounted && dbList && dbList.length > 0) {
          setAllEvents(dbList.map((ev) => mapDbEventToPublicEvent(ev)));
        }
        if (isMounted && dbEvent) {
          setEvent(mapDbEventToPublicEvent(dbEvent));
          const imgs = await getPublishedEventImages(dbEvent.id).catch(() => []);
          if (isMounted) setGalleryImages(imgs);
          return;
        }
        const staticEvent = EVENTS.find((e) => e.slug === slug);
        if (isMounted) setEvent(staticEvent || null);
      } catch {
        const staticEvent = EVENTS.find((e) => e.slug === slug);
        if (isMounted) setEvent(staticEvent || null);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    void load();
    return () => {
      isMounted = false;
    };
  }, [slug]);

  const handleShare = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }
    } catch {
      // ignore
    }
  };

  const safeSourceUrl = (url?: string): string | null => {
    if (!url) return null;
    const lower = url.trim().toLowerCase();
    if (lower.startsWith("http://") || lower.startsWith("https://")) {
      return url.trim();
    }
    return null;
  };

  const eventJsonLd = event
    ? {
        "@context": "https://schema.org",
        "@type": "Event",
        name: event.title,
        description: event.shortDescription || event.description,
        ...(event.date ? { startDate: new Date(event.date).toISOString() } : {}),
        location: {
          "@type": "Place",
          name: event.location || "Coimbatore, Tamil Nadu",
        },
        image: getAbsoluteImageUrl(event.image),
        organizer: {
          "@type": "Organization",
          name: event.organizer || SITE_CONFIG.name,
          url: SITE_CONFIG.siteUrl,
        },
      }
    : undefined;

  const relatedEvents = event
    ? allEvents
        .filter((e) => e.slug !== event.slug)
        .sort((a) => (a.category === event.category ? -1 : 1))
        .slice(0, 3)
    : [];

  return (
    <div className="min-h-screen lia-page text-[#F5F1E8] flex flex-col">
      <SEO
        title={loading ? "Loading Event..." : event ? `${event.title} — Event` : "Event Not Found"}
        description={
          event
            ? `${event.title}. ${event.shortDescription || event.description}`
            : "Verified events of the Rotaract Club of Lead India Ahead."
        }
        canonicalPath={event ? `/events/${event.slug}` : undefined}
        ogImage={event?.image || null}
        noindex={!loading && !event}
        jsonLd={eventJsonLd}
      />

      <Navbar />

      <main className="flex-grow pt-24 sm:pt-28 pb-20">
        <div className="site-container space-y-8">
          <Link
            to="/events"
            className="inline-flex items-center gap-2 font-nav text-xs font-semibold uppercase tracking-[0.12em] text-[#C9A961] hover:text-[#A88842]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Events</span>
          </Link>

          {loading ? (
            <div className="bg-[#0E1F38] border border-[rgba(245,241,232,0.12)] p-10 text-sm text-[#8E9DAE]">
              Loading event record…
            </div>
          ) : !event ? (
            <div className="bg-[#0E1F38] border border-[rgba(245,241,232,0.12)] p-10 max-w-xl space-y-4">
              <AlertTriangle className="w-6 h-6 text-[#C9A961]" />
              <h1 className="font-display text-2xl font-semibold text-[#F5F1E8]">
                Event Record Not Found
              </h1>
              <p className="text-sm text-[#8E9DAE]">
                The requested event record could not be found or has been archived.
              </p>
              <Link to="/events" className="lia-btn-outline inline-block px-5 py-2.5 text-xs">
                Explore All Events
              </Link>
            </div>
          ) : (
            <article className="lia-card">
              <EventPhotoStage
                photos={buildEventPhotos(event.image, galleryImages)}
                title={event.title}
                variant="detail"
              />

              <div className="p-6 sm:p-10 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[rgba(245,241,232,0.12)]">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="px-3 py-1 bg-[#C9A961] text-[#07111F] font-nav text-xs font-semibold uppercase tracking-[0.1em]">
                      {event.displayDate || event.date}
                    </span>
                    <span className="px-2.5 py-1 border border-[rgba(245,241,232,0.12)] font-nav text-[11px] uppercase tracking-[0.1em] text-[#C9A961]">
                      {ROLE_LABELS[event.liaRole] || event.liaRole}
                    </span>
                    <span className="font-nav text-xs uppercase tracking-[0.1em] text-[#8E9DAE]">
                      {event.category}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleShare}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-[#152A4A] border border-[rgba(245,241,232,0.12)] hover:border-[#C9A961] text-xs font-nav uppercase tracking-[0.1em] text-[#F5F1E8] cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#C9A961]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-3.5 h-3.5 text-[#C9A961]" />
                        <span>Share</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="space-y-2">
                  <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F1E8]">
                    {event.title}
                  </h1>
                  {event.subtitle && (
                    <p className="text-base text-[#C9A961]">{event.subtitle}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-[#152A4A] border border-[rgba(245,241,232,0.12)] p-4 flex items-center gap-3">
                    <Calendar className="w-4 h-4 text-[#C9A961] shrink-0" />
                    <div>
                      <span className="block font-nav text-[10px] uppercase tracking-[0.1em] text-[#8E9DAE]">
                        Date
                      </span>
                      <span className="text-sm text-[#F5F1E8]">
                        {event.displayDate || event.date || "Scheduled"}
                        {event.endDate ? ` – ${event.endDate}` : ""}
                      </span>
                    </div>
                  </div>

                  {(event.startTime || event.endTime) && (
                    <div className="bg-[#152A4A] border border-[rgba(245,241,232,0.12)] p-4 flex items-center gap-3">
                      <Clock className="w-4 h-4 text-[#C9A961] shrink-0" />
                      <div>
                        <span className="block font-nav text-[10px] uppercase tracking-[0.1em] text-[#8E9DAE]">
                          Time
                        </span>
                        <span className="text-sm text-[#F5F1E8]">
                          {[event.startTime, event.endTime].filter(Boolean).join(" – ")}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="bg-[#152A4A] border border-[rgba(245,241,232,0.12)] p-4 flex items-center gap-3">
                    <MapPin className="w-4 h-4 text-[#C9A961] shrink-0" />
                    <div>
                      <span className="block font-nav text-[10px] uppercase tracking-[0.1em] text-[#8E9DAE]">
                        Venue
                      </span>
                      <span className="text-sm text-[#F5F1E8]">
                        {event.location || "Coimbatore"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[rgba(245,241,232,0.12)] space-y-3">
                  <h2 className="font-nav text-xs font-semibold uppercase tracking-[0.12em] text-[#C9A961]">
                    Event Description
                  </h2>
                  {event.shortDescription &&
                    event.description &&
                    event.shortDescription.trim() !== event.description.trim() && (
                      <p className="text-base sm:text-lg text-[#F5F1E8] leading-relaxed font-medium">
                        {event.shortDescription}
                      </p>
                    )}
                  <p className="text-base text-[#F5F1E8]/90 leading-relaxed whitespace-pre-line">
                    {event.description || event.shortDescription}
                  </p>
                </div>

                {event.collaborators && event.collaborators.length > 0 && (
                  <div className="pt-4 border-t border-[rgba(245,241,232,0.12)] space-y-2">
                    <h3 className="font-nav text-xs font-semibold uppercase tracking-[0.12em] text-[#C9A961]">
                      Collaborators
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {event.collaborators.map((partner, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1 bg-[#152A4A] border border-[rgba(245,241,232,0.12)] text-xs text-[#F5F1E8]"
                        >
                          {partner}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {event.source && safeSourceUrl(event.source.url) && (
                  <div className="pt-4 border-t border-[rgba(245,241,232,0.12)] flex flex-wrap items-center justify-between gap-4">
                    <span className="text-xs text-[#8E9DAE]">
                      Source: {event.source.platform}
                    </span>
                    <a
                      href={safeSourceUrl(event.source.url)!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-nav text-xs font-semibold uppercase tracking-[0.1em] text-[#C9A961] hover:text-[#A88842]"
                    >
                      <span>View Publication</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>
            </article>
          )}

          {!loading && event && relatedEvents.length > 0 && (
            <section className="pt-8 space-y-6">
              <h2 className="font-display text-2xl font-semibold text-[#F5F1E8]">
                More events
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {relatedEvents.map((rel) => (
                  <Link
                    key={rel.id}
                    to={`/events/${rel.slug}`}
                    className="group bg-[#152A4A] border border-[rgba(245,241,232,0.12)] hover:border-[#C9A961] transition-colors flex flex-col justify-between"
                  >
                    <div className="aspect-[16/10] bg-[#040812] overflow-hidden border-b border-[rgba(245,241,232,0.12)]">
                      <img
                        src={rel.image || "/assets/events/the-one.jpg"}
                        alt={rel.title}
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                    <div className="p-5 space-y-2">
                      <span className="inline-block px-2 py-0.5 bg-[#C9A961] text-[#07111F] font-nav text-[10px] font-semibold uppercase tracking-[0.1em]">
                        {rel.displayDate}
                      </span>
                      <h3 className="font-display text-lg font-semibold text-[#F5F1E8] group-hover:text-[#C9A961] transition-colors">
                        {rel.title}
                      </h3>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};
