interface MottoSignatureProps {
  size?: "md" | "sm";
  className?: string;
}

const BEATS = ["Lead", "Serve", "Grow"] as const;

export function MottoSignature({ size = "md", className = "" }: MottoSignatureProps) {
  const wordSize = size === "sm" ? "text-lg sm:text-xl" : "text-xl sm:text-2xl";
  const ruleWidth = size === "sm" ? "w-8" : "w-10";

  return (
    <div
      className={`flex flex-wrap items-center gap-6 sm:gap-8 ${className}`}
      aria-label="Together, we lead. Together, we serve. Together, we grow."
    >
      {BEATS.map((word) => (
        <div key={word} className="space-y-1.5">
          <span
            className={`block font-display italic ${wordSize} text-[#F5F1E8] tracking-tight leading-none`}
          >
            {word}
          </span>
          <span className={`block h-px ${ruleWidth} bg-[#C9A961]`} aria-hidden="true" />
        </div>
      ))}
    </div>
  );
}
