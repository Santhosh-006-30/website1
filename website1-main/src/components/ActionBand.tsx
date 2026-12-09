import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Briefcase,
  Camera,
  CheckCircle2,
  Compass,
  Flame,
  Mic,
  RotateCcw,
  Shuffle,
  Sparkles,
  Trophy,
} from "lucide-react";
import { Section } from "./Section";
import { getAssetUrl } from "../config/site";
import type { ApplicationType } from "./JoinSection";
import { LiaMiniGame } from "./LiaMiniGame";

interface BeyondClubExperience {
  id: string;
  index: string;
  vibeTag: string;
  tabTitle: string;
  headline: string;
  personaBadge: string;
  hookText: string;
  image: string;
  imageAlt: string;
  perksOutsideClub: string[];
  first30Days: { step: string; detail: string }[];
  recommendedRole: ApplicationType;
  recommendedInterest: string;
  ctaLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

const EXPERIENCES: BeyondClubExperience[] = [
  {
    id: "fellowship",
    index: "01",
    vibeTag: "Beyond Meetings",
    tabTitle: "Turf Nights, Treks & True Circle",
    headline: "Your third place for chai runs, floodlight turf & weekend escapes",
    personaBadge: "The Weekend Crew",
    hookText:
      "Forget stiff suit-and-tie formality. Outside club hours, LIA is your Coimbatore crew for 5-A-Side floodlight football, acoustic music jams, Mind Matters chill circles, and Valparai weekend treks.",
    image: "/assets/events/fusion.jpg",
    imageAlt: "Friends enjoying fellowship outings and travel beyond regular meetings",
    perksOutsideClub: [
      "Bi-weekly informal hangouts across campuses (SNS, KAHE, HICAS & city)",
      "Floodlight turf matches, game evenings & open-air wellness circles",
      "Real cross-college friendships that last long after graduation",
    ],
    first30Days: [
      { step: "Week 1", detail: "Drop into a casual evening fellowship as a Guest" },
      { step: "Week 2", detail: "Join the weekend turf & chai meetup" },
      { step: "Week 4", detail: "Co-host your first campus icebreaker" },
    ],
    recommendedRole: "guest",
    recommendedInterest: "Youth Sports & Athletic Events",
    ctaLabel: "Try a Guest Meetup First",
    icon: Compass,
  },
  {
    id: "studio",
    index: "02",
    vibeTag: "Create & Ship",
    tabTitle: "Media Lab, Design & Tech Builds",
    headline: "Turn weekends into real reels, UI builds & design portfolio drops",
    personaBadge: "The Creative & Tech Builder",
    hookText:
      "Want live proof of skill instead of dummy college assignments? Shoot DSLR aftermovies, craft viral reels, design brand systems, or ship real web tools used by thousands across District 3206.",
    image: "/assets/events/layout.jpg",
    imageAlt: "Hands-on product design, UI layout wireframes and creative collaboration",
    perksOutsideClub: [
      "Own real photography, video editing, Canva/Figma & web engineering",
      "Build live portfolio case studies recruiters can actually click",
      "Learn side-by-side with senior designers, filmmakers & developers",
    ],
    first30Days: [
      { step: "Week 1", detail: "Pick your creative/tech track with Sec. Communication" },
      { step: "Week 2", detail: "Shoot or design a live campaign drop" },
      { step: "Week 4", detail: "Lead media or web release for a flagship event" },
    ],
    recommendedRole: "rotaractor",
    recommendedInterest: "Professional Skills & Technology",
    ctaLabel: "Join the Creator & Tech Core",
    icon: Camera,
  },
  {
    id: "careers",
    index: "03",
    vibeTag: "Career Accelerator",
    tabTitle: "Founder Coffee, Mentors & Job Prep",
    headline: "Skip awkward cold DMs — get mentored by engineers & founders",
    personaBadge: "The Career Strategist",
    hookText:
      "Inside LIA you work alongside working software engineers, designers, HR leads, and entrepreneurs. Get honest resume teardowns, mock interviews, startup feedback, and referral guidance over coffee.",
    image: "/assets/events/mind-matters.jpg",
    imageAlt: "Students and young professionals collaborating during LIA career and wellness session",
    perksOutsideClub: [
      "1-on-1 resume reviews & mock interviews with industry alumni",
      "Direct access to working professionals in tech, healthcare & business",
      "Zero transactional networking — build trust by collaborating",
    ],
    first30Days: [
      { step: "Week 1", detail: "Pair with a senior mentor in your field" },
      { step: "Week 2", detail: "Join an interactive career & portfolio clinic" },
      { step: "Week 4", detail: "Moderate or co-host a speaker fireside chat" },
    ],
    recommendedRole: "rotaractor",
    recommendedInterest: "Professional Skills & Technology",
    ctaLabel: "Unlock Mentorship & Join",
    icon: Briefcase,
  },
  {
    id: "stage",
    index: "04",
    vibeTag: "Own The Room",
    tabTitle: "Public Speaking, Hosting & Credentials",
    headline: "Lose stage fear & earn credentials every recruiter respects",
    personaBadge: "The Stage & Event Architect",
    hookText:
      "Command crowds of 300+ attendees, negotiate with real venues & sponsors, anchor district ceremonies, and graduate with audited leadership credentials that power MBA & placement interviews.",
    image: "/assets/events/takeoff.jpg",
    imageAlt: "Rotaract LIA leaders on stage at District 3206 ceremony",
    perksOutsideClub: [
      "Master public speaking, anchoring, sponsorship pitching & ops",
      "Verified Rotary International leadership & event certificates",
      "Network with 80+ partner clubs & NGOs across Tamil Nadu",
    ],
    first30Days: [
      { step: "Week 1", detail: "Join behind-the-scenes on an active event crew" },
      { step: "Week 2", detail: "Co-pitch partners or manage stage flow" },
      { step: "Week 4", detail: "Step onto the mic or chair an event committee" },
    ],
    recommendedRole: "rotaractor",
    recommendedInterest: "Youth Leadership & Governance",
    ctaLabel: "Claim Your Leadership Seat",
    icon: Mic,
  },
];

const QUIZ_PROMPTS: {
  id: "hobby" | "goal";
  label: string;
  options: { id: string; text: string; mapsTo: string }[];
}[] = [
  {
    id: "hobby",
    label: "1. What sounds best on a Sunday?",
    options: [
      { id: "turf", text: "Turf football, coffee & roadtrips", mapsTo: "fellowship" },
      { id: "build", text: "Cameras, UI design & building tech", mapsTo: "studio" },
      { id: "mentor", text: "Startup chats & career hacks", mapsTo: "careers" },
      { id: "mic", text: "Hosting fests & taking the stage", mapsTo: "stage" },
    ],
  },
  {
    id: "goal",
    label: "2. What do you want most this year?",
    options: [
      { id: "friends", text: "Real friends outside my campus", mapsTo: "fellowship" },
      { id: "portfolio", text: "Live portfolio work", mapsTo: "studio" },
      { id: "job", text: "Mentors & career edge", mapsTo: "careers" },
      { id: "confidence", text: "Stage confidence & leadership", mapsTo: "stage" },
    ],
  },
];

const WEEKEND_MOMENTS = [
  {
    id: "turf-chai",
    when: "Saturday · 6:30 PM",
    title: "Floodlight 5-A-Side Turf & Race Course Chai",
    spot: "Coimbatore Turf + Tea Debrief",
    vibeCount: 48,
    experienceId: "fellowship",
  },
  {
    id: "design-jam",
    when: "Sunday · 10:30 AM",
    title: "DSLR Reel Shoot & UI Campaign Design Sprint",
    spot: "Creator Lab with Media Team",
    vibeCount: 39,
    experienceId: "studio",
  },
  {
    id: "mock-round",
    when: "Friday · 7:00 PM",
    title: "1-on-1 Resume Teardown & Mock HR Rounds",
    spot: "Alumni & Tech Mentors",
    vibeCount: 56,
    experienceId: "careers",
  },
  {
    id: "hill-ride",
    when: "Sunday · 5:30 AM",
    title: "Sunrise Valparai / Isha Foothills Group Escape",
    spot: "20+ Cross-College Friends",
    vibeCount: 64,
    experienceId: "fellowship",
  },
  {
    id: "stage-mic",
    when: "District Event",
    title: "Co-Anchoring Live in Front of 350+ Peers",
    spot: "Rotary District 3206 Stage",
    vibeCount: 41,
    experienceId: "stage",
  },
];

export const ActionBand = () => {
  const navigate = useNavigate();
  const [activeId, setActiveId] = useState<string>("fellowship");
  const [mode, setMode] = useState<"game" | "explore" | "quiz">("game");
  const [quizAnswers, setQuizAnswers] = useState<{ hobby?: string; goal?: string }>({});
  const [momentIndex, setMomentIndex] = useState(0);
  const [likedMoments, setLikedMoments] = useState<Record<string, boolean>>({});

  const matchedId = quizAnswers.goal || quizAnswers.hobby || activeId;
  const active = EXPERIENCES.find((item) => item.id === matchedId) ?? EXPERIENCES[0];
  const currentMoment = WEEKEND_MOMENTS[momentIndex];
  const isMomentLiked = Boolean(likedMoments[currentMoment.id]);

  const handleSelectQuiz = (stepId: "hobby" | "goal", optionId: string, mapsTo: string) => {
    setQuizAnswers((prev) => ({ ...prev, [stepId]: mapsTo }));
    setActiveId(mapsTo);
    void optionId;
  };

  const handleResetQuiz = () => {
    setQuizAnswers({});
    setMode("explore");
  };

  const handleJoinNow = () => {
    const params = new URLSearchParams({
      type: active.recommendedRole,
      interest: active.recommendedInterest,
    });
    navigate(`/join?${params.toString()}`);
  };

  const handleGameJoin = (rankTitle: string) => {
    const role: ApplicationType = rankTitle === "Club Explorer" ? "guest" : "rotaractor";
    const interest =
      rankTitle === "MAAYON MVP" || rankTitle === "Weekend Legend"
        ? "Youth Sports & Athletic Events"
        : active.recommendedInterest;
    const params = new URLSearchParams({ type: role, interest });
    navigate(`/join?${params.toString()}`);
  };

  const quizMatchedComplete = Boolean(quizAnswers.hobby && quizAnswers.goal);

  return (
    <Section className="lia-band">
      <div className="mb-10 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="font-nav text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A961]">
            Beyond Regular Meetings
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F1E8]">
            Play, explore &amp; <em className="italic font-normal">step inside LIA</em>
          </h2>
        </div>

