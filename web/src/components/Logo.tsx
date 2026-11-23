// Journee mascot: a pair of glasses, as in the Figma header.
export function Logo({ light = true }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2">
      <svg width="40" height="20" viewBox="0 0 40 20" aria-hidden="true">
        <circle cx="10" cy="10" r="8" fill="#fff" stroke="#f2c14e" strokeWidth="3" />
        <circle cx="30" cy="10" r="8" fill="#fff" stroke="#f2c14e" strokeWidth="3" />
        <path d="M18 9 Q20 6 22 9" fill="none" stroke="#f2c14e" strokeWidth="3" />
        <circle cx="12" cy="11" r="3" fill="#17152e" />
        <circle cx="32" cy="11" r="3" fill="#17152e" />
      </svg>
      <span className={`text-xl font-bold ${light ? "text-white" : "text-indigo"}`}>
        Journee
      </span>
    </span>
  );
}
