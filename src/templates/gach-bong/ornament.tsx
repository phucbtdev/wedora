/** Ba viên gạch xoay chéo. */
export const GachBongOrnament = () => (
  <svg width="130" height="34" viewBox="0 0 130 34" fill="currentColor">
    <path d="M2 17H34M96 17H128" stroke="currentColor" strokeWidth="3" />
    {[0, 90, 180, 270].map((turn) => <path key={turn} d="M65 17C58 11 58 5 65 0C72 5 72 11 65 17Z" transform={`rotate(${turn} 65 17)`} />)}
    <path d="M42 10L49 17L42 24L35 17ZM88 10L95 17L88 24L81 17Z" />
  </svg>
);
