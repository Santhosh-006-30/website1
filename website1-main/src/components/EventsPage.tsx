import React, { useState, useEffect, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Calendar, MapPin, Clock, FileText, ExternalLink } from "lucide-react";
import type { Event as PublicEvent, MeetingPublic } from "../types";
import { getPublishedEvents } from "../services/events";
import { getPublishedMeetings } from "../services/meetings";
import {
  getNormalizedStaticEvents,
  mapDbEventToPublicEvent,
} from "../lib/publicQueries";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { SEO } from "./SEO";
import { SITE_CONFIG, getCanonicalUrl } from "../config/site";

type EventsTab = "upcoming" | "past" | "meetings";

const ROLE_LABELS: Record<string, string> = {
  ORGANIZER: "Organizer",
  CO_ORGANIZER: "Joint",
  PARTICIPANT: "Participant",
  REPRESENTATIVE: "District",
};

export const EventsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get("tab") as EventsTab | null;

  const [eventsList, setEventsList] = useState<PublicEvent[]>(() =>
    getNormalizedStaticEvents()
  );
  const [meetingsList, setMeetingsList] = useState<MeetingPublic[]>([]);
  const [activeTab, setActiveTab] = useState<EventsTab>(
    tabParam === "upcoming" || tabParam === "past" || tabParam === "meetings"
      ? tabParam
      : "upcoming"
  );
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [selectedYear, setSelectedYear] = useState("ALL");

  useEffect(() => {
    if (tabParam === "upcoming" || tabParam === "past" || tabParam === "meetings") {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });

    let isMounted = true;
    getPublishedEvents()
      .then((data) => {
        if (isMounted && data && data.length > 0) {
          setEventsList(data.map(mapDbEventToPublicEvent));
        }
      })
      .catch((err) => {
        console.warn("Could not load events from database, using fallback:", err);
      });

    getPublishedMeetings()
      .then((data) => {
        if (isMounted) setMeetingsList(data);
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  const handleTabChange = (tab: EventsTab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  const upcomingEvents = useMemo(
    () =>
      eventsList
        .filter((e) => e.eventStatus === "upcoming")
        .sort((a, b) => (a.date || "9999-12-31").localeCompare(b.date || "9999-12-31")),
    [eventsList]
  );

  const pastEvents = useMemo(
    () =>
      eventsList
        .filter((e) => e.eventStatus !== "upcoming")
        .sort((a, b) => (b.date || "0000-01-01").localeCompare(a.date || "0000-01-01")),
    [eventsList]
  );

  const visibleEvents = useMemo(() => {
    const base = activeTab === "upcoming" ? upcomingEvents : pastEvents;
    return base.filter((ev) => {
      const matchesCategory =
        selectedCategory === "ALL" ||
        ev.category.toUpperCase().includes(selectedCategory);
      const matchesYear =
        selectedYear === "ALL" || String(ev.year) === selectedYear;
      return matchesCategory && matchesYear;
    });
  }, [activeTab, upcomingEvents, pastEvents, selectedCategory, selectedYear]);

  const categories = [
    { label: "All Categories", value: "ALL" },
    { label: "Leadership", value: "LEADERSHIP" },
    { label: "District Events", value: "DISTRICT" },
    { label: "Sports", value: "SPORTS" },
    { label: "Health", value: "HEALTH" },
    { label: "Professional Development", value: "PROFESSIONAL" },
    { label: "Community Service", value: "COMMUNITY" },
  ];

  const years = useMemo(() => {
    const uniqueYears = Array.from(new Set(eventsList.map((e) => e.year))).sort(
      (a, b) => b - a
    );
    return ["ALL", ...uniqueYears.map(String)];
  }, [eventsList]);

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Events & Meetings | Rotaract Club of Lead India Ahead",
    url: getCanonicalUrl("/events"),
    isPartOf: {
      "@type": "WebSite",
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.siteUrl,
    },
  };

  return (
    <div className="min-h-screen bg-[#07111F] text-[#F5F1E8] flex flex-col">
      <SEO
        title="Events & Meetings | Rotaract Club of Lead India Ahead"
        description="Upcoming events, past club activities, and meeting schedules for the Rotaract Club of Lead India Ahead."
        canonicalPath="/events"
        jsonLd={collectionJsonLd}
      />

      <Navbar />

      <main id="main-content" className="flex-grow pt-24 sm:pt-28 pb-20">
        {/* Header */}
        <section className="py-12 md:py-16 border-b border-[rgba(245,241,232,0.12)]">
          <div className="max-w-[1200px] mx-auto px-6 space-y-4">
            <p className="font-nav text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A961]">
              Club Activity
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#F5F1E8]">
              Events &amp; <em className="italic font-normal">meetings</em>
            </h1>
            <p className="max-w-2xl text-base text-[#8E9DAE] leading-relaxed">
              Verified club installations, district assemblies, grassroots service drives, and
              official club meeting schedules.
            </p>

            {/* Tabs: Upcoming · Past · Meetings */}
            <div className="pt-4 flex flex-wrap gap-2">
              {(
                [
                  { id: "upcoming", label: `Upcoming (${upcomingEvents.length})` },
                  { id: "past", label: `Past (${pastEvents.length})` },
                  { id: "meetings", label: `Meetings (${meetingsList.length})` },
                ] as { id: EventsTab; label: string }[]
              ).map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleTabChange(tab.id)}
                    className={`px-5 py-2.5 font-nav text-xs font-semibold uppercase tracking-[0.12em] border transition-colors cursor-pointer ${
                      isActive
                        ? "bg-[#C9A961] text-[#07111F] border-[#C9A961]"
                        : "bg-[#152A4A] text-[#F5F1E8] border-[rgba(245,241,232,0.12)] hover:border-[#C9A961]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Content */}
        <section className="py-12 md:py-16">
          <div className="max-w-[1200px] mx-auto px-6 space-y-8">
            {activeTab !== "meetings" ? (
              <>
                {/* Filters: Year & Category */}
                <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[rgba(245,241,232,0.12)]">
                  <div className="flex flex-wrap gap-3">
                    <select
                      aria-label="Filter by year"
                      value={selectedYear}
                      onChange={(e) => setSelectedYear(e.target.value)}
                      className="px-4 py-2.5 bg-[#152A4A] border border-[rgba(245,241,232,0.12)] text-xs font-nav uppercase tracking-wider text-[#F5F1E8] focus:outline-none focus:border-[#C9A961]"
                    >
                      {years.map((y) => (
                        <option key={y} value={y}>
                          {y === "ALL" ? "All Years" : y}
                        </option>
                      ))}
                    </select>

                    <select
                      aria-label="Filter by category"
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="px-4 py-2.5 bg-[#152A4A] border border-[rgba(245,241,232,0.12)] text-xs font-nav uppercase tracking-wider text-[#F5F1E8] focus:outline-none focus:border-[#C9A961]"
                    >
                      {categories.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <span className="font-nav text-xs text-[#8E9DAE]">
                    Showing {visibleEvents.length} {visibleEvents.length === 1 ? "event" : "events"}
                  </span>
                </div>

                {visibleEvents.length === 0 ? (
                  <div className="bg-[#0E1F38] border border-[rgba(245,241,232,0.12)] p-10 space-y-4">
                    <h2 className="font-display text-2xl font-semibold text-[#F5F1E8]">
                      {activeTab === "upcoming"
                        ? "No upcoming events scheduled yet"
                        : "No past events match your filters"}
                    </h2>
                    <p className="text-sm text-[#8E9DAE] max-w-xl">
                      {activeTab === "upcoming"
                        ? "Upcoming programmes for Rotary Year 2026–27 will appear here once published. Browse our past records in the meantime."
                        : "Adjust the year or category filter to view documented club events."}
                    </p>
                    {activeTab === "upcoming" ? (
                      <button
                        type="button"
                        onClick={() => handleTabChange("past")}
                        className="lia-btn-outline px-5 py-2.5 text-xs cursor-pointer"
                      >
                        View Past Events →
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCategory("ALL");
                          setSelectedYear("ALL");
                        }}
                        className="lia-btn-outline px-5 py-2.5 text-xs cursor-pointer"
                      >
                        Reset Filters
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {visibleEvents.map((ev) => (
                      <Link
                        key={ev.id}
                        to={`/events/${ev.slug}`}
                        className="group bg-[#152A4A] border border-[rgba(245,241,232,0.12)] hover:border-[#C9A961] transition-colors flex flex-col justify-between"
                      >
                        <div>
                          <div className="aspect-[16/10] bg-[#040812] overflow-hidden border-b border-[rgba(245,241,232,0.12)]">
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
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="px-2.5 py-0.5 bg-[#C9A961] text-[#07111F] font-nav text-[11px] font-semibold uppercase tracking-[0.1em]">
                                {ev.displayDate || ev.date}
                              </span>
                              <span className="px-2 py-0.5 border border-[rgba(245,241,232,0.12)] font-nav text-[10px] font-semibold uppercase tracking-[0.1em] text-[#C9A961]">
                                {ROLE_LABELS[ev.liaRole] || ev.liaRole}
                              </span>
                            </div>

                            <h2 className="font-display text-xl font-semibold text-[#F5F1E8] group-hover:text-[#C9A961] transition-colors leading-snug">
                              {ev.title}
                            </h2>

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
                            Details →
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </>
            ) : (
              /* Meetings Tab */
              <div className="space-y-6">
                {meetingsList.length === 0 ? (
                  <div className="bg-[#0E1F38] border border-[rgba(245,241,232,0.12)] p-10 space-y-3">
                    <h2 className="font-display text-2xl font-semibold text-[#F5F1E8]">
                      No meetings scheduled yet
                    </h2>
                    <p className="text-sm text-[#8E9DAE] max-w-xl">
                      Board of Directors, General Body, and District meeting notices and public
                      minutes will appear here when posted by the club secretariat.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {meetingsList.map((m) => (
                      <article
                        key={m.id}
                        className="bg-[#152A4A] border border-[rgba(245,241,232,0.12)] p-6 sm:p-8 space-y-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="px-2.5 py-0.5 bg-[#C9A961] text-[#07111F] font-nav text-[11px] font-semibold uppercase tracking-[0.1em]">
                              {m.date}
                            </span>
                            <span className="px-2.5 py-0.5 border border-[rgba(245,241,232,0.12)] font-nav text-[11px] uppercase tracking-[0.1em] text-[#C9A961]">
                              {m.type}
                            </span>
                            <span className="font-nav text-[11px] uppercase tracking-[0.1em] text-[#8E9DAE]">
                              {m.mode} · {m.status}
                            </span>
                          </div>

                          {m.minutesPublic && m.minutesFileUrl && (
                            <a
                              href={m.minutesFileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 font-nav text-xs font-semibold uppercase tracking-[0.1em] text-[#C9A961] hover:text-[#A88842]"
                            >
                              <FileText className="w-4 h-4" />
                              <span>View Minutes (PDF)</span>
                            </a>
                          )}
                        </div>

                        <h2 className="font-display text-2xl font-semibold text-[#F5F1E8]">
                          {m.title}
                        </h2>

                        <div className="flex flex-wrap items-center gap-5 text-xs text-[#8E9DAE]">
                          <span className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-[#C9A961]" />
                            {m.date}
                          </span>
                          {(m.startTime || m.endTime) && (
                            <span className="flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-[#C9A961]" />
                              {[m.startTime, m.endTime].filter(Boolean).join(" – ")}
                            </span>
                          )}
                          {m.venue && (
                            <span className="flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-[#C9A961]" />
                              {m.venue}
                            </span>
                          )}
                          {m.meetingLink && (m.mode === "Online" || m.mode === "Hybrid") && (
                            <a
                              href={m.meetingLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[#C9A961] hover:text-[#A88842]"
                            >
                              <span>Meeting Link</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>

                        {m.agenda && (
                          <div className="pt-3 border-t border-[rgba(245,241,232,0.12)]">
                            <p className="font-nav text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9A961] mb-1">
                              Agenda
                            </p>
                            <p className="text-sm text-[#8E9DAE] whitespace-pre-line leading-relaxed">
                              {m.agenda}
                            </p>
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};
