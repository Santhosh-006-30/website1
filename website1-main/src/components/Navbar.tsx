import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, ChevronDown } from "lucide-react";

interface DropdownItem {
  label: string;
  to: string;
}

interface NavItem {
  label: string;
  to: string;
  matchPaths?: string[];
  dropdown?: DropdownItem[];
}

interface NavbarProps {
  onOpenJoinModal?: () => void;
  onOpenSearch?: () => void;
}

const NAV_ITEMS: NavItem[] = [
  { label: "HOME", to: "/", matchPaths: ["/"] },
  { label: "ABOUT", to: "/about", matchPaths: ["/about", "/impact"] },
  {
    label: "TEAM",
    to: "/team",
    matchPaths: ["/team"],
    dropdown: [
      { label: "Executive Council", to: "/team#executive" },
      { label: "General Board", to: "/team#general" },
      { label: "Full Directory", to: "/team" },
    ],
  },
  {
    label: "EVENTS",
    to: "/events",
    matchPaths: ["/events"],
    dropdown: [
      { label: "Upcoming Events", to: "/events?tab=upcoming" },
      { label: "Past Events", to: "/events?tab=past" },
      { label: "Club Meetings", to: "/events?tab=meetings" },
    ],
  },
  {
    label: "PROJECTS",
    to: "/projects",
    matchPaths: ["/projects"],
    dropdown: [
      { label: "All Projects", to: "/projects" },
      { label: "Community & Sports", to: "/projects?category=COMMUNITY" },
      { label: "Health & Wellness", to: "/projects?category=HEALTH" },
      { label: "Sports Development", to: "/projects?category=SPORTS" },
    ],
  },
  {
    label: "FLAGSHIPS",
    to: "/flagships",
    matchPaths: ["/flagships"],
    dropdown: [
      { label: "All Flagship Programmes", to: "/flagships" },
      { label: "Project DHEEMA", to: "/flagships#dheema" },
      { label: "Mann Shakthi / Mind Matters", to: "/flagships#mann-shakthi-mind-matters" },
      { label: "Nalaya Vidiyal", to: "/flagships#nalaya-vidiyal" },
      { label: "5-A-Side Kids Football", to: "/flagships#kids-football-tournament" },
    ],
  },
  {
    label: "BULLETINS",
    to: "/bulletins",
    matchPaths: ["/bulletins"],
    dropdown: [
      { label: "Tenure 26–27 (Current)", to: "/bulletins?tenure=2026-27" },
      { label: "Tenure 25–26", to: "/bulletins?tenure=2025-26" },
      { label: "Tenure 24–25", to: "/bulletins?tenure=2024-25" },
    ],
  },
  { label: "GALLERY", to: "/gallery", matchPaths: ["/gallery"] },
  { label: "CONTACT", to: "/contact", matchPaths: ["/contact"] },
];

