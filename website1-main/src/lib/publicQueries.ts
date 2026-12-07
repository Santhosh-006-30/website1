import { EVENTS } from "../data/events";
import { TEAM_MEMBERS } from "../data/team";
import { getAssetUrl } from "../config/site";
import type { Event, TeamMember } from "../types";
import type { EventImage } from "../types/supabase";

export type EventPhoto = {
  url: string;
  caption?: string | null;
};

/** Combines an event's cover image and gallery images into a deduplicated ordered list. */
export function buildEventPhotos(
  coverUrl?: string | null,
  galleryRows?: EventImage[]
): EventPhoto[] {
  const photos: EventPhoto[] = [];
  const seen = new Set<string>();

  const normalizeKey = (url: string) => url.trim().split("?")[0];

  const captionByUrl = new Map<string, string | null>();
  for (const row of galleryRows ?? []) {
    if (!row.image_url?.trim()) continue;
    const resolved = getAssetUrl(row.image_url);
    captionByUrl.set(normalizeKey(resolved), row.caption ?? null);
  }

  const pushPhoto = (rawUrl?: string | null, caption?: string | null) => {
    if (!rawUrl || !rawUrl.trim()) return;
    const resolved = getAssetUrl(rawUrl);
    const key = normalizeKey(resolved);
    if (seen.has(key)) return;
    seen.add(key);
    photos.push({
      url: resolved,
      caption: caption ?? captionByUrl.get(key) ?? null,
    });
  };

  pushPhoto(coverUrl);
  for (const row of galleryRows ?? []) {
    pushPhoto(row.image_url, row.caption);
  }

  return photos;
}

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

export function mapDbEventToPublicEvent(
  dbEvent: any,
  galleryRows?: EventImage[]
): Event {
  const staticMatch = EVENTS.find(
    (e) => e.id === dbEvent.id || e.slug === dbEvent.slug
  );

  const dbImage =
    dbEvent.cover_image_url && dbEvent.cover_image_url.trim() !== ""
      ? dbEvent.cover_image_url
      : null;
  const staticImage = staticMatch?.image ?? "/assets/events/the-one.jpg";
  const resolvedCover = getAssetUrl(dbImage ?? staticImage);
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
    image: resolvedCover,
    images: buildEventPhotos(resolvedCover, galleryRows),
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

/** Orders all events for display: upcoming soonest first, then recent past, with featured lead first. */
export function sortEventsForDisplay(events: Event[]): Event[] {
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

  return combined;
}

/**
 * Home -> Events fallback slice of up to 3 featured events.
 */
export function selectHomeEvents(events: Event[]): Event[] {
  return sortEventsForDisplay(events).slice(0, 3);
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
    profession:
      dbMember.profession || staticMatch?.profession || undefined,
    department: dbMember.department || staticMatch?.department || undefined,
    bloodGroup:
      dbMember.blood_group || staticMatch?.bloodGroup || undefined,
    email:
      dbMember.email || staticMatch?.email || undefined,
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
