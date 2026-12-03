import type { ReactNode } from "react";

interface SectionProps {
  id?: string;
  className?: string;
  containerClassName?: string;
  children: ReactNode;
}

export function Section({ id, className = "", containerClassName = "", children }: SectionProps) {
  return (
    <section
      id={id}
      className={`py-16 md:py-24 scroll-mt-24 relative ${className}`}
    >
      <div className={`max-w-[1200px] mx-auto px-6 ${containerClassName}`}>
        {children}
      </div>
    </section>
  );
}

interface SectionHeadingProps {
  badge?: string;
  title: string;
  subtitle?: string;
  centered?: boolean;
  className?: string;
}

export function SectionHeading({
  badge,
  title,
  subtitle,
  centered = true,
  className = "",
}: SectionHeadingProps) {
  return (
    <div className={`mb-12 ${centered ? "text-center" : "text-left"} ${className}`}>
      {badge && (
        <span className="inline-block font-nav text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A961] mb-3">
          {badge}
        </span>
      )}
      <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F1E8] tracking-tight leading-tight">
        {title}
      </h2>
      {subtitle && (
        <p className={`mt-4 text-base text-[#8E9DAE] leading-relaxed ${centered ? "max-w-2xl mx-auto" : "max-w-2xl"}`}>
          {subtitle}
        </p>
      )}
    </div>
  );
}