export const Navbar = (_props: NavbarProps) => {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileMenuOpen(false);
    setOpenDropdown(null);
  }, [location.pathname, location.search, location.hash]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
        setOpenDropdown(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isItemActive = (item: NavItem) => {
    if (item.to === "/") {
      return location.pathname === "/";
    }
    return (item.matchPaths || [item.to]).some((p) =>
      location.pathname.startsWith(p)
    );
  };

  return (
    <header
      ref={navRef}
      className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-[#050C17]/95 via-[#0A1A33]/92 to-[#061021]/95 backdrop-blur-md border-b border-[rgba(201,169,97,0.22)]"
    >
      <div className="site-container h-16 sm:h-20 flex items-center justify-between gap-3 sm:gap-4">
        {/* Logo Left */}
        <Link
          to="/"
          className="flex items-center gap-3 shrink-0 focus-ring py-1"
          aria-label="Rotaract Club of Lead India Ahead — Home"
        >
          <img
            src="/assets/logos/lia-shield.png"
            alt="Rotaract Club of Lead India Ahead shield"
            loading="eager"
            decoding="async"
            className="h-9 sm:h-10 w-auto object-contain"
          />
          <div className="flex flex-col leading-tight">
            <span className="font-nav font-bold text-xs sm:text-sm tracking-[0.12em] uppercase text-[#F5F1E8]">
              TEAM LIA
            </span>
            <span className="font-nav text-[10px] tracking-[0.06em] text-[#8E9DAE] hidden sm:block">
              Rotaract Club of Lead India Ahead
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links (Rotaract GCT style) */}
        <nav
          aria-label="Main Navigation"
          className="hidden lg:flex items-center gap-4 xl:gap-6 2xl:gap-8"
        >
          {NAV_ITEMS.map((item) => {
            const active = isItemActive(item);
            const hasDropdown = Boolean(item.dropdown && item.dropdown.length > 0);
            const isOpen = openDropdown === item.label;

            return (
              <div
                key={item.label}
                className="relative"
                onMouseEnter={() => hasDropdown && setOpenDropdown(item.label)}
                onMouseLeave={() => hasDropdown && setOpenDropdown(null)}
              >
                <div className="flex items-center gap-1">
                  <Link
                    to={item.to}
                    aria-current={active ? "page" : undefined}
                    className={`font-nav text-[11px] xl:text-xs font-semibold uppercase tracking-[0.12em] py-2 border-b-2 transition-colors whitespace-nowrap ${
                      active
                        ? "text-[#C9A961] border-[#C9A961]"
                        : "text-[#F5F1E8] border-transparent hover:text-[#C9A961]"
                    }`}
                  >
                    {item.label}
                  </Link>
                  {hasDropdown && (
                    <button
                      type="button"
                      onClick={() =>
                        setOpenDropdown(isOpen ? null : item.label)
                      }
                      aria-label={`Toggle ${item.label} submenu`}
                      aria-expanded={isOpen}
                      className={`p-0.5 transition-colors cursor-pointer ${
                        active ? "text-[#C9A961]" : "text-[#8E9DAE] hover:text-[#C9A961]"
                      }`}
                    >
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-150 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  )}
                </div>

                {hasDropdown && isOpen && (
                  <div className="absolute top-full left-0 pt-2 w-56 z-50">
                    <div className="bg-[#0E1F38] border border-[rgba(245,241,232,0.12)] py-2">
                      {item.dropdown!.map((sub) => (
                        <Link
                          key={sub.to}
                          to={sub.to}
                          onClick={() => setOpenDropdown(null)}
                          className="block px-4 py-2 font-nav text-xs font-medium tracking-wide text-[#F5F1E8] hover:bg-[#152A4A] hover:text-[#C9A961] transition-colors"
                        >
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Right: Outlined JOIN Button + Mobile Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/join"
            className={`px-4 sm:px-5 py-2 font-nav text-[11px] sm:text-xs font-semibold uppercase tracking-[0.12em] border transition-all whitespace-nowrap ${
              location.pathname.startsWith("/join")
                ? "bg-gradient-to-r from-[#E4C77B] via-[#C9A961] to-[#A68238] text-[#060E1B] border-[#E4C77B]"
                : "border-[#C9A961]/80 text-[#E4C77B] bg-gradient-to-r from-[#C9A961]/10 to-transparent hover:from-[#E4C77B] hover:to-[#A68238] hover:text-[#060E1B] hover:border-[#E4C77B]"
            }`}
          >
            JOIN
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden p-2 border border-[rgba(245,241,232,0.12)] text-[#F5F1E8] hover:border-[#C9A961] hover:text-[#C9A961] transition-colors cursor-pointer"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation-menu"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation-menu"
          className="lg:hidden fixed inset-x-0 top-16 sm:top-20 bottom-0 lia-page border-t border-[rgba(201,169,97,0.2)] overflow-y-auto z-40"
        >
          <div className="site-container py-6 space-y-1">
            {NAV_ITEMS.map((item) => {
              const active = isItemActive(item);
              const hasDropdown = Boolean(item.dropdown && item.dropdown.length > 0);
              const expanded = mobileExpanded === item.label;

              return (
                <div
                  key={item.label}
                  className="border-b border-[rgba(245,241,232,0.12)]"
                >
                  <div className="flex items-center justify-between">
                    <Link
                      to={item.to}
                      onClick={() => setMobileMenuOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={`py-3.5 font-nav text-xs font-semibold uppercase tracking-[0.14em] flex-1 ${
                        active ? "text-[#C9A961]" : "text-[#F5F1E8]"
                      }`}
                    >
                      {item.label}
                    </Link>
                    {hasDropdown && (
                      <button
                        type="button"
                        onClick={() =>
                          setMobileExpanded(expanded ? null : item.label)
                        }
                        aria-label={`Expand ${item.label}`}
                        className="p-3 text-[#8E9DAE] hover:text-[#C9A961]"
                      >
                        <ChevronDown
                          className={`w-4 h-4 transition-transform ${
                            expanded ? "rotate-180 text-[#C9A961]" : ""
                          }`}
                        />
                      </button>
                    )}
                  </div>

                  {hasDropdown && expanded && (
                    <div className="pb-3 pl-4 space-y-1">
                      {item.dropdown!.map((sub) => (
                        <Link
                          key={sub.to}
                          to={sub.to}
                          onClick={() => setMobileMenuOpen(false)}
                          className="block py-2 text-xs font-nav text-[#8E9DAE] hover:text-[#C9A961]"
                        >
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            <div className="pt-6">
              <Link
                to="/join"
                onClick={() => setMobileMenuOpen(false)}
                className="block w-full py-3 text-center font-nav text-xs font-semibold uppercase tracking-[0.14em] border border-[#C9A961] text-[#C9A961] hover:bg-[#C9A961] hover:text-[#07111F] transition-colors"
              >
                Join Team LIA
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
