import { useState, useEffect, useRef, type CSSProperties } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Calendar, MapPin, Clock, ExternalLink, Users, ArrowRight, X } from "lucide-react";
import type { Event, MeetingPublic } from "../types";
import { getPublishedEvents, getAllPublishedEventImages } from "../services/events";
import { getNextUpcomingMeeting } from "../services/meetings";
import {
  getNormalizedStaticEvents,
  mapDbEventToPublicEvent,
  sortEventsForDisplay,
} from "../lib/publicQueries";
import { EventPhotoStage } from "./EventPhotoStage";

const ROLE_LABELS: Record<string, string> = {
  ORGANIZER: "Organizer",
  CO_ORGANIZER: "Joint Event",
  PARTICIPANT: "Participant",
  REPRESENTATIVE: "District Rep",
};

export const Events = () => {
  const navigate = useNavigate();
  const [eventsList, setEventsList] = useState<Event[]>(() =>
    getNormalizedStaticEvents()
  );
  const [nextMeeting, setNextMeeting] = useState<MeetingPublic | null>(null);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [touchedKey, setTouchedKey] = useState<string | null>(null);
  const lastPointerTypeRef = useRef<string>("mouse");
  const viewportRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let isMounted = true;
    Promise.all([
      getPublishedEvents(),
      getAllPublishedEventImages().catch(() => ({} as Record<string, any[]>)),
    ])
      .then(([data, imagesByEvent]) => {
        if (isMounted && data && data.length > 0) {
          setEventsList(
            data.map((ev) => mapDbEventToPublicEvent(ev, imagesByEvent[ev.id]))
          );
        }
      })
      .catch((err) => {
        console.warn("Could not load events from database, using static fallback:", err);
      });

    getNextUpcomingMeeting()
      .then((meeting) => {
        if (isMounted) setNextMeeting(meeting);
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  // Dismiss touched card details when tapping outside the events marquee
  useEffect(() => {
    if (!touchedKey) return;
    const handleOutside = (e: PointerEvent) => {
      if (viewportRef.current && !viewportRef.current.contains(e.target as Node)) {
        setTouchedKey(null);
      }
    };
    document.addEventListener("pointerdown", handleOutside);
    return () => document.removeEventListener("pointerdown", handleOutside);
  }, [touchedKey]);

  const orderedEvents = sortEventsForDisplay(eventsList);
  const loopEvents =
    orderedEvents.length > 1 && orderedEvents.length < 4
      ? Array.from({ length: Math.ceil(4 / orderedEvents.length) }).flatMap(
          () => orderedEvents
        )
      : orderedEvents;
  const marqueeDurationSec = Math.max(24, loopEvents.length * 5.5);
  const activeKey = touchedKey ?? hoveredKey;
  const isPaused = Boolean(activeKey);

  const renderEventCard = (ev: Event, cardKey: string, isDuplicateGroup: boolean) => {
    const isActive = activeKey === cardKey;
    const detailText = ev.description || ev.shortDescription;

    const handleCardClick = () => {
      // On touch screens, first tap pauses and reveals full event details; second tap navigates.
      if (lastPointerTypeRef.current === "touch" && touchedKey !== cardKey) {
        setTouchedKey(cardKey);
        return;
      }
      navigate(`/events/${ev.slug}`);
    };

    return (
      <article
        onPointerDown={(e) => {
          lastPointerTypeRef.current = e.pointerType || "mouse";
        }}
        onPointerEnter={(e) => {
          if (e.pointerType !== "touch") {
            setHoveredKey(cardKey);
          }
        }}
        onPointerLeave={(e) => {
          if (e.pointerType !== "touch") {
            setHoveredKey((prev) => (prev === cardKey ? null : prev));
          }
        }}
        onClick={handleCardClick}
        className={`lia-event-card relative w-[82vw] sm:w-[360px] lg:w-[410px] shrink-0 group lia-card-interactive flex flex-col justify-between cursor-pointer overflow-hidden ${
          isActive
            ? "lia-event-card-active -translate-y-4 scale-[1.05] z-30 border-[#E4C77B] ring-1 ring-[#E4C77B]/70 shadow-[0_26px_60px_-14px_rgba(2,8,20,0.95),0_0_36px_-8px_rgba(228,199,123,0.45)]"
            : "hover:-translate-y-4 hover:scale-[1.05] hover:z-30"
        }`}
      >
        <div>
          <div className="aspect-[16/10] bg-[#040812] overflow-hidden border-b border-[rgba(245,241,232,0.12)] relative">
            <div
              className={`w-full h-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isActive ? "scale-[1.06]" : "group-hover:scale-[1.06]"
              }`}
            >
              <EventPhotoStage
                photos={ev.images ?? (ev.image ? [{ url: ev.image }] : [])}
                title={ev.title}
                variant="card"
              />
            </div>
            <div
              className={`pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07111F]/90 via-transparent to-transparent transition-opacity duration-300 ${
                isActive ? "opacity-100" : "opacity-0 group-hover:opacity-100"
              }`}
            />
          </div>

          <div className="p-6 space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-block px-2.5 py-0.5 bg-[#C9A961] text-[#07111F] font-nav text-[11px] font-semibold uppercase tracking-[0.1em]">
                {ev.displayDate || ev.date}
              </span>
              <span className="font-nav text-[11px] uppercase tracking-[0.12em] text-[#8E9DAE]">
                {ev.category}
              </span>
            </div>

            <h3 className="font-display text-xl font-semibold text-[#F5F1E8] group-hover:text-[#E4C77B] transition-colors leading-snug line-clamp-2">
              {ev.title}
            </h3>

            {ev.subtitle && (
              <p className="text-xs text-[#E4C77B]/85 line-clamp-1">{ev.subtitle}</p>
            )}

            <p className="text-sm text-[#8E9DAE] leading-relaxed line-clamp-3">
              {ev.shortDescription || ev.description}
            </p>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-[rgba(245,241,232,0.12)] flex items-center justify-between text-xs text-[#8E9DAE]">
          <span className="flex items-center gap-1.5 truncate">
            <MapPin className="w-3.5 h-3.5 text-[#C9A961] shrink-0" />
            <span className="truncate">{ev.location || "Coimbatore"}</span>
          </span>
          <span className="font-nav text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9A961] shrink-0">
            Hover / tap details →
          </span>
        </div>

        {/* Rich Hover & Touch Event Details Sheet — keeps photo peeking at top */}
        <div
          className={`absolute inset-x-0 bottom-0 top-24 z-30 flex flex-col justify-between p-5 bg-gradient-to-b from-[#0C1D3A]/95 via-[#081326]/98 to-[#050C18]/99 backdrop-blur-md border-t border-[#E4C77B]/60 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isActive
              ? "opacity-100 translate-y-0 scale-100 pointer-events-auto"
              : "opacity-0 translate-y-7 scale-[0.985] pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 group-hover:scale-100 group-hover:pointer-events-auto group-focus-within:opacity-100 group-focus-within:translate-y-0 group-focus-within:scale-100 group-focus-within:pointer-events-auto"
          }`}
        >
          <div
            className={`space-y-2.5 overflow-y-auto pr-1 transition-[opacity,transform] duration-500 delay-75 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isActive
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 bg-[#C9A961] text-[#07111F] font-nav text-[10px] font-semibold uppercase tracking-[0.1em]">
                  {ev.displayDate || ev.date}
                </span>
                <span className="px-2 py-0.5 border border-[rgba(228,199,123,0.45)] font-nav text-[10px] uppercase tracking-[0.1em] text-[#E4C77B]">
                  {ROLE_LABELS[ev.liaRole] || ev.category}
                </span>
              </div>

              {touchedKey === cardKey && (
                <button
                  type="button"
                  aria-label="Close event preview"
                  onClick={(e) => {
                    e.stopPropagation();
                    setTouchedKey(null);
                  }}
                  className="p-1 text-[#8E9DAE] hover:text-[#F5F1E8] border border-[rgba(245,241,232,0.16)] bg-[#0A1830] cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div>
              <h3 className="font-display text-lg sm:text-xl font-semibold text-[#F5F1E8] leading-snug">
                {ev.title}
              </h3>
              {ev.subtitle && (
                <p className="text-xs text-[#E4C77B] mt-0.5">{ev.subtitle}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-1 text-xs text-[#F5F1E8]/90 pt-1.5 border-t border-[rgba(245,241,232,0.12)]">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#C9A961] shrink-0" />
                <span className="truncate">{ev.location || "Coimbatore"}</span>
              </div>
              {(ev.startTime || ev.endTime) && (
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-[#C9A961] shrink-0" />
                  <span>{[ev.startTime, ev.endTime].filter(Boolean).join(" – ")}</span>
                </div>
              )}
              {ev.organizer && (
                <div className="flex items-center gap-2">
                  <Users className="w-3.5 h-3.5 text-[#C9A961] shrink-0" />
                  <span className="truncate">{ev.organizer}</span>
                </div>
              )}
            </div>

            <p className="text-xs sm:text-sm text-[#F5F1E8]/90 leading-relaxed line-clamp-4">
              {detailText}
            </p>

            {ev.tags && ev.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {ev.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 bg-[#152A4A]/90 border border-[rgba(245,241,232,0.12)] font-nav text-[10px] uppercase tracking-wider text-[#C9A961]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="pt-2.5 mt-2 border-t border-[rgba(245,241,232,0.12)] flex items-center justify-between gap-2 shrink-0">
            <span className="font-nav text-[10px] uppercase tracking-[0.1em] text-[#8E9DAE] truncate">
              {ev.images && ev.images.length > 1
                ? `${ev.images.length} photos · ${ev.category}`
                : ev.category}
            </span>
            <Link
              to={`/events/${ev.slug}`}
              tabIndex={isDuplicateGroup ? -1 : undefined}
              onClick={(e) => e.stopPropagation()}
              className="group/btn inline-flex items-center gap-1.5 px-3.5 py-2 lia-btn-solid text-[11px] shrink-0"
            >
              <span>Full Event Details</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/btn:translate-x-1" />
            </Link>
          </div>
        </div>
      </article>
    );
  };

  return (
    <section id="events" className="py-16 md:py-24 scroll-mt-24 relative bg-transparent">
      <div className="site-container">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div className="space-y-2">
            <p className="font-nav text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A961]">
              Events
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F1E8]">
              What the club is <em className="italic font-normal">doing</em>
            </h2>
          </div>

          <div className="flex items-center gap-5 shrink-0">
            {orderedEvents.length > 1 && (
              <span className="hidden sm:inline font-nav text-[11px] uppercase tracking-[0.12em] text-[#8E9DAE]">
                {orderedEvents.length} events · Hover or tap for details
              </span>
            )}
            <Link
              to="/events"
              className="font-nav text-xs font-semibold uppercase tracking-[0.12em] text-[#C9A961] hover:text-[#A88842] transition-colors shrink-0"
            >
              View all events →
            </Link>
          </div>
        </div>
      </div>

      {/* Continuous Right-to-Left Loop Across All Events */}
      {orderedEvents.length === 1 ? (
        <div ref={viewportRef} className="site-container py-8">
          {renderEventCard(orderedEvents[0], `single-${orderedEvents[0].id}`, false)}
        </div>
      ) : orderedEvents.length > 1 ? (
        <div
          ref={viewportRef}
          className={`lia-marquee-viewport lia-marquee-edge-fade py-8 ${isPaused ? "lia-marquee-paused" : ""}`}
          style={{ "--marquee-duration": `${marqueeDurationSec}s` } as CSSProperties}
        >
          <div className="lia-marquee-track">
            {[0, 1].map((groupIdx) => (
              <div
                key={groupIdx}
                aria-hidden={groupIdx === 1}
                className="flex items-stretch gap-6 pr-6 shrink-0"
              >
                {loopEvents.map((ev, idx) => {
                  const key = `${groupIdx}-${idx}-${ev.id}`;
                  return (
                    <div key={key} className="flex">
                      {renderEventCard(ev, key, groupIdx === 1)}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Next Meeting Strip — hidden if none */}
      {nextMeeting && (
        <div className="site-container">
          <div className="mt-4 lia-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="px-2.5 py-0.5 bg-[#C9A961] text-[#07111F] font-nav text-[11px] font-semibold uppercase tracking-[0.1em]">
                  Next meeting
                </span>
                <span className="font-nav text-xs uppercase tracking-[0.12em] text-[#C9A961]">
                  {nextMeeting.type} · {nextMeeting.mode}
                </span>
              </div>
              <h3 className="font-display text-xl font-semibold text-[#F5F1E8]">
                {nextMeeting.title}
              </h3>
              <div className="flex flex-wrap items-center gap-4 text-xs text-[#8E9DAE]">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#C9A961]" />
                  {nextMeeting.date}
                </span>
                {(nextMeeting.startTime || nextMeeting.endTime) && (
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#C9A961]" />
                    {[nextMeeting.startTime, nextMeeting.endTime].filter(Boolean).join(" – ")}
                  </span>
                )}
                {nextMeeting.venue && (
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#C9A961]" />
                    {nextMeeting.venue}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              {nextMeeting.meetingLink &&
                (nextMeeting.mode === "Online" || nextMeeting.mode === "Hybrid") && (
                  <a
                    href={nextMeeting.meetingLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#C9A961] text-[#C9A961] hover:bg-[#C9A961] hover:text-[#07111F] font-nav text-xs font-semibold uppercase tracking-[0.12em] transition-colors"
                  >
                    <span>Join link</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              <Link
                to="/events?tab=meetings"
                className="font-nav text-xs font-semibold uppercase tracking-[0.12em] text-[#C9A961] hover:text-[#A88842] transition-colors"
              >
                All meetings →
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
