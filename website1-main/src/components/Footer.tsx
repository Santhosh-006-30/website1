import { Link } from "react-router-dom";
import { ArrowUp } from "lucide-react";
import { CLUB_INFO } from "../data/club";

interface FooterProps {
  onOpenJoinModal?: () => void;
}

export const Footer = (_props: FooterProps) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="bg-gradient-to-b from-[#060F1E] via-[#040914] to-[#02050B] text-[#F5F1E8] border-t border-[rgba(201,169,97,0.22)]">
      <div className="site-container py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[rgba(245,241,232,0.12)]">
          {/* Column 1: Identity */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/assets/logos/lia-shield.png"
                alt="Rotaract Club of Lead India Ahead shield"
                className="h-11 w-auto object-contain"
              />
              <div>
                <div className="font-nav text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A961]">
                  TEAM LIA · {CLUB_INFO.rotaryYear}
                </div>
                <div className="font-display text-lg font-semibold text-[#F5F1E8]">
                  {CLUB_INFO.clubName}
                </div>
              </div>
            </div>

            <p className="text-sm text-[#8E9DAE] leading-relaxed">
              Chartered in 2012 under the Rotary Club of Coimbatore Texcity, Rotaract District 3206.
              We empower dynamic youth, cultivate future leaders, and spearhead transformational social
              initiatives across Tamil Nadu.
            </p>

            <p className="font-nav text-xs uppercase tracking-[0.1em] text-[#C9A961]">
              {CLUB_INFO.district} | Sponsored by {CLUB_INFO.sponsorClub}
            </p>
          </div>

          {/* Column 2: Navigation */}
          <div className="md:col-span-3 space-y-4">
            <h3 className="font-nav text-xs font-semibold uppercase tracking-[0.14em] text-[#F5F1E8]">
              Explore
            </h3>
            <ul className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm text-[#8E9DAE]">
              <li><Link to="/about" className="hover:text-[#C9A961] transition-colors">About</Link></li>
              <li><Link to="/team" className="hover:text-[#C9A961] transition-colors">Team</Link></li>
              <li><Link to="/events" className="hover:text-[#C9A961] transition-colors">Events</Link></li>
              <li><Link to="/projects" className="hover:text-[#C9A961] transition-colors">Projects</Link></li>
              <li><Link to="/flagships" className="hover:text-[#C9A961] transition-colors">Flagships</Link></li>
              <li><Link to="/bulletins" className="hover:text-[#C9A961] transition-colors">Bulletins</Link></li>
              <li><Link to="/gallery" className="hover:text-[#C9A961] transition-colors">Gallery</Link></li>
              <li><Link to="/contact" className="hover:text-[#C9A961] transition-colors">Contact</Link></li>
              <li><Link to="/join" className="hover:text-[#C9A961] transition-colors">Join</Link></li>
              <li><Link to="/posts" className="hover:text-[#C9A961] transition-colors">News</Link></li>
              <li><Link to="/careers" className="hover:text-[#C9A961] transition-colors">Careers</Link></li>
            </ul>
          </div>

          {/* Column 3: Guiding Principles & Contact */}
          <div className="md:col-span-4 space-y-5">
            <div className="space-y-2">
              <h3 className="font-nav text-xs font-semibold uppercase tracking-[0.14em] text-[#F5F1E8]">
                Contact
              </h3>
              <div className="space-y-1.5 text-sm text-[#8E9DAE]">
                <p>{CLUB_INFO.location}</p>
                <p>
                  <a
                    href={`mailto:${CLUB_INFO.contact.email}`}
                    className="text-[#C9A961] hover:text-[#A88842] transition-colors break-all"
                  >
                    {CLUB_INFO.contact.email}
                  </a>
                </p>
                <div className="space-y-1.5 pt-0.5">
                  {(CLUB_INFO.contact.phoneContacts ??
                    CLUB_INFO.contact.phones.map((number) => ({
                      name: "",
                      designation: "",
                      number,
                    }))
                  ).map((entry) => (
                    <div key={entry.number} className="text-xs leading-snug">
                      {(entry.name || entry.designation) && (
                        <span className="block text-[#F5F1E8]/90 font-medium">
                          {entry.name}
                          {entry.designation ? ` · ${entry.designation}` : ""}
                        </span>
                      )}
                      <a
                        href={`tel:${entry.number.replace(/\s+/g, "")}`}
                        className="text-[#8E9DAE] hover:text-[#C9A961] transition-colors"
                      >
                        {entry.number}
                      </a>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-4 pt-1 text-xs font-nav uppercase tracking-[0.1em]">
                  <a
                    href={CLUB_INFO.contact.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#C9A961] hover:text-[#A88842] transition-colors"
                  >
                    Instagram
                  </a>
                  <a
                    href={CLUB_INFO.contact.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#C9A961] hover:text-[#A88842] transition-colors"
                  >
                    LinkedIn
                  </a>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[rgba(245,241,232,0.12)] space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <Link
                  to="/about#guiding-principles"
                  className="font-nav text-xs font-semibold uppercase tracking-[0.12em] text-[#C9A961] hover:text-[#A88842] transition-colors"
                >
                  The 4-Way Test →
                </Link>
                <span className="font-nav text-[11px] uppercase tracking-[0.1em] text-[#8E9DAE]">
                  Motto: Service Above Self
                </span>
              </div>
              <p className="text-xs text-[#8E9DAE] leading-relaxed">
                1. Is it the TRUTH? · 2. Is it FAIR to all concerned? · 3. Will it build GOODWILL and BETTER FRIENDSHIPS? · 4. Will it be BENEFICIAL to all concerned?
              </p>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8E9DAE]">
          <p>
            © {new Date().getFullYear()} {CLUB_INFO.clubName} (Club ID: {CLUB_INFO.clubId}).
          </p>
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-2 font-nav text-[11px] uppercase tracking-[0.12em] text-[#8E9DAE] hover:text-[#C9A961] transition-colors cursor-pointer"
            aria-label="Back to top"
          >
            <span>Back to top</span>
            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
};
