export type ClubInfo = {
  clubName: string;
  shortName: string;
  established: number;
  district: string;
  clubId: string;
  group: number;
  zone: number;
  location: string;
  sponsorClub: string;
  rotaryYear: string;
  currentTheme: string;
  /** @deprecated Use teamThemeStatement instead */
  themeStatementPlaceholder?: string;
  /** Annual team identity name, e.g. "TEAM LIA" */
  teamTheme: string;
  /** Short tagline for the annual team identity */
  teamThemeTagline: string;
  /** Full theme statement for editorial/hero display */
  teamThemeStatement: string;
  /** Extended vision paragraph for editorial sections */
  teamThemeVision: string;
  president: {
    name: string;
    title: string;
    term: string;
  };
  contact: {
    phones: string[];
    phoneContacts?: {
      name: string;
      designation: string;
      number: string;
    }[];
    email: string;
    instagram: string;
    instagramUrl: string;
    linkedin: string;
    linkedinUrl: string;
    address: string;
  };
  links: {
    joinUrl: string;
    volunteerUrl: string;
  };
};

export type Event = {
  id: string;
  title: string;
  subtitle?: string;
  slug: string;
  date?: string;
  endDate?: string;
  displayDate?: string;
  startTime?: string;
  endTime?: string;
  year: number;
  category: string;
  status: "completed" | "upcoming";
  eventStatus?: "upcoming" | "past";
  location?: string;
  description: string;
  shortDescription: string;
  image?: string;
  images?: {
    url: string;
    caption?: string | null;
  }[];
  featured: boolean;
  featuredOnHome?: boolean;
  organizerType: "LIA" | "LIA_COLLABORATION" | "DISTRICT" | "EXTERNAL";
  liaRole: "ORGANIZER" | "CO_ORGANIZER" | "PARTICIPANT" | "REPRESENTATIVE";
  organizer?: string;
  collaborators?: string[];
  tags: string[];
  source?: {
    platform: "Instagram" | "LinkedIn" | "External";
    url?: string;
    verified: boolean;
  };
};

export type Project = {
  id: string;
  title: string;
  slug: string;
  category: string;
  date: string;
  year: number;
  description: string;
  shortDescription: string;
  image: string;
  featured: boolean;
  impactMetrics?: {
    label: string;
    value: string;
  }[];
  collaborators?: string[];
  source?: {
    platform: "Instagram" | "LinkedIn" | "External";
    url?: string;
    verified: boolean;
  };
};

export type TeamMember = {
  id: string;
  name: string;
  position: string;
  term: string;
  image?: string;
  letterImage?: string;
  bio?: string;
  collegeOrCompany?: string;
  profession?: string;
  department?: string;
  bloodGroup?: string;
  email?: string;
  isExecutive?: boolean;
  showOnHome?: boolean;
  homeOrder?: number;
  roleCategory?: 'PRESIDENT' | 'EXECUTIVE' | 'DIRECTOR' | 'PROJECT_LEAD' | 'MEMBER';
  linkedin?: string;
  instagram?: string;
};

export type MeetingPublic = {
  id: string;
  type: 'BOD' | 'General Body' | 'District' | 'Other';
  title: string;
  date: string;
  startTime?: string | null;
  endTime?: string | null;
  mode: 'In person' | 'Online' | 'Hybrid';
  venue?: string | null;
  meetingLink?: string | null;
  agenda?: string | null;
  minutesFileUrl?: string | null;
  minutesPublic: boolean;
  status: 'upcoming' | 'held' | 'cancelled';
};

export type FlagshipProgramme = {
  id: string;
  title: string;
  subtitle: string;
  avenue: string;
  cadence: string;
  description: string;
  image: string;
  metrics: { label: string; value: string }[];
  partners: string[];
  relatedPath: string;
  relatedLabel: string;
};

export type Milestone = {
  year: string;
  title: string;
  description: string;
  image?: string;
  category?: string;
};

export type GalleryItem = {
  id: string;
  title: string;
  category: "EVENTS" | "PROJECTS" | "COMMUNITY" | "LEADERSHIP";
  image: string;
  date: string;
  caption?: string;
};
