import React, { useState, useId, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Award, CheckCircle2, Clock, Handshake, HeartHandshake, Send, ShieldCheck, Users } from "lucide-react";
import { submitJoinApplication } from "../services/submissions";

export type ApplicationType = "rotaractor" | "volunteer" | "partner" | "guest";

interface JoinRoleOption {
  id: ApplicationType;
  badge: string;
  title: string;
  buttonLabel: string;
  commitment: string;
  description: string;
  perks: string[];
  icon: React.ComponentType<{ className?: string }>;
}

const JOIN_ROLES: JoinRoleOption[] = [
  {
    id: "rotaractor",
    badge: "Full Member",
    title: "Rotaractor",
    buttonLabel: "Join as Rotaractor",
    commitment: "Monthly meets & active avenues",
    description:
      "Become a chartered Rotaractor in District 3206, take up club avenues or board leadership, and join district assemblies.",
    perks: [
      "Official Rotary International District 3206 membership",
      "Eligibility for Board & Avenue Chair leadership",
      "Access to District Assemblies, RYLAs & fellowships",
    ],
    icon: Award,
  },
  {
    id: "volunteer",
    badge: "Field Crew",
    title: "Volunteer",
    buttonLabel: "Join as Volunteer",
    commitment: "Flexible weekend drives",
    description:
      "Support community service drives, 5-A-Side kids football tournaments, Project DHEEMA camps, and campus outreach.",
    perks: [
      "Pick causes matching your schedule & weekends",
      "Verified volunteering & service hour certificates",
      "Priority invite for flagship camps & field drives",
    ],
    icon: HeartHandshake,
  },
  {
    id: "partner",
    badge: "Institution / NGO",
    title: "Partner & Collaborator",
    buttonLabel: "Join as Partner",
    commitment: "Project-based MoUs",
    description:
      "Collaborate as an institution, Rotaract club, NGO, healthcare body, or sponsor on joint social impact initiatives.",
    perks: [
      "Co-branded event credits & marquee logo showcase",
      "Direct secretariat coordination & impact reports",
      "Access to 30+ active Coimbatore youth volunteers",
    ],
    icon: Handshake,
  },
  {
    id: "guest",
    badge: "First-Timer",
    title: "Guest & Fellow",
    buttonLabel: "Join as Guest",
    commitment: "Zero-pressure intro visit",
    description:
      "Attend upcoming club fellowships, Mind Matters wellness sessions, and open workshops before formal enrollment.",
    perks: [
      "Join an upcoming session before deciding to enroll",
      "Meet President Hariharan & Team MAAYON in person",
      "No membership fee required for your first guest meet",
    ],
    icon: Users,
  },
];

const ROLE_LABELS: Record<ApplicationType, string> = {
  rotaractor: "Rotaractor (Club Member)",
  volunteer: "Volunteer",
  partner: "Partner / Collaborator",
  guest: "Guest / Event Fellow",
};

const INTEREST_OPTIONS = [
  "Community Service & Social Welfare",
  "Youth Sports & Athletic Events",
  "Public Health Awareness (DHEEMA)",
  "Professional Skills & Technology",
  "Youth Leadership & Governance",
  "Institutional & Club Partnerships",
];

const ONBOARDING_STEPS = [
  "Submit your 60-second application below",
  "Quick call from our Club Secretariat within 48 hrs",
  "Join our next Coimbatore meet or live project drive",
];

export function normalizeApplicationType(raw?: string | null): ApplicationType {
  if (raw === "volunteer" || raw === "partner" || raw === "guest" || raw === "rotaractor") {
    return raw;
  }
  if (raw === "member") {
    return "rotaractor";
  }
  return "rotaractor";
}

interface JoinSectionProps {
  variant?: "home" | "page";
  initialType?: ApplicationType;
  initialInterest?: string | null;
  selectedType?: ApplicationType;
  onTypeChange?: (type: ApplicationType) => void;
}