        <div className="inline-flex flex-wrap bg-[#07111F]/90 border border-[rgba(245,241,232,0.16)] p-1 self-start lg:self-auto">
          <button
            type="button"
            onClick={() => setMode("game")}
            className={`px-4 py-2 font-nav text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
              mode === "game"
                ? "bg-[#C9A961] text-[#07111F]"
                : "text-[#A5B4C7] hover:text-[#F5F1E8]"
            }`}
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>Play LIA Rush</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("explore")}
            className={`px-4 py-2 font-nav text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
              mode === "explore"
                ? "bg-[#C9A961] text-[#07111F]"
                : "text-[#A5B4C7] hover:text-[#F5F1E8]"
            }`}
          >
            Life Inside LIA
          </button>
          <button
            type="button"
            onClick={() => setMode("quiz")}
            className={`px-4 py-2 font-nav text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
              mode === "quiz"
                ? "bg-[#C9A961] text-[#07111F]"
                : "text-[#A5B4C7] hover:text-[#F5F1E8]"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>10-Sec Vibe Match</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Column: Beyond-Club Tabs OR Interactive 10-Sec Vibe Quiz */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4">
          {mode !== "quiz" ? (
            <div className="space-y-3" role="tablist" aria-label="Beyond Rotaract Experiences">
              {EXPERIENCES.map((exp) => {
                const Icon = exp.icon;
                const isActive = exp.id === active.id;

                return (
                  <button
                    key={exp.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setActiveId(exp.id);
                      if (mode === "game") {
                        setMode("explore");
                      }
                    }}
                    className={`w-full text-left p-4 sm:p-5 border transition-all duration-300 cursor-pointer flex items-center justify-between gap-4 ${
                      isActive
                        ? "bg-[#142D54] border-[#E4C77B] shadow-[0_12px_28px_-12px_rgba(0,0,0,0.6)]"
                        : "bg-[#09182F]/80 border-[rgba(245,241,232,0.12)] hover:border-[#C9A961]/55 hover:bg-[#0E2241]"
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`w-10 h-10 shrink-0 flex items-center justify-center border transition-colors ${
                          isActive
                            ? "bg-[#C9A961] border-[#E4C77B] text-[#07111F]"
                            : "bg-[#07111F] border-[rgba(245,241,232,0.16)] text-[#C9A961]"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </span>

                      <div className="min-w-0">
                        <span className="block font-nav text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C9A961]">
                          {exp.index} · {exp.vibeTag}
                        </span>
                        <span className="block font-display text-lg font-semibold text-[#F5F1E8] truncate">
                          {exp.tabTitle}
                        </span>
                      </div>
                    </div>

                    <ArrowRight
                      className={`w-4 h-4 shrink-0 transition-transform duration-300 ${
                        isActive ? "text-[#E4C77B] translate-x-0.5" : "text-[#6E7E91]"
                      }`}
                    />
                  </button>
                );
              })}

              {mode === "explore" && (
                <div className="bg-[#09182F]/90 border border-[rgba(228,199,123,0.28)] p-5 space-y-4 flex-1 flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[rgba(245,241,232,0.1)]">
                    <div>
                      <p className="font-nav text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C9A961]">
                        LIA Weekend Roulette
                      </p>
                      <p className="text-[11px] text-[#8E9DAE]">
                        Spin to see what happens outside club hours
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const nextIdx = (momentIndex + 1) % WEEKEND_MOMENTS.length;
                        setMomentIndex(nextIdx);
                        setActiveId(WEEKEND_MOMENTS[nextIdx].experienceId);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#152D52] hover:bg-[#1C3B6B] border border-[#C9A961]/55 font-nav text-[10px] font-semibold uppercase tracking-[0.12em] text-[#E4C77B] transition-colors cursor-pointer shrink-0"
                    >
                      <Shuffle className="w-3 h-3" />
                      <span>Spin Moment</span>
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <span className="inline-block font-nav text-[10px] font-semibold uppercase tracking-[0.12em] text-[#E4C77B]">
                      {currentMoment.when} · {currentMoment.spot}
                    </span>
                    <h4 className="font-display text-xl font-semibold text-[#F5F1E8] leading-snug">
                      {currentMoment.title}
                    </h4>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[rgba(245,241,232,0.1)]">
                    <button
                      type="button"
                      onClick={() =>
                        setLikedMoments((prev) => ({
                          ...prev,
                          [currentMoment.id]: !prev[currentMoment.id],
                        }))
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-nav font-semibold uppercase tracking-[0.1em] border transition-colors cursor-pointer ${
                        isMomentLiked
                          ? "bg-[#C9A961] border-[#E4C77B] text-[#07111F]"
                          : "bg-[#07111F]/80 border-[rgba(245,241,232,0.16)] text-[#CBD5E1] hover:border-[#C9A961]/60"
                      }`}
                    >
                      <Flame className="w-3.5 h-3.5" />
                      <span>
                        {isMomentLiked
                          ? `Counted In (${currentMoment.vibeCount + 1})`
                          : `I'd Join This (${currentMoment.vibeCount})`}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={handleJoinNow}
                      className="font-nav text-[11px] font-semibold uppercase tracking-[0.12em] text-[#E4C77B] hover:underline cursor-pointer"
                    >
                      RSVP as Guest →
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-[#09182F]/90 border border-[rgba(245,241,232,0.14)] p-5 sm:p-6 space-y-5 flex-1 flex flex-col justify-between">
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[rgba(245,241,232,0.12)]">
                  <div>
                    <p className="font-nav text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C9A961]">
                      Quick Fit Check
                    </p>
                    <h3 className="font-display text-xl font-semibold text-[#F5F1E8]">
                      Discover your LIA crew
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={handleResetQuiz}
                    title="Reset"
                    className="p-2 border border-[rgba(245,241,232,0.14)] text-[#8E9DAE] hover:text-[#E4C77B] hover:border-[#C9A961] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>

                {QUIZ_PROMPTS.map((q) => (
                  <div key={q.id} className="space-y-2.5">
                    <p className="font-nav text-xs font-semibold text-[#F5F1E8]">{q.label}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt) => {
                        const selected = quizAnswers[q.id] === opt.mapsTo;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleSelectQuiz(q.id, opt.id, opt.mapsTo)}
                            className={`px-3 py-2.5 text-left text-xs border transition-all cursor-pointer ${
                              selected
                                ? "bg-[#C9A961] border-[#E4C77B] text-[#07111F] font-semibold"
                                : "bg-[#07111F]/80 border-[rgba(245,241,232,0.14)] text-[#CBD5E1] hover:border-[#C9A961]/60 hover:text-[#F5F1E8]"
                            }`}
                          >
                            {opt.text}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-[rgba(245,241,232,0.12)] flex items-center justify-between text-xs text-[#9DB0C4]">
                <span>
                  {quizMatchedComplete
                    ? `Matched: ${active.personaBadge}`
                    : "Tap both answers to lock your personal 30-day plan →"}
                </span>
              </div>
            </div>
          )}

          {/* Member Engagement Prompt Strip */}
          <div className="bg-[#07111F]/85 border border-[rgba(245,241,232,0.14)] px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-nav text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C9A961]">
                Beyond Service Projects
              </p>
              <p className="text-xs text-[#CBD5E1]">
                {mode === "game"
                  ? "Score 240+ to unlock Weekend Legend rank — or click any left perk to preview."
                  : "Start free as a Weekend Guest, Creator Crew, or Chai Circle member."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMode(mode === "game" ? "quiz" : "game")}
              className="font-nav text-[11px] font-semibold uppercase tracking-[0.12em] text-[#E4C77B] hover:underline cursor-pointer shrink-0"
            >
              {mode === "game" ? "Try 10-Sec Vibe Match →" : "Back to LIA Rush Game →"}
            </button>
          </div>
        </div>

        {/* Right Column: Live Arcade Mini-Game OR Warm Ivory Beyond-Club Spotlight */}
        {mode === "game" ? (
          <div className="lg:col-span-7">
            <LiaMiniGame onJoinClick={handleGameJoin} />
          </div>
        ) : (
          <div className="lg:col-span-7 lia-card border-[rgba(228,199,123,0.45)] relative overflow-hidden flex flex-col justify-between shadow-[0_20px_48px_-16px_rgba(0,0,0,0.75)]">
          <span className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#A68238] via-[#E4C77B] to-[#A68238] z-10" />

          <div>
            <div className="relative h-64 sm:h-72 lg:h-[320px] w-full overflow-hidden bg-[#0B1C36] border-b border-[rgba(245,241,232,0.12)]">
              <img
                key={active.image}
                src={getAssetUrl(active.image, "")}
                alt={active.imageAlt}
                loading="eager"
                decoding="async"
                className="w-full h-full object-cover object-center transition-transform duration-700"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09172E]/85 via-[#09172E]/20 to-transparent" />
              <div className="absolute bottom-4 left-6 right-6 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#07111F]/90 border border-[#C9A961]/55 font-nav text-[10px] font-semibold uppercase tracking-[0.14em] text-[#E4C77B]">
                  <Sparkles className="w-3 h-3" />
                  {quizMatchedComplete && mode === "quiz"
                    ? `Your Match · ${active.personaBadge}`
                    : active.personaBadge}
                </span>
                <span className="font-nav text-[11px] font-semibold uppercase tracking-[0.12em] text-[#F5F1E8]/90">
                  {active.vibeTag}
                </span>
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-5">
              <div className="space-y-2.5 max-w-3xl">
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F1E8] leading-snug">
                  {active.headline}
                </h3>
                <p className="text-sm sm:text-[15px] text-[#9DB0C4] leading-relaxed">
                  {active.hookText}
                </p>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 pt-1">
                <ul className="space-y-2">
                  {active.perksOutsideClub.map((point) => (
                    <li key={point} className="flex items-start gap-2.5 text-sm text-[#DDE5EF]">
                      <CheckCircle2 className="w-4 h-4 text-[#E4C77B] shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                {/* Interactive First-30-Days Preview */}
                <div className="bg-[#07111F]/75 border border-[rgba(245,241,232,0.12)] p-4 space-y-2.5">
                  <p className="font-nav text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C9A961]">
                    Your First 30 Days in LIA
                  </p>
                  <div className="space-y-1.5">
                    {active.first30Days.map((item) => (
                      <div key={item.step} className="flex items-baseline gap-2.5 text-xs">
                        <span className="font-nav font-semibold uppercase text-[#E4C77B] shrink-0 w-14">
                          {item.step}
                        </span>
                        <span className="text-[#CBD5E1]">{item.detail}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="px-6 sm:px-8 pb-6 sm:pb-8 pt-4 border-t border-[rgba(245,241,232,0.12)] flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleJoinNow}
              className="lia-btn-solid inline-flex items-center gap-2 px-5 py-3 text-xs cursor-pointer"
            >
              <span>{active.ctaLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <span className="font-nav text-[11px] uppercase tracking-[0.1em] text-[#8E9DAE]">
              Pre-fills your Join application automatically
            </span>
          </div>
        </div>
        )}
      </div>
    </Section>
  );
};
