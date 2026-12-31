/** Bông lan hồ điệp nhìn thẳng. */
export const HoDiepMarker = () => (
  <svg width="36" height="36" viewBox="-96 -84 192 160">
    <circle cy="-4" r="78" fill="#FFFFFF" />
    <g fill="#FFFFFF" stroke="#A88443" strokeWidth="5" strokeLinejoin="round">
      {[0, 128, 232].map((turn) => <path key={turn} d="M0 0C-20 -16 -26 -48 -12 -66C-6 -74 6 -74 12 -66C26 -48 20 -16 0 0Z" transform={`rotate(${turn})`} />)}
      {[1, -1].map((side) => <path key={side} d="M4 2C10 -22 34 -46 62 -42C88 -38 94 -10 80 12C66 32 30 26 4 6Z" transform={`scale(${side} 1)`} />)}
      <path d="M0 0C-16 10 -16 32 0 44C16 32 16 10 0 0Z" fill="#E3BC5C" />
    </g>
  </svg>
);
