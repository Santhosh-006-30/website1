import React, { useState, useId, useRef } from "react";
import { Award, CheckCircle2, Handshake, HeartHandshake, Send, Users } from "lucide-react";
import { submitJoinApplication } from "../services/submissions";

export type ApplicationType = "rotaractor" | "volunteer" | "partner" | "guest";

interface JoinRoleOption {
  id: ApplicationType;
  badge: string;
  title: string;
  buttonLabel: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const JOIN_ROLES: JoinRoleOption[] = [
  {
    id: "rotaractor",
    badge: "Path 01",
    title: "Rotaractor",
    buttonLabel: "Join as Rotaractor",
    description:
      "Become a chartered Rotaractor in District 3206, take up club avenues or board leadership, and join district assemblies.",
    icon: Award,
  },
  {
    id: "volunteer",
    badge: "Path 02",
    title: "Volunteer",
    buttonLabel: "Join as Volunteer",
    description:
      "Support community service drives, 5-A-Side kids football tournaments, Project DHEEMA camps, and campus outreach.",
    icon: HeartHandshake,
  },
  {
    id: "partner",
    badge: "Path 03",
    title: "Partner & Collaborator",
    buttonLabel: "Join as Partner",
    description:
      "Collaborate as an institution, Rotaract club, NGO, healthcare body, or sponsor on joint social impact initiatives.",
    icon: Handshake,
  },
  {
    id: "guest",
    badge: "Path 04",
    title: "Guest & Fellow",
    buttonLabel: "Join as Guest",
    description:
      "Attend upcoming club fellowships, Mind Matters wellness sessions, and open workshops before formal enrollment.",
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
  selectedType?: ApplicationType;
  onTypeChange?: (type: ApplicationType) => void;
}

export const JoinSection: React.FC<JoinSectionProps> = ({
  variant = "home",
  initialType = "rotaractor",
  selectedType: controlledType,
  onTypeChange,
}) => {
  const uid = useId();
  const formRef = useRef<HTMLDivElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const [internalType, setInternalType] = useState<ApplicationType>(initialType);
  const selectedType = controlledType ?? internalType;
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    collegeOrCompany: "",
    interest: INTEREST_OPTIONS[0],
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

    if (formRef.current) {
      formRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    setTimeout(() => {
      nameInputRef.current?.focus({ preventScroll: true });
    }, 350);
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
    <>
      {/* Header Band */}
      <section
        id={variant === "home" ? "join" : undefined}
        className={`scroll-mt-24 ${
          variant === "home"
            ? "lia-band py-16 md:py-24"
            : "py-12 md:py-16 border-b border-[rgba(245,241,232,0.12)]"
        }`}
      >
        <div className="site-container space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-4">
              <p className="font-nav text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A961]">
                Join Team LIA · Rotary Year 2026–27
              </p>
              <HeadingTag
                className={`font-display font-semibold text-[#F5F1E8] leading-tight ${
                  variant === "page" ? "text-4xl sm:text-5xl" : "text-3xl sm:text-4xl"
                }`}
              >
                Your next chapter <em className="italic font-normal">starts here</em>
              </HeadingTag>
              <p className="text-base text-[#8E9DAE] leading-relaxed">
                Choose how you would like to participate in the Rotaract Club of Lead India Ahead —
                as a Rotaractor, Volunteer, Institutional Partner, or Guest Fellow — and complete
                your expression of interest below.
              </p>
            </div>
          </div>

          {/* Role Cards — Each with its own dedicated Join button */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
            {JOIN_ROLES.map((role) => {
              const Icon = role.icon;
              const isSelected = selectedType === role.id;

              return (
                <article
                  key={role.id}
                  className={`p-6 sm:p-7 flex flex-col justify-between transition-all ${
                    isSelected
                      ? "lia-card border-[#E4C77B] ring-1 ring-[#C9A961]/40"
                      : "lia-card-interactive"
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-nav text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A961]">
                        {role.badge}
                      </span>
                      <Icon className="w-5 h-5 text-[#E4C77B]" />
                    </div>

                    <h3 className="font-display text-2xl font-semibold text-[#F5F1E8]">
                      {role.title}
                    </h3>

                    <p className="text-sm text-[#8E9DAE] leading-relaxed">
                      {role.description}
                    </p>
                  </div>

                  <div className="pt-6">
                    <button
                      type="button"
                      onClick={() => handleSelectPath(role.id)}
                      className={`w-full py-3 px-4 text-xs cursor-pointer transition-all ${
                        isSelected ? "lia-btn-solid" : "lia-btn-outline"
                      }`}
                    >
                      {role.buttonLabel}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Full Application Form */}
          <div
            ref={formRef}
            id="join-application-form"
            className="scroll-mt-28 w-full lia-card p-6 sm:p-10"
          >
            {submitted ? (
              <div className="py-8 space-y-4">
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
                    Membership, Volunteer &amp; Partner Application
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
      </section>
    </>
  );
};
