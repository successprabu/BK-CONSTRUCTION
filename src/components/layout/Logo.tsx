export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-center gap-3 ${className}`}>
      <svg viewBox="0 0 44 44" className="h-11 w-11" aria-hidden="true">
        <rect x="1" y="1" width="42" height="42" rx="2" fill="none" stroke="var(--color-gold)" strokeWidth="1.2" />
        <path d="M8 36V12M36 36V20" stroke="var(--color-gold)" strokeOpacity=".35" strokeWidth=".8" />
        <text x="22" y="29" textAnchor="middle" fontFamily="var(--font-display)" fontSize="19" fontWeight="600" fill="var(--color-gold)">
          BK
        </text>
      </svg>
      <span className="leading-none">
        <span className="block font-display text-[1.2rem] tracking-[0.06em] text-ivory">BK CONSTRUCTION</span>
        <span className="mt-1 block text-[0.6rem] tracking-[0.34em] text-gold/90">AND REAL ESTATE</span>
      </span>
    </span>
  );
}
