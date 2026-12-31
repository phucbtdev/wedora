const star = "M0 -16L4 -5H16L6.5 2L10 13.500L0 6.500L-10 13.500L-6.5 2L-16 -5H-4Z";

/** Năm ngôi sao, ngôi giữa lớn nhất. */
export const HollywoodOrnament = () => (
  <svg width="150" height="38" viewBox="0 0 150 38" fill="currentColor">
    {[[13, 0.5], [40, 0.75], [75, 1.1], [110, 0.75], [137, 0.5]].map(([x, s]) => <path key={x} d={star} transform={`translate(${x} 20) scale(${s})`} />)}
  </svg>
);
