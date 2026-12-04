import { useState, useEffect } from "react";
import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { About } from "./components/About";
import { Leadership } from "./components/Leadership";
import { ActionBand } from "./components/ActionBand";
import { Events } from "./components/Events";
import { JoinSection } from "./components/JoinSection";
import { Footer } from "./components/Footer";
import { SEO } from "./components/SEO";
import { CommandPalette } from "./components/CommandPalette";
import { ScrollToTop } from "./components/ScrollToTop";
import { CLUB_INFO } from "./data/club";
import { SITE_CONFIG } from "./config/site";

export function App() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_CONFIG.organization.name,
    alternateName: SITE_CONFIG.organization.alternateName,
    url: SITE_CONFIG.siteUrl,
    logo: `${SITE_CONFIG.siteUrl}/assets/logos/lia-shield.png`,
    foundingDate: `${SITE_CONFIG.organization.established}`,
    parentOrganization: {
      "@type": "Organization",
      name: SITE_CONFIG.organization.sponsorClub,
    },
    location: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Coimbatore",
        addressRegion: "Tamil Nadu",
        addressCountry: "IN",
      },
    },
    sameAs: [
      CLUB_INFO.contact.instagramUrl,
      CLUB_INFO.contact.linkedinUrl,
    ],
    contactPoint: {
      "@type": "ContactPoint",
      email: CLUB_INFO.contact.email,
      contactType: "general inquiries",
    },
  };

  return (
    <div className="min-h-screen lia-page text-[#F5F1E8] flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#C9A961] focus:text-[#07111F] focus:font-bold"
      >
        Skip to main content
      </a>

      <SEO canonicalPath="/" jsonLd={organizationJsonLd} />

      <Navbar onOpenSearch={() => setIsSearchOpen(true)} />

      <CommandPalette
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />

      <ScrollToTop />

      <main id="main-content" className="flex-grow">
        <Hero />
        <About />
        <Leadership />
        <ActionBand />
        <Events />
        <JoinSection variant="home" />
      </main>

      <Footer />
    </div>
  );
}

export default App;
