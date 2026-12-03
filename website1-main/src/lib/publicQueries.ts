import { EVENTS } from "../data/events";
import { TEAM_MEMBERS } from "../data/team";
import { getAssetUrl } from "../config/site";
import type { Event, TeamMember } from "../types";

function normalizeName(s?: string): string {
  return (s || "")
    .toLowerCase()
    .replace(/rtr\.?\s*/i, "")
    .replace(/ipp\.?\s*/i, "")
    .replace(/pp\.?\s*/i, "")
    .trim();
}

export function resolveEventStatus(
  eventStatus?: string | null,
  dateStr?: string | null,
  legacyStatus?: string | null
): "upcoming" | "past" {
  if (eventStatus === "upcoming" || eventStatus === "past") {
    return eventStatus;
  }
  if (legacyStatus === "upcoming") return "upcoming";
  if (legacyStatus === "completed") return "past";

  if (dateStr) {
    const todayStr = new Date().toISOString().slice(0, 10);
    if (dateStr.slice(0, 10) >= todayStr) {
      return "upcoming";
    }
  }
  return "past";
}

export function mapDbEventToPublicEvent(dbEvent: any): Event {
  const staticMatch = EVENTS.find(
    (e) => e.id === dbEvent.id || e.slug === dbEvent.slug
  );

  const dbImage =
    dbEvent.cover_image_url && dbEvent.cover_image_url.trim() !== ""
      ? dbEvent.cover_image_url
      : null;
  const staticImage = staticMatch?.image ?? "/assets/events/the-one.jpg";
  const resolvedDate = dbEvent.event_date ?? staticMatch?.date ?? undefined;
  const resolvedEventStatus = resolveEventStatus(
    dbEvent.event_status,
    resolvedDate,
    staticMatch?.status
  );

  return {
    id: dbEvent.id,
    title: dbEvent.title,
    subtitle: dbEvent.subtitle ?? staticMatch?.subtitle ?? undefined,
    slug: dbEvent.slug,
    date: resolvedDate,
    endDate: dbEvent.end_date ?? undefined,
    displayDate:
      dbEvent.display_date ??
      dbEvent.event_date ??
      staticMatch?.displayDate ??
      undefined,
    startTime: dbEvent.start_time ?? undefined,
    endTime: dbEvent.end_time ?? undefined,
    year:
      dbEvent.year ??
      (resolvedDate
        ? new Date(resolvedDate).getFullYear()
        : staticMatch?.year ?? new Date().getFullYear()),
    category: dbEvent.category ?? staticMatch?.category ?? "Community Service",
    status: resolvedEventStatus === "upcoming" ? "upcoming" : "completed",
    eventStatus: resolvedEventStatus,
    location: dbEvent.venue ?? dbEvent.city ?? staticMatch?.location ?? undefined,
    description: dbEvent.description ?? staticMatch?.description ?? "",
    shortDescription:
      dbEvent.short_description ??
      dbEvent.description ??
      staticMatch?.shortDescription ??
      "",
    image: getAssetUrl(dbImage ?? staticImage),
    featured:
      dbEvent.featured !== null && dbEvent.featured !== undefined
        ? Boolean(dbEvent.featured)
        : Boolean(staticMatch?.featured),
    featuredOnHome:
      dbEvent.featured_on_home !== null && dbEvent.featured_on_home !== undefined
        ? Boolean(dbEvent.featured_on_home)
        : dbEvent.featured !== null && dbEvent.featured !== undefined
        ? Boolean(dbEvent.featured)
        : Boolean(staticMatch?.featuredOnHome ?? staticMatch?.featured),
    organizerType: dbEvent.organizer_type ?? staticMatch?.organizerType ?? "LIA",
    liaRole: dbEvent.lia_role ?? staticMatch?.liaRole ?? "ORGANIZER",
    organizer: dbEvent.organizer ?? staticMatch?.organizer ?? undefined,
    collaborators: Array.isArray(dbEvent.collaborators)
      ? dbEvent.collaborators
      : staticMatch?.collaborators ?? [],
    tags: Array.isArray(dbEvent.tags)
      ? dbEvent.tags
      : staticMatch?.tags ?? [],
    source: dbEvent.source_platform
      ? {
          platform: dbEvent.source_platform as any,
          url: dbEvent.source_url ?? undefined,
          verified: Boolean(dbEvent.source_verified),
        }
      : staticMatch?.source,
  };
}

export function getNormalizedStaticEvents(): Event[] {
  return EVENTS.map((ev) => ({
    ...ev,
    image: getAssetUrl(ev.image),
    eventStatus: resolveEventStatus(ev.eventStatus, ev.date, ev.status),
    featuredOnHome: ev.featuredOnHome ?? ev.featured,
  }));
}

/**
 * Home -> Events: upcoming events soonest first, then most recent past, 3 in total;
 * an event with featured_on_home takes the large card (index 0).
 */
