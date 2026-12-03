import React from "react";
import { Link } from "react-router-dom";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { SEO } from "./SEO";

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#07111F] text-[#F5F1E8] flex flex-col">
      <SEO
        title="404 — Page Not Found"
        description="The requested page could not be found on the Rotaract Club of Lead India Ahead website."
        noindex={true}
      />

      <Navbar />

      <main className="flex-grow flex items-center justify-center pt-28 pb-20 px-6">
        <div className="max-w-md w-full bg-[#0E1F38] border border-[rgba(245,241,232,0.12)] p-8 sm:p-10 text-center space-y-5">
          <p className="font-display text-5xl font-semibold text-[#C9A961]">404</p>
          <h1 className="font-display text-2xl font-semibold text-[#F5F1E8]">
            Page not found
          </h1>
          <p className="text-sm text-[#8E9DAE] leading-relaxed">
            The page you are looking for does not exist or has been moved.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-4">
            <Link to="/" className="lia-btn-solid px-6 py-2.5 text-xs">
              Back Home
            </Link>
            <Link to="/events" className="lia-btn-outline px-6 py-2.5 text-xs">
              View Events
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};
