const neck = "M24 46C30 52 48 52 54 40C58 28 46 26 45 17C44 8 53 4 59 9C62 12 61 17 58 20M59 11L52 14M24 46C14 44 8 40 2 40C8 48 18 58 34 56C48 54 54 48 54 40";

/** Hai chú hồng hạc chụm đầu. */
export const MiamiOrnament = () => (
  <svg width="126" height="62" viewBox="0 0 126 62" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <path d={neck} /><path d={neck} transform="matrix(-1 0 0 1 126 0)" />
  </svg>
);
