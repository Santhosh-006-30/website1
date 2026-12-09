export type BulletinCoverPalette =
  | 'sapphire'
  | 'gold'
  | 'emerald'
  | 'amber'
  | 'crimson';

export interface BulletinEdition {
  id: string;
  issueNumber: string;
  title: string;
  themeSubtitle: string;
  month: string;
  year: number;
  tenure: string;
  coverImage?: string;
  backdropPhoto?: string;
  accentPalette: BulletinCoverPalette;
  englishUrl?: string;
  tamilUrl?: string;
  editorialNote: string;
  tamilNote?: string;
  highlights: string[];
  editorName: string;
  publishedDate: string;
  published: boolean;
}

export const BULLETIN_TENURES: { id: string; label: string; shortLabel: string; isCurrent?: boolean }[] = [
  { id: '2026-27', label: 'Tenure 2026–27', shortLabel: '26–27', isCurrent: true },
  { id: '2025-26', label: 'Tenure 2025–26', shortLabel: '25–26' },
  { id: '2024-25', label: 'Tenure 2024–25', shortLabel: '24–25' },
];

export const DEFAULT_BULLETINS: BulletinEdition[] = [
  // ================= TENURE 2026-27 (TEAM MAAYON - CURRENT) =================
  {
    id: 'lia-2026-07-july',
    issueNumber: 'ISSUE NO. : 01',
    title: 'July Bulletin',
    themeSubtitle: 'THE ONE — 13th Installation & MAAYON Charter',
    month: 'July',
    year: 2026,
    tenure: '2026-27',
    backdropPhoto: '/assets/events/the-one.jpg',
    accentPalette: 'sapphire',
    englishUrl: '/TEAM MAAYON (2).pdf',
    editorialNote:
      'Celebrating the dawn of Rotary Year 2026–27 under Presidential Theme MAAYON. Covers the 13th Installation Ceremony "THE ONE" at Texcity Hall, Team MAAYON board induction, and LIA representation at TAKEOFF DRR Installation.',
    tamilNote:
      'ரோட்டரி ஆண்டு 2026–27 "மாயோன்" கருப்பொருளின் கீழ் 13-வது பதவியேற்பு விழா (THE ONE), புதிய நிர்வாகக் குழு அறிமுகம் மற்றும் மாவட்ட DRR பதவியேற்பு நிகழ்வுகளின் சிறப்புத் தொகுப்பு.',
    highlights: [
      '13th Installation Ceremony — Rtr. Hariharan B assumes office as Club President',
      'DHEEMA World Hepatitis Day public health awareness drive with SNSCT & Coimbatore Unity',
      'TAKEOFF — LIA delegation at the RI District 3206 DRR Installation Ceremony',
    ],
    editorName: 'Club Editorial & Communication Team · LIA',
    publishedDate: '2026-07-31',
    published: true,
  },
  {
    id: 'lia-2026-08-august',
    issueNumber: 'ISSUE NO. : 02',
    title: 'August Bulletin',
    themeSubtitle: 'Youth Voices, Independence Service & Grassroots Energy',
    month: 'August',
    year: 2026,
    tenure: '2026-27',
    backdropPhoto: '/assets/events/dheema.jpg',
    accentPalette: 'amber',
    editorialNote:
      'Spotlight on grassroots youth outreach across Coimbatore — from campus wellness dialogues and liver health education to community fellowship builds.',
    tamilNote:
      'இளைஞர் நலன், சுகாதார விழிப்புணர்வு முகாம்கள் மற்றும் கோவை கல்லூரிகளில் நடைபெற்ற சமூக சேவைத் திட்டங்களின் ஆகஸ்ட் மாத சிறப்பு மலர்.',
    highlights: [
      'Follow-up community wellness screenings across partner neighborhoods',
      'Member onboarding mixer & avenue planning sprint for Team MAAYON',
      'Joint fellowship circles with Rotaract District 3206 Group 1 clubs',
    ],
    editorName: 'Club Editorial & Communication Team · LIA',
    publishedDate: '2026-08-31',
    published: true,
  },
  {
    id: 'lia-2026-09-september',
    issueNumber: 'ISSUE NO. : 03',
    title: 'September Bulletin',
    themeSubtitle: 'Literacy, Design Craft & Avenue Synergy',
    month: 'September',
    year: 2026,
    tenure: '2026-27',
    backdropPhoto: '/assets/events/layout.jpg',
    accentPalette: 'emerald',
    editorialNote:
      'Exploring Basic Education & Literacy initiatives, editorial craftsmanship workshops, and cross-club knowledge exchanges led by Team LIA directors.',
    tamilNote:
      'கல்வி, இதழியல் வடிவமைப்புப் பயிற்சிகள் மற்றும் மண்டல அளவிலான கூட்டுத் திட்டங்களை ஆவணப்படுத்தும் செப்டம்பர் மாத இதழ்.',
    highlights: [
      'Editorial, visual storytelling & digital documentation bootcamp recap',
      'School outreach kits and mentorship sessions for young learners',
      'Treasurer & Club Administration Q1 efficiency milestone review',
    ],
    editorName: 'Club Editorial & Communication Team · LIA',
    publishedDate: '2026-09-30',
    published: true,
  },
  {
    id: 'lia-2026-10-october',
    issueNumber: 'ISSUE NO. : 04',
    title: 'October Bulletin',
    themeSubtitle: 'Sport For Change & Anti-Drug Advocacy',
    month: 'October',
    year: 2026,
    tenure: '2026-27',
    backdropPhoto: '/assets/events/football.jpg',
    accentPalette: 'crimson',
    editorialNote:
      'High-energy community sport mobilization pairing floodlight turf fellowships, anti-drug pledges, and Rotary Foundation awareness.',
    tamilNote:
      'விளையாட்டு வழியே போதைப்பொருள் ஒழிப்பு விழிப்புணர்வு, சமூக நல்லிணக்கம் மற்றும் ரோட்டரி அறக்கட்டளைச் சிறப்புப் பக்கங்கள்.',
    highlights: [
      'Youth sports awareness mobilization with Coimbatore Eagles Academy',
      'Evening floodlight turf fellowship & new prospect icebreakers',
      'Mid-tenure impact audit across Community & Professional Service avenues',
    ],
    editorName: 'Club Editorial & Communication Team · LIA',
    publishedDate: '2026-10-31',
    published: true,
  },

  // ================= TENURE 2025-26 =================
  {
    id: 'lia-2025-07-july',
    issueNumber: 'ISSUE NO. : 01',
    title: 'July Bulletin',
    themeSubtitle: 'Flight Path & 2025–26 Leadership Commissioning',
    month: 'July',
    year: 2025,
    tenure: '2025-26',
    backdropPhoto: '/assets/events/flight-path.jpg',
    accentPalette: 'sapphire',
    editorialNote:
      'Setting the strategic compass for Rotary Year 2025–26 — capturing the Flight Path Presidents & Secretaries seminar, club charter reflections, and incoming avenue priorities.',
    tamilNote:
      '2025–26 ரோட்டரி ஆண்டின் தொடக்க விழா, Flight Path தலைமைத்துவப் பயிற்சி மற்றும் மன்றப் பணிகளின் ஜூலை மாத இதழ்.',
    highlights: [
      'FLIGHT PATH — Incoming Presidents & Secretaries Learning Seminar at NISE',
      'Annual calendar blueprint covering Health, Sports & Youth Mental Wellness',
      'Parent club alignment with Rotary Club of Coimbatore Texcity',
    ],
    editorName: 'Rotaract LIA Editorial Board 2025–26',
    publishedDate: '2025-07-31',
    published: true,
  },
  {
    id: 'lia-2025-08-august',
    issueNumber: 'ISSUE NO. : 02',
    title: 'August Bulletin',
    themeSubtitle: 'Mind Matters & Nalaya Vidiyal 2.0',
    month: 'August',
    year: 2025,
    tenure: '2025-26',
    backdropPhoto: '/assets/events/nalaya-vidiyal.jpg',
    accentPalette: 'amber',
    editorialNote:
      'Dual flagship spotlight on International Youth Day mental health dialogue "Mind Matters" (Mann Shakthi DPP) and Independence Day grassroots football clinic "Nalaya Vidiyal 2.0".',
    tamilNote:
      'சர்வதேச இளைஞர் தின மனநலக் கருத்தரங்கு "Mind Matters" மற்றும் சுதந்திர தின "நாளைய விடியல் 2.0" கால்பந்துப் பயிற்சி முகாமின் சிறப்பு மலர்.',
    highlights: [
      'MIND MATTERS — 45+ youth across 5 Rotaract clubs breaking academic & social pressure',
      'NALAYA VIDIYAL 2.0 — 35 U-10, U-15 & U-19 girls coached by AFC B-License Coach Elavazhagan',
      'District Priority Project Mann Shakthi collaboration showcase',
    ],
    editorName: 'Rotaract LIA Editorial Board 2025–26',
    publishedDate: '2025-08-31',
    published: true,
  },
  {
    id: 'lia-2025-09-september',
    issueNumber: 'ISSUE NO. : 03',
    title: 'September Bulletin',
    themeSubtitle: 'LAYOUT — Editorial, Design & Storytelling Craft',
    month: 'September',
    year: 2025,
    tenure: '2025-26',
    backdropPhoto: '/assets/events/layout.jpg',
    accentPalette: 'emerald',
    editorialNote:
      'Dedicated to visual journalism, bulletin architecture, Photoshop workflows, and Filmora storytelling honed alongside Coimbatore Texcity and HICAS.',
    tamilNote:
      'LAYOUT மாவட்ட இதழியல் மற்றும் வடிவமைப்புப் பயிலரங்கின் அனுபவங்கள், புகைப்படக் கலை மற்றும் காணொளித் தொகுப்பு நுணுக்கங்கள்.',
    highlights: [
      'LAYOUT District Editorial Workshop hosted with Texcity & HICAS',
      'Standardizing LIA visual identity and project impact reporting',
      'Club newsletter team showcase & typography guidelines',
    ],
    editorName: 'Rotaract LIA Editorial Board 2025–26',
    publishedDate: '2025-09-30',
    published: true,
  },
  {
    id: 'lia-2025-10-october',
    issueNumber: 'ISSUE NO. : 04',
    title: 'October Bulletin',
    themeSubtitle: 'FUSION — Where Chaos Meets Coordination',
    month: 'October',
    year: 2025,
    tenure: '2025-26',
    backdropPhoto: '/assets/events/fusion.jpg',
    accentPalette: 'crimson',
    editorialNote:
      'Inside the joint KAHE × LIA professional masterclass on agile leadership, crisis navigation, delegation, and cross-functional team synergy.',
    tamilNote:
      'KAHE மற்றும் LIA இணைந்து நடத்திய "FUSION" தலைமைத்துவக் கருத்தரங்கு மற்றும் குழு ஒருங்கிணைப்புப் பயிற்சியின் சிறப்பு இதழ்.',
    highlights: [
      'FUSION Masterclass with Rotaract Club of KAHE on team dynamics',
      'Case reflections on rapid event coordination & sponsor pitching',
      'October blood donation & civic awareness pledges',
    ],
    editorName: 'Rotaract LIA Editorial Board 2025–26',
    publishedDate: '2025-10-31',
    published: true,
  },
  {
    id: 'lia-2025-11-november',
    issueNumber: 'ISSUE NO. : 05',
    title: 'November Bulletin',
    themeSubtitle: 'Community Service Month & Partner Spotlight',
    month: 'November',
    year: 2025,
    tenure: '2025-26',
    backdropPhoto: '/assets/events/mind-matters.jpg',
    accentPalette: 'gold',
    editorialNote:
      'Honouring collaborations with Coimbatore NGOs including No Food Waste, Bhumi, Siruthuli, and Shanthi Social Services across food rescue, tree planting, and care drives.',
    tamilNote:
      'கோவை தன்னார்வத் தொண்டு நிறுவனங்களுடன் இணைந்து செயல்படுத்தப்பட்ட உணவுப் பாதுகாப்பு, சுற்றுச்சூழல் மற்றும் சமூக நலப் பணிகளின் நவம்பர் மலர்.',
    highlights: [
      'Joint NGO drives with No Food Waste, Bhumi & Siruthuli',
      'Campus fellowship stories and alumni mentorship roundtables',
      'District 3206 inter-club recognition highlights',
    ],
    editorName: 'Rotaract LIA Editorial Board 2025–26',
    publishedDate: '2025-11-30',
    published: true,
  },
  {
    id: 'lia-2026-01-january',
    issueNumber: 'ISSUE NO. : 06',
    title: 'January Bulletin',
    themeSubtitle: 'New Year Momentum & District Honours',
    month: 'January',
    year: 2026,
    tenure: '2025-26',
    backdropPhoto: '/assets/events/takeoff.jpg',
    accentPalette: 'sapphire',
    editorialNote:
      'Mid-year milestone edition charting project hours completed, Rotaract District 3206 assemblies, and the transition roadmap toward the 13th Installation.',
    tamilNote:
      'அரையாண்டு சாதனைத் தொகுப்பு, மாவட்டப் பேரவை நிகழ்வுகள் மற்றும் 13-வது பதவியேற்புக்கான முன்னேற்பாடுகளை விவரிக்கும் ஜனவரி இதழ்.',
    highlights: [
      'Half-yearly impact tally: 500+ community touchpoints across Coimbatore',
      'Preparations for 5-A-Side Kids Football Tournament 2026',
      'Emerging board leaders spotlight & transition briefings',
    ],
    editorName: 'Rotaract LIA Editorial Board 2025–26',
    publishedDate: '2026-01-31',
    published: true,
  },

  // ================= TENURE 2024-25 =================
  {
    id: 'lia-2024-07-july',
    issueNumber: 'ISSUE NO. : 01',
    title: 'July Bulletin',
    themeSubtitle: 'Twelve Years of Lead India Ahead — Legacy Chronicle',
    month: 'July',
    year: 2024,
    tenure: '2024-25',
    backdropPhoto: '/assets/events/the-one.jpg',
    accentPalette: 'gold',
    editorialNote:
      'Archival chronicle opening the 2024–25 Rotary Year, revisiting Team LIA milestones since our 2012 charter under the Rotary Club of Coimbatore Texcity.',
    tamilNote:
      '2012 முதல் கோவை இளைஞர்களை வழிநடத்தி வரும் LIA மன்றத்தின் 2024–25 ஆண்டுத் தொடக்கச் சிறப்பு ஆவண இதழ்.',
    highlights: [
      '12th Year Charter & Installation commemoration',
      'Coimbatore college outreach & volunteer recruitment drive',
      'Alumni & Past Presidents Roll of Honour feature',
    ],
    editorName: 'Rotaract LIA Archive Editorial · 2024–25',
    publishedDate: '2024-07-31',
    published: true,
  },
  {
    id: 'lia-2024-10-october',
    issueNumber: 'ISSUE NO. : 02',
    title: 'October Bulletin',
    themeSubtitle: 'Grassroots Football & Youth Wellbeing Edition',
    month: 'October',
    year: 2024,
    tenure: '2024-25',
    backdropPhoto: '/assets/events/football.jpg',
    accentPalette: 'emerald',
    editorialNote:
      'Chronicling neighbourhood sports clinics, anti-substance awareness campaigns, and district service fellowships led across Coimbatore East and Peelamedu.',
    tamilNote:
      'இளைஞர் கால்பந்துப் பயிற்சிகள், போதை தடுப்பு விழிப்புணர்வு மற்றும் மாவட்டச் சேவைத் திட்டங்களின் அக்டோபர் தொகுப்பு.',
    highlights: [
      'Nalaya Vidiyal youth coaching foundations with Coimbatore Eagles',
      'Campus blood donation & preventive health partnership drives',
      'District cultural fellowship & stage leadership showcase',
    ],
    editorName: 'Rotaract LIA Archive Editorial · 2024–25',
    publishedDate: '2024-10-31',
    published: true,
  },
  {
    id: 'lia-2025-03-march',
    issueNumber: 'ISSUE NO. : 03',
    title: 'March Bulletin',
    themeSubtitle: 'Year-End Impact & Award Nominations Compendium',
    month: 'March',
    year: 2025,
    tenure: '2024-25',
    backdropPhoto: '/assets/events/nalaya-vidiyal.jpg',
    accentPalette: 'crimson',
    editorialNote:
      'Concluding digest for Tenure 2024–25 documenting flagship hours, Rotary Texcity citations, and handoff into the 2025–26 incoming council.',
    tamilNote:
      '2024–25 மன்ற ஆண்டின் நிறைவு அறிக்கை, விருதுப் பரிந்துரைகள் மற்றும் வருடாந்திர சாதனைத் தொகுப்பு.',
    highlights: [
      'Full annual ledger of service avenues and partner collaborations',
      'District Recognition & Best Avenue Director citations archive',
      'Incoming 2025–26 leadership orientation preview',
    ],
    editorName: 'Rotaract LIA Archive Editorial · 2024–25',
    publishedDate: '2025-03-31',
    published: true,
  },
];