export function selectHomeEvents(events: Event[]): Event[] {
  const withStatus = events.map((ev) => ({
    ...ev,
    eventStatus: ev.eventStatus ?? resolveEventStatus(null, ev.date, ev.status),
  }));

  const upcoming = withStatus
    .filter((ev) => ev.eventStatus === "upcoming")
    .sort((a, b) => (a.date || "9999-12-31").localeCompare(b.date || "9999-12-31"));

  const past = withStatus
    .filter((ev) => ev.eventStatus !== "upcoming")
    .sort((a, b) => (b.date || "0000-01-01").localeCompare(a.date || "0000-01-01"));

  const combined = [...upcoming, ...past];
  if (combined.length === 0) return [];

  const featuredIndex = combined.findIndex((ev) => ev.featuredOnHome || ev.featured);
  if (featuredIndex > 0) {
    const [lead] = combined.splice(featuredIndex, 1);
    combined.unshift(lead);
  }

  return combined.slice(0, 3);
}

export function mapDbTeamMemberToPublic(dbMember: any): TeamMember {
  const staticMatch = TEAM_MEMBERS.find(
    (m) =>
      m.id === dbMember.id ||
      normalizeName(m.name) === normalizeName(dbMember.name)
  );
  const dbImg =
    dbMember.profile_image_url && dbMember.profile_image_url.trim() !== ""
      ? dbMember.profile_image_url
      : undefined;

  return {
    id: dbMember.id,
    name: dbMember.name,
    position: dbMember.designation || staticMatch?.position || "Board Member",
    term: dbMember.term || staticMatch?.term || "2026–27",
    image: dbImg || staticMatch?.image,
    letterImage:
      (dbMember.letter_image_url && dbMember.letter_image_url.trim() !== ""
        ? dbMember.letter_image_url
        : undefined) || staticMatch?.letterImage,
    bio: dbMember.bio || staticMatch?.bio || undefined,
    collegeOrCompany:
      dbMember.college_company || staticMatch?.collegeOrCompany || undefined,
    department: dbMember.department || staticMatch?.department || undefined,
    isExecutive: Boolean(dbMember.is_executive ?? staticMatch?.isExecutive),
    showOnHome:
      dbMember.show_on_home !== null && dbMember.show_on_home !== undefined
        ? Boolean(dbMember.show_on_home)
        : Boolean(staticMatch?.showOnHome),
    homeOrder:
      dbMember.home_order !== null && dbMember.home_order !== undefined
        ? Number(dbMember.home_order)
        : staticMatch?.homeOrder ?? 99,
    roleCategory:
      dbMember.role_category ||
      staticMatch?.roleCategory ||
      (dbMember.is_executive ? "EXECUTIVE" : "MEMBER"),
    linkedin: dbMember.linkedin_url || undefined,
    instagram: dbMember.instagram_url || undefined,
  };
}

/**
 * Home -> Leadership: team_members where show_on_home = true, ordered by home_order
 * (President, Secretary Communication, Secretary Administration).
 */
export function selectHomeLeadership(members: TeamMember[]): TeamMember[] {
  const flagged = members
    .filter((m) => m.showOnHome)
    .sort((a, b) => (a.homeOrder ?? 99) - (b.homeOrder ?? 99));

  if (flagged.length > 0) {
    return flagged.slice(0, 3);
  }

  const president = members.find(
    (m) =>
      m.roleCategory === "PRESIDENT" ||
      (m.position.toLowerCase().includes("president") &&
        !m.position.toLowerCase().includes("past") &&
        !m.position.toLowerCase().includes("vice"))
  );
  const secComm = members.find((m) =>
    m.position.toLowerCase().includes("secretary communication")
  );
  const secAdmin = members.find((m) =>
    m.position.toLowerCase().includes("secretary administration")
  );

  const fallback = [president, secComm, secAdmin].filter(
    (m): m is TeamMember => Boolean(m)
  );
  return fallback.length > 0 ? fallback : members.slice(0, 3);
}

const SHORT_MONTHS = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAY",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
  "DEC",
] as const;

/**
 * Formats an event or meeting date into a compact gold chip label (e.g. "14 DEC").
 */
export function formatEventDateChip(
  dateStr?: string,
  displayDate?: string
): string {
  if (dateStr) {
    const iso = dateStr.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (iso) {
      const monthIdx = Number(iso[2]) - 1;
      const month = SHORT_MONTHS[monthIdx];
      if (month) {
        return `${String(Number(iso[3])).padStart(2, "0")} ${month}`;
      }
    }
  }

  if (displayDate) {
    const dayMonth = displayDate
      .trim()
      .match(/^(\d{1,2})\s+([A-Za-z]{3,})\s+(\d{4})/);
    if (dayMonth) {
      return `${dayMonth[1].padStart(2, "0")} ${dayMonth[2]
        .slice(0, 3)
        .toUpperCase()}`;
    }
    const monthYear = displayDate.trim().match(/^([A-Za-z]{3,})\s+(\d{4})$/);
    if (monthYear) {
      return `${monthYear[1].slice(0, 3).toUpperCase()} ${monthYear[2]}`;
    }
    return displayDate.toUpperCase();
  }

  return dateStr ? dateStr.toUpperCase() : "TBA";
}
