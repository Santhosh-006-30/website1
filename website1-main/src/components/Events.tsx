import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import type { Event, MeetingPublic } from "../types";
import { getPublishedEvents } from "../services/events";
import { getNextUpcomingMeeting } from "../services/meetings";
import {
  formatEventDateChip,
  getNormalizedStaticEvents,
  mapDbEventToPublicEvent,
  selectHomeEvents,
} from "../lib/publicQueries";
import { Section } from "./Section";

function formatMeetingPresence(meeting: MeetingPublic): string {
  if (meeting.mode === "Online") return "Online";
  if (meeting.mode === "Hybrid") {
    return meeting.venue
      ? `In person at ${meeting.venue} · Online`
      : "In person & Online";
  }
  return meeting.venue ? `In person at ${meeting.venue}` : "In person";
}

export const Events = () => {
  const [eventsList, setEventsList] = useState<Event[]>(() =>
    getNormalizedStaticEvents()
  );
  const [nextMeeting, setNextMeeting] = useState<MeetingPublic | null>(null);

  useEffect(() => {
    let isMounted = true;
    getPublishedEvents()
      .then((data) => {
        if (isMounted && data && data.length > 0) {
          setEventsList(data.map(mapDbEventToPublicEvent));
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

  const homeEvents = selectHomeEvents(eventsList);
  const leadEvent = homeEvents[0];
  const secondaryEvents = homeEvents.slice(1, 3);

  return (
    <Section id="events" className="bg-[#07111F]">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
        <div className="space-y-2">
          <p className="font-nav text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A961]">
            Events
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F1E8]">
            What the club is <em className="italic font-normal">doing</em>
          </h2>
        </div>

        <Link
          to="/events"
          className="font-nav text-xs font-semibold uppercase tracking-[0.12em] text-[#C9A961] hover:text-[#A88842] transition-colors shrink-0"
        >
          View all events →
        </Link>
      </div>

      {/* Latest 3 events: large gold date chip, hard-cropped photo, one title, one line of text */}
      {leadEvent && (
        <div className="space-y-6">
          <Link
            to={`/events/${leadEvent.slug}`}
            className="group grid grid-cols-1 lg:grid-cols-12 bg-[#152A4A] border border-[rgba(245,241,232,0.12)] hover:border-[#C9A961] transition-colors"
          >
            <div className="lg:col-span-7 aspect-[16/10] lg:aspect-auto lg:min-h-[320px] bg-[#040812] overflow-hidden border-b lg:border-b-0 lg:border-r border-[rgba(245,241,232,0.12)]">
              <img
                src={leadEvent.image || "/assets/events/the-one.jpg"}
                alt={leadEvent.title}
                loading="eager"
                decoding="async"
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.src.includes("/assets/events/the-one.jpg")) {
                    target.src = "/assets/events/the-one.jpg";
                  }
                }}
                className="w-full h-full object-cover object-center"
              />
            </div>

            <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <span className="inline-block px-3.5 py-1.5 bg-[#C9A961] text-[#07111F] font-nav text-sm font-semibold uppercase tracking-[0.12em]">
                  {formatEventDateChip(leadEvent.date, leadEvent.displayDate)}
                </span>

                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F1E8] group-hover:text-[#C9A961] transition-colors leading-snug">
                  {leadEvent.title}
                </h3>

                <p className="text-base text-[#8E9DAE] leading-relaxed line-clamp-1">
                  {leadEvent.shortDescription || leadEvent.subtitle || leadEvent.description}
                </p>
              </div>

              <span className="font-nav text-xs font-semibold uppercase tracking-[0.12em] text-[#C9A961] group-hover:text-[#A88842]">
                Event details →
              </span>
            </div>
          </Link>

          {secondaryEvents.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {secondaryEvents.map((ev) => (
                <Link
                  key={ev.id}
                  to={`/events/${ev.slug}`}
                  className="group bg-[#152A4A] border border-[rgba(245,241,232,0.12)] hover:border-[#C9A961] transition-colors flex flex-col"
                >
                  <div className="aspect-[16/9] bg-[#040812] overflow-hidden border-b border-[rgba(245,241,232,0.12)]">
                    <img
                      src={ev.image || "/assets/events/the-one.jpg"}
                      alt={ev.title}
                      loading="eager"
                      decoding="async"
                      onError={(e) => {
                        const target = e.currentTarget;
                        if (!target.src.includes("/assets/events/the-one.jpg")) {
                          target.src = "/assets/events/the-one.jpg";
                        }
                      }}
                      className="w-full h-full object-cover object-center"
                    />
                  </div>

                  <div className="p-6 space-y-3">
                    <span className="inline-block px-3 py-1 bg-[#C9A961] text-[#07111F] font-nav text-xs font-semibold uppercase tracking-[0.12em]">
                      {formatEventDateChip(ev.date, ev.displayDate)}
                    </span>

                    <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#F5F1E8] group-hover:text-[#C9A961] transition-colors leading-snug">
                      {ev.title}
                    </h3>

                    <p className="text-base text-[#8E9DAE] leading-relaxed line-clamp-1">
                      {ev.shortDescription || ev.subtitle || ev.description}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Live Next Meeting Strip */}
      <div className="mt-8 bg-[#0E1F38] border border-[rgba(245,241,232,0.12)] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        {nextMeeting ? (
          <>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-3">
                <span className="px-3 py-1 bg-[#C9A961] text-[#07111F] font-nav text-xs font-semibold uppercase tracking-[0.12em]">
                  Next meeting · {formatEventDateChip(nextMeeting.date)}
                </span>
                {(nextMeeting.startTime || nextMeeting.endTime) && (
                  <span className="font-nav text-xs uppercase tracking-[0.1em] text-[#F5F1E8]">
                    {[nextMeeting.startTime, nextMeeting.endTime].filter(Boolean).join(" – ")}
                  </span>
                )}
                <span className="font-nav text-xs uppercase tracking-[0.1em] text-[#8E9DAE]">
                  {formatMeetingPresence(nextMeeting)}
                </span>
              </div>
              <h3 className="font-display text-xl font-semibold text-[#F5F1E8]">
                {nextMeeting.title}
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-5 shrink-0">
              {nextMeeting.meetingLink &&
                (nextMeeting.mode === "Online" || nextMeeting.mode === "Hybrid") && (
                  <a
                    href={nextMeeting.meetingLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="lia-btn-outline inline-flex items-center gap-2 px-4 py-2 text-xs"
                  >
                    <span>Join meeting</span>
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
          </>
        ) : (
          <>
            <div className="space-y-1">
              <p className="font-nav text-xs font-semibold uppercase tracking-[0.12em] text-[#C9A961]">
                Next meeting
              </p>
              <p className="text-base text-[#F5F1E8]">
                Upcoming club meeting dates and venue details are published by the Club Board.
              </p>
            </div>
            <Link
              to="/events?tab=meetings"
              className="font-nav text-xs font-semibold uppercase tracking-[0.12em] text-[#C9A961] hover:text-[#A88842] transition-colors shrink-0"
            >
              Meetings schedule →
            </Link>
          </>
        )}
      </div>
    </Section>
  );
};
