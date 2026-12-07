import React, { useState, useEffect } from "react";
import { Mail, Phone, MapPin, Send, CheckCircle2 } from "lucide-react";
import { CLUB_INFO } from "../data/club";
import { submitContactMessage } from "../services/submissions";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { SEO } from "./SEO";
import { getCanonicalUrl } from "../config/site";

export const ContactPage: React.FC = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setSendError("");
    try {
      await submitContactMessage({
        full_name: formData.name,
        email: formData.email,
        subject: formData.subject,
        message: formData.message,
      });
      setSent(true);
      setFormData({ name: "", email: "", subject: "", message: "" });
    } catch (err) {
      setSendError(
        err instanceof Error ? err.message : "Could not send message right now. Please try again."
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen lia-page text-[#F5F1E8] flex flex-col">
      <SEO
        title="Contact Us | Rotaract Club of Lead India Ahead"
        description="Get in touch with the Rotaract Club of Lead India Ahead for collaborative projects, district partnerships, institutional memberships, or community initiatives."
        canonicalUrl={getCanonicalUrl("/contact")}
      />

      <Navbar />

      <main id="main-content" className="flex-grow pt-24 sm:pt-28 pb-20">
        <section className="py-12 md:py-16 border-b border-[rgba(245,241,232,0.12)]">
          <div className="site-container space-y-4">
            <p className="font-nav text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A961]">
              Contact
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#F5F1E8]">
              Get in <em className="italic font-normal">touch</em>
            </h1>
            <p className="text-base text-[#8E9DAE] leading-relaxed">
              For collaborative projects, district partnerships, institutional memberships, or
              community initiatives.
            </p>
          </div>
        </section>

        <section className="py-12 md:py-16">
          <div className="site-container grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Left: Contact Details */}
            <div className="lg:col-span-5 space-y-5">
              <div className="lia-card p-6 space-y-3">
                <div className="flex items-center gap-2 font-nav text-xs font-semibold uppercase tracking-[0.12em] text-[#C9A961]">
                  <Phone className="w-4 h-4" />
                  <span>Official Secretariat Lines</span>
                </div>
                <div className="divide-y divide-[rgba(245,241,232,0.1)] pt-1">
                  {(CLUB_INFO.contact.phoneContacts ??
                    CLUB_INFO.contact.phones.map((number) => ({
                      name: "",
                      designation: "",
                      number,
                    }))
                  ).map((entry) => (
                    <div key={entry.number} className="py-2.5 first:pt-1 last:pb-0 space-y-0.5">
                      {(entry.name || entry.designation) && (
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                          {entry.name && (
                            <span className="text-sm font-semibold text-[#F5F1E8]">
                              {entry.name}
                            </span>
                          )}
                          {entry.designation && (
                            <span className="font-nav text-[11px] uppercase tracking-[0.08em] text-[#C9A961]">
                              {entry.designation}
                            </span>
                          )}
                        </div>
                      )}
                      <a
                        href={`tel:${entry.number.replace(/\s+/g, "")}`}
                        className="block text-base font-medium text-[#F5F1E8]/90 hover:text-[#C9A961] transition-colors"
                      >
                        {entry.number}
                      </a>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lia-card p-6 space-y-2">
                <div className="flex items-center gap-2 font-nav text-xs font-semibold uppercase tracking-[0.12em] text-[#C9A961]">
                  <Mail className="w-4 h-4" />
                  <span>Email</span>
                </div>
                <a
                  href={`mailto:${CLUB_INFO.contact.email}`}
                  className="block text-base font-medium text-[#F5F1E8] hover:text-[#C9A961] transition-colors break-all"
                >
                  {CLUB_INFO.contact.email}
                </a>
              </div>

              <div className="lia-card p-6 space-y-2">
                <div className="flex items-center gap-2 font-nav text-xs font-semibold uppercase tracking-[0.12em] text-[#C9A961]">
                  <MapPin className="w-4 h-4" />
                  <span>Location</span>
                </div>
                <p className="text-base font-medium text-[#F5F1E8]">{CLUB_INFO.location}</p>
                <p className="text-xs text-[#8E9DAE]">
                  {CLUB_INFO.district} · Sponsored by {CLUB_INFO.sponsorClub}
                </p>
              </div>

              <div className="lia-card p-6 space-y-3">
                <p className="font-nav text-xs font-semibold uppercase tracking-[0.12em] text-[#C9A961]">
                  Social Channels
                </p>
                <div className="space-y-2 text-sm">
                  <a
                    href={CLUB_INFO.contact.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="block text-[#F5F1E8] hover:text-[#C9A961] transition-colors"
                  >
                    Instagram: {CLUB_INFO.contact.instagram} →
                  </a>
                  <a
                    href={CLUB_INFO.contact.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="block text-[#F5F1E8] hover:text-[#C9A961] transition-colors"
                  >
                    LinkedIn: {CLUB_INFO.contact.linkedin} →
                  </a>
                </div>
              </div>
            </div>

            {/* Right: Message Form */}
            <div className="lg:col-span-7">
              <div className="lia-card p-6 sm:p-10">
                <h2 className="font-display text-2xl font-semibold text-[#F5F1E8] mb-2">
                  Send a message
                </h2>
                <p className="text-sm text-[#8E9DAE] mb-6">
                  Leave your message below and our executive team will get back to you promptly.
                </p>

                {sent ? (
                  <div className="py-10 space-y-4">
                    <div className="flex items-center gap-3 text-[#C9A961]">
                      <CheckCircle2 className="w-6 h-6" />
                      <h3 className="font-display text-2xl text-[#F5F1E8]">Message received</h3>
                    </div>
                    <p className="text-sm text-[#8E9DAE] leading-relaxed">
                      Thank you for reaching out to the Rotaract Club of Lead India Ahead. We will
                      review and respond shortly.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSent(false)}
                      className="lia-btn-outline px-5 py-2.5 text-xs cursor-pointer"
                    >
                      Send another message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block font-nav text-xs font-semibold uppercase tracking-[0.1em] text-[#F5F1E8] mb-2"
                        >
                          Your Name *
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          required
                          autoComplete="name"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          placeholder="Full name"
                          className="w-full px-4 py-3 bg-[#152A4A] border border-[rgba(245,241,232,0.12)] text-[#F5F1E8] placeholder-[#8E9DAE] text-sm focus:outline-none focus:border-[#C9A961]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block font-nav text-xs font-semibold uppercase tracking-[0.1em] text-[#F5F1E8] mb-2"
                        >
                          Email Address *
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          required
                          autoComplete="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="name@example.com"
                          className="w-full px-4 py-3 bg-[#152A4A] border border-[rgba(245,241,232,0.12)] text-[#F5F1E8] placeholder-[#8E9DAE] text-sm focus:outline-none focus:border-[#C9A961]"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-subject"
                        className="block font-nav text-xs font-semibold uppercase tracking-[0.1em] text-[#F5F1E8] mb-2"
                      >
                        Subject
                      </label>
                      <input
                        id="contact-subject"
                        type="text"
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        placeholder="Partnership, project collaboration, or inquiry"
                        className="w-full px-4 py-3 bg-[#152A4A] border border-[rgba(245,241,232,0.12)] text-[#F5F1E8] placeholder-[#8E9DAE] text-sm focus:outline-none focus:border-[#C9A961]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block font-nav text-xs font-semibold uppercase tracking-[0.1em] text-[#F5F1E8] mb-2"
                      >
                        Message *
                      </label>
                      <textarea
                        id="contact-message"
                        rows={5}
                        required
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        placeholder="Share how you would like to collaborate or connect..."
                        className="w-full px-4 py-3 bg-[#152A4A] border border-[rgba(245,241,232,0.12)] text-[#F5F1E8] placeholder-[#8E9DAE] text-sm focus:outline-none focus:border-[#C9A961]"
                      />
                    </div>

                    {sendError && (
                      <p className="text-sm text-red-300 bg-red-500/10 border border-red-500/25 px-4 py-3">
                        {sendError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={sending}
                      className="lia-btn-solid w-full py-3.5 text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      <Send className="w-4 h-4" />
                      <span>{sending ? "Sending Message..." : "Send Message"}</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};
