export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <img
      src="/vibex-logo.png"
      alt="VibeX by TxLabz"
      className={compact ? "h-8 w-auto object-contain" : "h-10 w-auto object-contain"}
    />
  );
}

export function WorkspaceArtwork() {
  return (
    <svg viewBox="0 0 420 310" fill="none" className="h-auto w-full" aria-hidden="true">
      <defs>
        <linearGradient id="room-glow" x1="50" y1="10" x2="350" y2="300" gradientUnits="userSpaceOnUse">
          <stop stopColor="#DDEBD5" />
          <stop offset="1" stopColor="#ADC4B1" />
        </linearGradient>
        <filter id="soft-shadow" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="12" stdDeviation="10" floodColor="#14362F" floodOpacity=".13" />
        </filter>
      </defs>
      <path d="M31 261c11-74 35-130 84-158 35-20 84-28 133-13 49 15 90 43 116 81 15 22 23 51 26 90Z" fill="url(#room-glow)" opacity=".53" />
      <path d="M57 246c31-4 52-23 61-60 8-36 31-58 68-60 30-2 54 8 76 23 18 12 37 15 64 9" stroke="#70937D" strokeWidth="1.5" strokeDasharray="4 8" opacity=".6" />
      <circle cx="312" cy="69" r="30" fill="#F8F5EA" opacity=".8" />
      <circle cx="312" cy="69" r="18" fill="#D7E4CE" opacity=".9" />
      <g filter="url(#soft-shadow)">
        <path d="M90 230h254v12H90z" fill="#173E35" opacity=".89" />
        <path d="M119 130h79v93h-79z" fill="#F2EEE1" />
        <path d="M190 130h92v93h-92z" fill="#E1ECD9" />
        <path d="M274 130h40v93h-40z" fill="#F7F3E8" />
        <path d="M119 130h195v7H119z" fill="#C3D9C4" />
        <circle cx="156" cy="164" r="11" fill="#8DAB8D" opacity=".7" />
        <path d="M140 188h38M140 195h27M207 157h53M207 166h39M207 187h56M207 196h29" stroke="#173E35" strokeWidth="3" strokeLinecap="round" opacity=".23" />
        <path d="M98 222h68l-8-12h-57z" fill="#446B57" />
        <path d="M116 221v11M154 221v11" stroke="#173E35" strokeWidth="3" />
        <path d="M244 238h38l4-22h-43z" fill="#F1DEC0" />
        <path d="M263 216v-35M263 189c-22-18-29-3-25 13 5 13 17 11 25 0ZM263 189c20-20 30-4 25 12-4 13-18 10-25-1Z" fill="#668D69" />
        <path d="M280 128h36v41h-36z" fill="#CFD9B9" />
        <path d="M313 135h20v34h-20z" fill="#8CAB91" opacity=".75" />
      </g>
      <circle cx="90" cy="68" r="22" fill="#F7F2E4" />
      <path d="M81 68h18M89 59v18" stroke="#5D9175" strokeWidth="2" strokeLinecap="round" />
      <path d="M50 121c0-6 2-10 8-10s8 4 8 10M58 92v11" stroke="#668D69" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
