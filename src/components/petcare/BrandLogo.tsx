export function PetCareHeartMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path
        d="M32 56C32 56 8 41.2 8 22.5C8 14.5 14.3 8 22 8C26.7 8 30.8 10.4 32 14.1C33.2 10.4 37.3 8 42 8C49.7 8 56 14.5 56 22.5C56 41.2 32 56 32 56Z"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <circle cx="23" cy="25" r="3" fill="currentColor" />
      <circle cx="32" cy="21" r="3" fill="currentColor" />
      <circle cx="41" cy="25" r="3" fill="currentColor" />
      <path
        d="M24 36.5C24 32.5 27.6 30 32 30C36.4 30 40 32.5 40 36.5C40 39.2 37.8 41 35 41H29C26.2 41 24 39.2 24 36.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function PetCareHeroEmblem() {
  return (
    <div className="flex flex-col items-center text-center select-none">
      <span className="font-script text-3xl text-pet-teal-blue mb-1">PetCare</span>
      <div className="relative flex h-36 w-36 items-center justify-center">
        <svg viewBox="0 0 140 130" className="h-full w-full drop-shadow-xs" aria-hidden="true">
          <path
            d="M70 120C70 120 12 85 12 42C12 22 27 8 46 8C57.5 8 66.5 13.8 70 22.5C73.5 13.8 82.5 8 94 8C113 8 128 22 128 42C128 85 70 120 70 120Z"
            className="fill-pet-mint"
          />
          {/* Friendly dog silhouette */}
          <g transform="translate(24, 34)">
            <ellipse cx="26" cy="40" rx="17" ry="18" className="fill-background stroke-pet-teal-blue" strokeWidth="2.8" />
            <path d="M12 30C7 25 6 14 14 14C19 14 21 20 20 26" className="fill-background stroke-pet-teal-blue" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M40 30C45 25 46 14 38 14C33 14 31 20 32 26" className="fill-background stroke-pet-teal-blue" strokeWidth="2.8" strokeLinecap="round" />
            <circle cx="20" cy="36" r="2.2" className="fill-foreground" />
            <circle cx="32" cy="36" r="2.2" className="fill-foreground" />
            <ellipse cx="26" cy="43" rx="3.5" ry="2.5" className="fill-foreground" />
            <path d="M22 48Q26 52 30 48" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" className="text-foreground" />
          </g>
          {/* Friendly cat silhouette */}
          <g transform="translate(68, 42)">
            <ellipse cx="23" cy="34" rx="15" ry="14" className="fill-background stroke-pet-teal-blue" strokeWidth="2.8" />
            <path d="M11 26L10 12L21 21" className="fill-background stroke-pet-teal-blue" strokeWidth="2.8" strokeLinejoin="round" />
            <path d="M35 26L36 12L25 21" className="fill-background stroke-pet-teal-blue" strokeWidth="2.8" strokeLinejoin="round" />
            <circle cx="18" cy="32" r="2" className="fill-foreground" />
            <circle cx="28" cy="32" r="2" className="fill-foreground" />
            <polygon points="23,36 20.5,39 25.5,39" className="fill-foreground" />
            <path d="M19 42Q23 45 27 42" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" className="text-foreground" />
          </g>
        </svg>
      </div>
      <p className="mt-4 text-lg font-bold leading-snug text-foreground">
        Todo su cuidado.
        <br />
        Un solo lugar.
      </p>
    </div>
  );
}

export function ServiceIcon({ iconKey, className = "text-4xl" }: { iconKey: string; className?: string }) {
  const map: Record<string, string> = {
    syringe: "💉",
    dove: "🕊️",
    scissors: "✂️",
    stethoscope: "🩺",
    pill: "💊",
    bags: "🛍️",
    dog: "🐕",
    flower: "🌷",
  };
  return (
    <span className={`inline-flex items-center justify-center leading-none select-none ${className}`} aria-hidden="true">
      {map[iconKey] ?? "🐾"}
    </span>
  );
}