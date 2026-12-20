"use client"

import { useContent } from "@/context/ContentContext";

interface LanguageToggleProps {
  size?: number;
  className?: string;
}

const UkFlag = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 60 30" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
    <rect width="60" height="30" fill="#00247d" />
    <g stroke="#fff" strokeWidth="6">
      <line x1="0" y1="0" x2="60" y2="30" />
      <line x1="60" y1="0" x2="0" y2="30" />
    </g>
    <g stroke="#cf142b" strokeWidth="2">
      <line x1="0" y1="0" x2="60" y2="30" />
      <line x1="60" y1="0" x2="0" y2="30" />
    </g>
    <rect x="24" width="12" height="30" fill="#fff" />
    <rect y="9" width="60" height="12" fill="#fff" />
    <rect x="26" width="8" height="30" fill="#cf142b" />
    <rect y="11" width="60" height="8" fill="#cf142b" />
  </svg>
);

const FrFlag = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 60 30" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
    <rect width="20" height="30" fill="#0055A4" />
    <rect x="20" width="20" height="30" fill="#fff" />
    <rect x="40" width="20" height="30" fill="#EF4135" />
  </svg>
);

const LanguageToggle = ({ size = 20, className = "" }: LanguageToggleProps) => {
  const { language, setLanguage } = useContent();
  const isFr = language === "fr";
  const trackH = size + 8;
  const trackW = trackH * 2;

  return (
    <button
      type="button"
      onClick={() => setLanguage(isFr ? "en" : "fr")}
      aria-label={isFr ? "Switch to English" : "Passer en français"}
      title={isFr ? "Switch to English" : "Passer en français"}
      className={`group flex cursor-pointer items-center gap-2 rounded-full focus:outline-none focus-visible:ring focus-visible:ring-zinc-500 ${className}`}
    >
      <span className={`text-xs font-semibold transition-colors ${!isFr ? "text-ui-text" : "text-ui-text/40"}`}>EN</span>
      <span
        className="relative shrink-0 overflow-hidden rounded-full border border-ui-border shadow-inner transition-all duration-200 group-hover:brightness-110"
        style={{ width: trackW, height: trackH }}
      >
        <UkFlag className={`absolute inset-0 h-full w-full transition-opacity duration-300 ${!isFr ? "opacity-100" : "opacity-0"}`} />
        <FrFlag className={`absolute inset-0 h-full w-full transition-opacity duration-300 ${isFr ? "opacity-100" : "opacity-0"}`} />
        <span
          className="absolute top-1/2 rounded-full bg-white shadow-md transition-transform duration-300 ease-out"
          style={{
            width: trackH - 4,
            height: trackH - 4,
            left: 2,
            transform: `translateY(-50%) translateX(${isFr ? trackW - trackH : 0}px)`,
          }}
        />
      </span>
      <span className={`text-xs font-semibold transition-colors ${isFr ? "text-ui-text" : "text-ui-text/40"}`}>FR</span>
    </button>
  );
};

export default LanguageToggle;
