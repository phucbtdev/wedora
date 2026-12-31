/** Hoa dâm bụt năm cánh. */
export const MiamiMarker = () => (
  <svg width="36" height="36" viewBox="0 0 36 36">
    <circle cx="18" cy="18" r="17" fill="#FFFFFF" />
    {[0, 72, 144, 216, 288].map((turn) => <path key={turn} d="M18 18C8 15 9 3 16.5 3C18 4.5 19 4.5 20.5 3.500C27 4 27 14 18 18Z" fill="#E8457E" stroke="#FFFFFF" transform={`rotate(${turn} 18 18)`} />)}
    <circle cx="18" cy="18" r="3" fill="#8E1650" /><path d="M18 18L25 11.5" stroke="#FFB02E" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);
