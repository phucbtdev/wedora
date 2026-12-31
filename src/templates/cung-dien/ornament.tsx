const half = "M66 24C52 6 28 4 18 16C10 27 24 36 32 28C38 21 30 14 24 19M50 12C48 4 40 1 33 2C35 9 42 13 50 12ZM60 20C64 12 62 5 57 1C53 7 54 15 60 20Z";

/** Hai dây lá cuốn chụm vào viên ngọc. */
export const CungDienOrnament = () => (
  <svg width="140" height="38" viewBox="0 0 140 38" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <path d={half} /><path d={half} transform="matrix(-1 0 0 1 140 0)" />
    <circle cx="70" cy="28" r="4" fill="currentColor" stroke="none" />
  </svg>
);
