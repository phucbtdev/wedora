const half = "M64 22C52 4 30 0 22 10C16 20 24 34 38 34C50 33 58 28 64 26M60 21C50 14 42 12 35 14C31 19 36 26 44 26C50 26 56 25 60 24M62 30C56 40 46 48 30 54L32 46L24 44C40 42 52 36 60 29";

/** Nơ lụa hai cánh. */
export const CamTuCauOrnament = () => (
  <svg width="136" height="58" viewBox="0 0 136 58" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={half} /><path d={half} transform="matrix(-1 0 0 1 136 0)" />
    <rect x="61" y="17" width="14" height="14" rx="5" fill="currentColor" />
  </svg>
);