export const JoinSection: React.FC<JoinSectionProps> = ({
  variant = "home",
  initialType = "rotaractor",
  initialInterest,
  selectedType: controlledType,
  onTypeChange,
}) => {
  const uid = useId();
  const formRef = useRef<HTMLDivElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const resolvedInitialInterest =
    initialInterest && INTEREST_OPTIONS.includes(initialInterest)
      ? initialInterest
      : INTEREST_OPTIONS[0];

  const [internalType, setInternalType] = useState<ApplicationType>(initialType);
  const selectedType = controlledType ?? internalType;
  const activeRole = JOIN_ROLES.find((r) => r.id === selectedType) ?? JOIN_ROLES[0];

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    collegeOrCompany: "",
    interest: resolvedInitialInterest,
    why: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const handleSelectPath = (type: ApplicationType) => {
    setInternalType(type);
    setSubmitted(false);
    setSubmitError("");
    onTypeChange?.(type);
  };

  const handleTypeDropdownChange = (type: ApplicationType) => {
    setInternalType(type);
    onTypeChange?.(type);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError("");
    try {
      await submitJoinApplication({
        role_type: selectedType,
        full_name: formData.name,
        email: formData.email,
        phone: formData.phone,
        organization: formData.collegeOrCompany,
        interest_area: formData.interest,
        motivation: formData.why,
      });
      setSubmitted(true);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Could not submit application right now. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const HeadingTag = variant === "page" ? "h1" : "h2";

  return (
    <section
      id={variant === "home" ? "join" : undefined}
      className={`scroll-mt-24 ${
        variant === "home"
          ? "lia-band py-16 md:py-24"
          : "py-12 md:py-16 border-b border-[rgba(245,241,232,0.12)]"
      }`}
    >
      <div className="site-container space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-3 max-w-2xl">
            <p className="font-nav text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A961]">
              Join Team LIA · Rotary Year 2026–27
            </p>
            <HeadingTag
              className={`font-display font-semibold text-[#F5F1E8] leading-tight ${
                variant === "page" ? "text-4xl sm:text-5xl" : "text-3xl sm:text-4xl"
              }`}
            >
              Ready to <em className="italic font-normal">step in?</em>
            </HeadingTag>
            <p className="text-base text-[#8E9DAE] leading-relaxed">
              {variant === "home"
                ? "Pick a role below to open our 60-second application page — no long paperwork, just a quick conversation with our team."
                : "Choose how you'd like to start and send your details below — no long paperwork, just a quick conversation with our team."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[#A5B4C7]">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#C9A961]" />
              Under 60 sec
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#C9A961]" />
              Reply in 48 hours
            </span>
          </div>
        </div>

        {variant === "home" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {JOIN_ROLES.map((role, index) => {
              const Icon = role.icon;
              const isPrimary = index === 0;

              return (
                <Link
                  key={role.id}
                  to={`/join?type=${role.id}`}
                  className={`group p-5 border flex flex-col justify-between gap-4 transition-all duration-300 ${
                    isPrimary
                      ? "bg-gradient-to-br from-[#D7B65A] to-[#C29C42] border-[#E4C77B] text-[#07111F] hover:brightness-105 shadow-lg shadow-[#C9A961]/15"
                      : "bg-[#09182F]/85 border-[rgba(245,241,232,0.16)] text-[#F5F1E8] hover:border-[#C9A961] hover:bg-[#102446]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={`w-9 h-9 shrink-0 flex items-center justify-center border ${
                        isPrimary
                          ? "bg-[#07111F] border-[#07111F] text-[#E4C77B]"
                          : "bg-[#07111F]/80 border-[rgba(245,241,232,0.16)] text-[#C9A961]"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <span
                      className={`font-nav text-[10px] font-semibold uppercase tracking-[0.12em] ${
                        isPrimary ? "text-[#07111F]/80" : "text-[#C9A961]"
                      }`}
                    >
                      {role.badge}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display text-xl font-semibold leading-snug">
                      {role.title}
                    </h3>
                    <p
                      className={`text-xs mt-1 ${
                        isPrimary ? "text-[#07111F]/80" : "text-[#9DB0C4]"
                      }`}
                    >
                      {role.commitment}
                    </p>
                  </div>

                  <div
                    className={`pt-3 border-t flex items-center justify-between font-nav text-[11px] font-semibold uppercase tracking-[0.12em] ${
                      isPrimary
                        ? "border-[#07111F]/15 text-[#07111F]"
                        : "border-[rgba(245,241,232,0.1)] text-[#E4C77B] group-hover:text-[#F5F1E8]"
                    }`}
                  >
                    <span>{role.buttonLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <>
            {/* Compact Role Switcher Bar */}
            <div
              className="grid grid-cols-2 lg:grid-cols-4 gap-3"
              role="tablist"
              aria-label="Membership Roles"
            >
              {JOIN_ROLES.map((role) => {
                const Icon = role.icon;
                const isSelected = selectedType === role.id;

                return (
                  <button
                    key={role.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleSelectPath(role.id)}
                    className={`p-4 text-left border transition-all cursor-pointer flex items-center gap-3 ${
                      isSelected
                        ? "bg-gradient-to-r from-[#D7B65A] to-[#C29C42] border-[#E4C77B] text-[#07111F] shadow-lg shadow-[#C9A961]/15"
                        : "bg-[#09182F]/80 border-[rgba(245,241,232,0.14)] text-[#F5F1E8] hover:border-[#C9A961]/60 hover:bg-[#102446]"
                    }`}
                  >
                    <span
                      className={`w-9 h-9 shrink-0 flex items-center justify-center border ${
                        isSelected
                          ? "bg-[#07111F] border-[#07111F] text-[#E4C77B]"
                          : "bg-[#07111F]/70 border-[rgba(245,241,232,0.14)] text-[#C9A961]"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <span
                        className={`block font-nav text-[10px] font-semibold uppercase tracking-[0.12em] ${
                          isSelected ? "text-[#07111F]/75" : "text-[#C9A961]"
                        }`}
                      >
                        {role.badge}
                      </span>
                      <span className="block font-display text-base sm:text-lg font-semibold truncate">
                        {role.title}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Guided Split Funnel: Path Perks + Onboarding Steps + Application Form */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: Selected Role Value & Onboarding Roadmap */}
              <aside className="lg:col-span-4 space-y-5">
                <div className="lia-card p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[rgba(245,241,232,0.12)]">
                    <div>
                      <p className="font-nav text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C9A961]">
                        Selected Path
                      </p>
                      <h3 className="font-display text-2xl font-semibold text-[#F5F1E8]">
                        {activeRole.title}
                      </h3>
                    </div>
                    <activeRole.icon className="w-5 h-5 text-[#E4C77B] shrink-0" />
                  </div>

                  <p className="text-sm text-[#9DB0C4] leading-relaxed">{activeRole.description}</p>

                  <div className="bg-[#07111F]/70 border border-[rgba(245,241,232,0.1)] px-3.5 py-2.5">
                    <p className="font-nav text-[10px] uppercase tracking-[0.12em] text-[#C9A961]">
                      Typical Commitment
                    </p>
                    <p className="text-xs text-[#F5F1E8] mt-0.5">{activeRole.commitment}</p>
                  </div>

                  <div className="space-y-2.5 pt-1">
                    <p className="font-nav text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C9A961]">
                      What You Get
                    </p>
                    <ul className="space-y-2">
                      {activeRole.perks.map((perk) => (
                        <li key={perk} className="flex items-start gap-2 text-xs text-[#DDE5EF]">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#C9A961] shrink-0 mt-0.5" />
                          <span>{perk}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="lia-card p-6 space-y-3">
                  <p className="font-nav text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C9A961]">
                    What Happens Next
                  </p>
                  <ol className="space-y-2.5">
                    {ONBOARDING_STEPS.map((step, i) => (
                      <li key={step} className="flex items-start gap-2.5 text-xs text-[#9DB0C4]">
                        <span className="w-5 h-5 shrink-0 bg-[#152A4A] border border-[#C9A961]/40 text-[#E4C77B] font-nav text-[10px] font-semibold flex items-center justify-center">
                          {i + 1}
                        </span>
                        <span className="pt-0.5">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </aside>

              {/* Right: Application Form */}
              <div
                ref={formRef}
                id="join-application-form"
                className="lg:col-span-8 scroll-mt-28 w-full lia-card p-6 sm:p-8"
              >
                {submitted ? (
                  <div className="py-10 space-y-4">
                    <div className="flex items-center gap-3 text-[#C9A961]">
                      <CheckCircle2 className="w-6 h-6" />
                      <h3 className="font-display text-2xl font-semibold text-[#F5F1E8]">
                        Thank you, {formData.name || "Friend"}
                      </h3>
                    </div>
                    <p className="text-sm sm:text-base text-[#8E9DAE] leading-relaxed">
                      Your {ROLE_LABELS[selectedType]} expression of interest has been received. Team
                      LIA 2026–27 welcomes your passion and will connect with you soon!
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setFormData({
                          name: "",
                          email: "",
                          phone: "",
                          collegeOrCompany: "",
                          interest: INTEREST_OPTIONS[0],
                          why: "",
                        });
                      }}
                      className="lia-btn-outline px-5 py-2.5 text-xs cursor-pointer"
                    >
                      Submit another application
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="space-y-1 pb-4 border-b border-[rgba(245,241,232,0.12)]">
                      <p className="font-nav text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A961]">
                        Direct Application
                      </p>
                      <h3 className="font-display text-2xl font-semibold text-[#F5F1E8]">
                        Join as {ROLE_LABELS[selectedType]}
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor={`${uid}-type`}
                          className="block font-nav text-xs font-semibold uppercase tracking-[0.1em] text-[#F5F1E8] mb-2"
                        >
                          Application Role *
                        </label>
                        <select
                          id={`${uid}-type`}
                          value={selectedType}
                          onChange={(e) =>
                            handleTypeDropdownChange(e.target.value as ApplicationType)
                          }
                          className="w-full px-4 py-3 bg-[#152A4A] border border-[rgba(245,241,232,0.12)] text-[#F5F1E8] text-sm focus:outline-none focus:border-[#C9A961]"
                        >
                          <option value="rotaractor">Rotaractor (Club Member)</option>
                          <option value="volunteer">Volunteer</option>
                          <option value="partner">Partner / Collaborator</option>
                          <option value="guest">Guest / Event Fellow</option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor={`${uid}-name`}
                          className="block font-nav text-xs font-semibold uppercase tracking-[0.1em] text-[#F5F1E8] mb-2"
                        >
                          Full Name *
                        </label>
                        <input
                          ref={nameInputRef}
                          id={`${uid}-name`}
                          type="text"
                          required
                          autoComplete="name"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          placeholder="Your full name"
                          className="w-full px-4 py-3 bg-[#152A4A] border border-[rgba(245,241,232,0.12)] text-[#F5F1E8] placeholder-[#8E9DAE] text-sm focus:outline-none focus:border-[#C9A961]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor={`${uid}-email`}
                          className="block font-nav text-xs font-semibold uppercase tracking-[0.1em] text-[#F5F1E8] mb-2"
                        >
                          Email Address *
                        </label>
                        <input
                          id={`${uid}-email`}
                          type="email"
                          required
                          autoComplete="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="name@example.com"
                          className="w-full px-4 py-3 bg-[#152A4A] border border-[rgba(245,241,232,0.12)] text-[#F5F1E8] placeholder-[#8E9DAE] text-sm focus:outline-none focus:border-[#C9A961]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`${uid}-phone`}
                          className="block font-nav text-xs font-semibold uppercase tracking-[0.1em] text-[#F5F1E8] mb-2"
                        >
                          Phone Number *
                        </label>
                        <input
                          id={`${uid}-phone`}
                          type="tel"
                          required
                          autoComplete="tel"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          placeholder="+91 98765 43210"
                          className="w-full px-4 py-3 bg-[#152A4A] border border-[rgba(245,241,232,0.12)] text-[#F5F1E8] placeholder-[#8E9DAE] text-sm focus:outline-none focus:border-[#C9A961]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor={`${uid}-org`}
                          className="block font-nav text-xs font-semibold uppercase tracking-[0.1em] text-[#F5F1E8] mb-2"
                        >
                          College or Organization *
                        </label>
                        <input
                          id={`${uid}-org`}
                          type="text"
                          required
                          value={formData.collegeOrCompany}
                          onChange={(e) =>
                            setFormData({ ...formData, collegeOrCompany: e.target.value })
                          }
                          placeholder="e.g. SNS College of Technology, KAHE, or workplace"
                          className="w-full px-4 py-3 bg-[#152A4A] border border-[rgba(245,241,232,0.12)] text-[#F5F1E8] placeholder-[#8E9DAE] text-sm focus:outline-none focus:border-[#C9A961]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`${uid}-interest`}
                          className="block font-nav text-xs font-semibold uppercase tracking-[0.1em] text-[#F5F1E8] mb-2"
                        >
                          Primary Area of Interest *
                        </label>
                        <select
                          id={`${uid}-interest`}
                          value={formData.interest}
                          onChange={(e) => setFormData({ ...formData, interest: e.target.value })}
                          className="w-full px-4 py-3 bg-[#152A4A] border border-[rgba(245,241,232,0.12)] text-[#F5F1E8] text-sm focus:outline-none focus:border-[#C9A961]"
                        >
                          {INTEREST_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor={`${uid}-why`}
                        className="block font-nav text-xs font-semibold uppercase tracking-[0.1em] text-[#F5F1E8] mb-2"
                      >
                        Why do you want to join? *
                      </label>
                      <textarea
                        id={`${uid}-why`}
                        rows={3}
                        required
                        value={formData.why}
                        onChange={(e) => setFormData({ ...formData, why: e.target.value })}
                        placeholder="Share a short note on what inspires you to join Team LIA..."
                        className="w-full px-4 py-3 bg-[#152A4A] border border-[rgba(245,241,232,0.12)] text-[#F5F1E8] placeholder-[#8E9DAE] text-sm focus:outline-none focus:border-[#C9A961]"
                      />
                    </div>

                    {submitError && (
                      <p className="text-sm text-red-300 bg-red-500/10 border border-red-500/25 px-4 py-3">
                        {submitError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="lia-btn-solid w-full py-3.5 text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      <Send className="w-4 h-4" />
                      <span>
                        {submitting
                          ? "Submitting Application..."
                          : `Submit ${ROLE_LABELS[selectedType]} Application`}
                      </span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
};
