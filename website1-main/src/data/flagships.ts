import type { FlagshipProgramme } from "../types";

export const FLAGSHIP_PROGRAMMES: FlagshipProgramme[] = [
  {
    id: "dheema",
    title: "Project DHEEMA",
    subtitle: "Defeat Hepatitis, Empower Every Mind",
    avenue: "Health & Wellness",
    cadence: "World Hepatitis Day (Annual)",
    description:
      "A flagship public health initiative conducted on World Hepatitis Day in collaboration with Rotaract Club of SNS College of Technology and Rotaract Club of Coimbatore Unity. The programme educates youth and families on viral hepatitis transmission, liver wellness habits, vaccination importance, and early clinical screening protocols.",
    image: "/assets/events/dheema.jpg",
    metrics: [
      { label: "Focus", value: "Viral Hepatitis" },
      { label: "Partner Clubs", value: "3 Clubs" },
      { label: "Scope", value: "Community Wide" },
    ],
    partners: [
      "Rotaract Club of SNS College of Technology",
      "Rotaract Club of Coimbatore Unity",
    ],
    relatedPath: "/projects/project-dheema-hepatitis-prevention",
    relatedLabel: "View Project DHEEMA",
  },
  {
    id: "mann-shakthi-mind-matters",
    title: "Mann Shakthi / Mind Matters",
    subtitle: "Breaking the Pressure to Fit In — District Priority Project",
    avenue: "Youth Mental Wellness",
    cadence: "International Youth Day",
    description:
      "Organized under the District Priority Project \"Mann Shakthi\" in partnership with Coimbatore Gaalaxy, HICAS, Madras Cosmos, and SBSEC. The forum provides students a safe and structured dialogue around peer pressure, academic anxiety, social media expectations, and practical psychological self-care.",
    image: "/assets/events/mind-matters.jpg",
    metrics: [
      { label: "Attendees", value: "45+" },
      { label: "Partner Clubs", value: "5 Clubs" },
      { label: "Initiative", value: "Mann Shakthi" },
    ],
    partners: [
      "Rotaract Club of Coimbatore Gaalaxy",
      "Rotaract Club of HICAS",
      "Rotaract Club of Madras Cosmos",
      "Rotaract Club of SBSEC",
    ],
    relatedPath: "/projects/mind-matters-youth-mental-health",
    relatedLabel: "View Mind Matters",
  },
  {
    id: "nalaya-vidiyal",
    title: "Nalaya Vidiyal",
    subtitle: "Youth Football Development & Coaching Clinic",
    avenue: "Sports & Youth Development",
    cadence: "Independence Day Series",
    description:
      "A dedicated youth sports empowerment initiative featuring AFC B-License holder and Tamil Nadu Sub-Junior National Team Coach Mr. Elavazhagan. Young athletes across Under-10, Under-15, and Under-19 Girls categories receive professional athletic drills, tactical football fundamentals, and leadership mentorship.",
    image: "/assets/events/nalaya-vidiyal.jpg",
    metrics: [
      { label: "Players Coached", value: "35" },
      { label: "Age Groups", value: "U10, U15, U19" },
      { label: "Coach", value: "AFC B-License" },
    ],
    partners: ["Rotaract Club of Lead India Ahead"],
    relatedPath: "/projects/nalaya-vidiyal-youth-football-clinic",
    relatedLabel: "View Nalaya Vidiyal 2.0",
  },
  {
    id: "kids-football-tournament",
    title: "5-A-Side Kids Football Tournament",
    subtitle: "Grassroots Sports & Social Advocacy",
    avenue: "Community Service & Sports",
    cadence: "Annual Community Cup",
    description:
      "Organized in association with Coimbatore Eagles – New Life Sports Football Academy and Rotary Club of Coimbatore Texcity. Bringing together 120+ young footballers across 12 teams, the tournament pairs grassroots athletics with social advocacy campaigns: \"Say No to Drugs\" and \"Say No to Gender-Based Violence\".",
    image: "/assets/events/football.jpg",
    metrics: [
      { label: "Young Athletes", value: "120+" },
      { label: "Teams", value: "12" },
      { label: "Coaches", value: "30+" },
      { label: "Spectators", value: "300+" },
    ],
    partners: [
      "Coimbatore Eagles – New Life Sports Football Academy",
      "Rotary Club of Coimbatore Texcity",
    ],
    relatedPath: "/projects/kids-football-anti-drug-campaign",
    relatedLabel: "View Tournament Record",
  },
];
