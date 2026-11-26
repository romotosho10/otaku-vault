export function VaultMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label="Otaku Vault mark">
      <g fill="currentColor">
        <path d="M60 6c-4 21-12 34-20 46-8 13-16 24-16 37 0 12 9 21 18 25-4-13-4-25 2-37 7-14 14-24 16-41z" />
        <path d="M60 6c4 21 12 34 20 46 8 13 16 24 16 37 0 12-9 21-18 25 4-13 4-25-2-37-7-14-14-24-16-41z" />
        <path d="M60 32c-2 17-8 28-14 38-5 9-8 17-7 26 1 10 8 17 17 20-6-10-7-19-3-29 5-11 8-21 7-35z" />
        <path d="M60 32c2 17 8 28 14 38 5 9 8 17 7 26-1 10-8 17-17 20 6-10 7-19 3-29-5-11-8-21-7-35z" />
        <path d="M40 88l-9 24 17-9z" />
        <path d="M80 88l9 24-17-9z" />
        <path d="M52 104l8 12 8-12z" opacity="0.9" />
      </g>
    </svg>
  );
}

export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <VaultMark className="h-8 w-8 text-cream transition-colors duration-300 group-hover:text-ember md:h-9 md:w-9" />
      <span className="leading-none">
        <span className="block text-[15px] font-extrabold tracking-[0.18em] md:text-[17px]">
          OTAKU<span className="text-ember">_</span>VAULT
        </span>
        {!compact && (
          <span className="mt-1 block font-mono text-[8px] uppercase tracking-[0.34em] text-mist">
            Anime &amp; fandom society
          </span>
        )}
      </span>
    </span>
  );
}
