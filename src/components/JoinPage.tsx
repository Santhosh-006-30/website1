import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { CheckCircle2, Send } from "lucide-react";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { SEO } from "./SEO";
import { getCanonicalUrl } from "../config/site";

type ApplicationType = "member" | "volunteer";

const INTEREST_OPTIONS = [
  "Community Service & Social Welfare",
  "Youth Sports & Athletic Events",
  "Public Health Awareness (DHEEMA)",
  "Professional Skills & Technology",
  "Youth Leadership & Governance",
];

export const JoinPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialType: ApplicationType =
    searchParams.get("type") === "volunteer" ? "volunteer" : "member";

  const [selectedType, setSelectedType] = useState<ApplicationType>(initialType);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    collegeOrCompany: "",
    interest: INTEREST_OPTIONS[0],
    why: "",
  });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  useEffect(() => {
    const param = searchParams.get("type");
    if (param === "volunteer" || param === "member") {
      setSelectedType(param);
    }
  }, [searchParams]);

  const handleSelectPath = (type: ApplicationType) => {
    setSelectedType(type);
    setSubmitted(false);
    setSearchParams({ type });
    const formEl = document.getElementById("join-application-form");
    if (formEl) {
      formEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#07111F] text-[#F5F1E8] flex flex-col">
      <SEO
        title="Join Team LIA | Rotaract Club of Lead India Ahead"
        description="Apply to join the Rotaract Club of Lead India Ahead as a Member or Volunteer for Rotary Year 2026–27."
        canonicalUrl={getCanonicalUrl("/join")}
      />

      <Navbar />

      <main id="main-content" className="flex-grow pt-24 sm:pt-28 pb-20">
        {/* Header */}
        <section className="py-12 md:py-16 border-b border-[rgba(245,241,232,0.12)]">
          <div className="max-w-[1200px] mx-auto px-6 space-y-4">
            <p className="font-nav text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A961]">
              Join Team LIA · Rotary Year 2026–27
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#F5F1E8] leading-tight">
              Your next chapter <em className="italic font-normal">starts here</em>
            </h1>
            <p className="max-w-2xl text-base text-[#8E9DAE] leading-relaxed">
              Whether you are a student exploring leadership or a young professional looking to
              create meaningful social impact, the Rotaract Club of Lead India Ahead welcomes you to
              a community of purpose.
            </p>
          </div>
        </section>

        {/* Two Paths */}
        <section className="py-12 md:py-16">
          <div className="max-w-[1200px] mx-auto px-6 space-y-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <button
                type="button"
                onClick={() => handleSelectPath("member")}
                className={`text-left p-8 border transition-colors cursor-pointer ${
                  selectedType === "member"
                    ? "bg-[#152A4A] border-[#C9A961]"
                    : "bg-[#0E1F38] border-[rgba(245,241,232,0.12)] hover:border-[#C9A961]"
                }`}
              >
                <p className="font-nav text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A961] mb-2">
                  Path 01
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F1E8] mb-3">
                  Join as a Member
                </h2>
                <p className="text-sm text-[#8E9DAE] leading-relaxed mb-5">
                  Become a chartered Rotaractor in District 3206, take up club avenues or board
                  leadership, and participate in district assemblies and fellowships.
                </p>
                <span className="font-nav text-xs font-semibold uppercase tracking-[0.12em] text-[#C9A961]">
                  {selectedType === "member" ? "Selected — Fill form below ↓" : "Select Member Application →"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectPath("volunteer")}
                className={`text-left p-8 border transition-colors cursor-pointer ${
                  selectedType === "volunteer"
                    ? "bg-[#152A4A] border-[#C9A961]"
                    : "bg-[#0E1F38] border-[rgba(245,241,232,0.12)] hover:border-[#C9A961]"
                }`}
              >
                <p className="font-nav text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A961] mb-2">
                  Path 02
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F1E8] mb-3">
                  Join as a Volunteer
                </h2>
                <p className="text-sm text-[#8E9DAE] leading-relaxed mb-5">
                  Support community projects, youth football tournaments, public health campaigns like
                  DHEEMA, and campus outreach events across Coimbatore.
                </p>
                <span className="font-nav text-xs font-semibold uppercase tracking-[0.12em] text-[#C9A961]">
                  {selectedType === "volunteer" ? "Selected — Fill form below ↓" : "Select Volunteer Application →"}
                </span>
              </button>
            </div>

            {/* Application Form */}
            <div
              id="join-application-form"
              className="scroll-mt-28 max-w-2xl bg-[#0E1F38] border border-[rgba(245,241,232,0.12)] p-6 sm:p-10"
            >
              {submitted ? (
                <div className="py-8 space-y-4">
                  <div className="flex items-center gap-3 text-[#C9A961]">
                    <CheckCircle2 className="w-6 h-6" />
                    <h2 className="font-display text-2xl font-semibold text-[#F5F1E8]">
                      Thank you, {formData.name || "Friend"}
                    </h2>
                  </div>
                  <p className="text-sm sm:text-base text-[#8E9DAE] leading-relaxed">
                    Your expression of interest has been received. Team LIA 2026–27 welcomes your
                    passion and will connect with you soon!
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
                      Membership &amp; Volunteer Application
                    </p>
                    <h2 className="font-display text-2xl font-semibold text-[#F5F1E8]">
                      {selectedType === "member" ? "Join as a Member" : "Join as a Volunteer"}
                    </h2>
                  </div>

                  <div>
                    <label
                      htmlFor="join-type"
                      className="block font-nav text-xs font-semibold uppercase tracking-[0.1em] text-[#F5F1E8] mb-2"
                    >
                      Application Type *
                    </label>
                    <select
                      id="join-type"
                      value={selectedType}
                      onChange={(e) => setSelectedType(e.target.value as ApplicationType)}
                      className="w-full px-4 py-3 bg-[#152A4A] border border-[rgba(245,241,232,0.12)] text-[#F5F1E8] text-sm focus:outline-none focus:border-[#C9A961]"
                    >
                      <option value="member">Member</option>
                      <option value="volunteer">Volunteer</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="join-name"
                      className="block font-nav text-xs font-semibold uppercase tracking-[0.1em] text-[#F5F1E8] mb-2"
                    >
                      Full Name *
                    </label>
                    <input
                      id="join-name"
                      type="text"
                      required
                      autoComplete="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Your full name"
                      className="w-full px-4 py-3 bg-[#152A4A] border border-[rgba(245,241,232,0.12)] text-[#F5F1E8] placeholder-[#8E9DAE] text-sm focus:outline-none focus:border-[#C9A961]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="join-email"
                        className="block font-nav text-xs font-semibold uppercase tracking-[0.1em] text-[#F5F1E8] mb-2"
                      >
                        Email Address *
                      </label>
                      <input
                        id="join-email"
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
                        htmlFor="join-phone"
                        className="block font-nav text-xs font-semibold uppercase tracking-[0.1em] text-[#F5F1E8] mb-2"
                      >
                        Phone Number *
                      </label>
                      <input
                        id="join-phone"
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

                  <div>
                    <label
                      htmlFor="join-org"
                      className="block font-nav text-xs font-semibold uppercase tracking-[0.1em] text-[#F5F1E8] mb-2"
                    >
                      College or Company *
                    </label>
                    <input
                      id="join-org"
                      type="text"
                      required
                      value={formData.collegeOrCompany}
                      onChange={(e) => setFormData({ ...formData, collegeOrCompany: e.target.value })}
                      placeholder="e.g. SNS College of Technology, KAHE, or workplace"
                      className="w-full px-4 py-3 bg-[#152A4A] border border-[rgba(245,241,232,0.12)] text-[#F5F1E8] placeholder-[#8E9DAE] text-sm focus:outline-none focus:border-[#C9A961]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="join-interest"
                      className="block font-nav text-xs font-semibold uppercase tracking-[0.1em] text-[#F5F1E8] mb-2"
                    >
                      Primary Area of Interest *
                    </label>
                    <select
                      id="join-interest"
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

                  <div>
                    <label
                      htmlFor="join-why"
                      className="block font-nav text-xs font-semibold uppercase tracking-[0.1em] text-[#F5F1E8] mb-2"
                    >
                      Why do you want to join? *
                    </label>
                    <textarea
                      id="join-why"
                      rows={3}
                      required
                      value={formData.why}
                      onChange={(e) => setFormData({ ...formData, why: e.target.value })}
                      placeholder="Share a short note on what inspires you to join Team LIA..."
                      className="w-full px-4 py-3 bg-[#152A4A] border border-[rgba(245,241,232,0.12)] text-[#F5F1E8] placeholder-[#8E9DAE] text-sm focus:outline-none focus:border-[#C9A961]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="lia-btn-solid w-full py-3.5 text-xs flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>Submit Expression of Interest</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};
