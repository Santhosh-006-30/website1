import React, { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { SEO } from "./SEO";
import { getCanonicalUrl } from "../config/site";
import { JoinSection, normalizeApplicationType, type ApplicationType } from "./JoinSection";

export const JoinPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentType = normalizeApplicationType(searchParams.get("type"));
  const currentInterest = searchParams.get("interest");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  const handleTypeChange = (type: ApplicationType) => {
    const next = new URLSearchParams(searchParams);
    next.set("type", type);
    setSearchParams(next);
  };

  return (
    <div className="min-h-screen lia-page text-[#F5F1E8] flex flex-col">
      <SEO
        title="Join Team LIA | Rotaract Club of Lead India Ahead"
        description="Apply to join the Rotaract Club of Lead India Ahead as a Rotaractor, Volunteer, Partner, or Guest for Rotary Year 2026–27."
        canonicalUrl={getCanonicalUrl("/join")}
      />

      <Navbar />

      <main id="main-content" className="flex-grow pt-24 sm:pt-28 pb-20">
        <JoinSection
          key={currentInterest || "default"}
          variant="page"
          initialInterest={currentInterest}
          selectedType={currentType}
          onTypeChange={handleTypeChange}
        />
      </main>

      <Footer />
    </div>
  );
};
