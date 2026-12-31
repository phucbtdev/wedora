const petal = "M0 0C-10 -4 -13 -14 -7 -19C-5 -20.500 -3 -20 -1.500 -18.500L0 -16.500L1.500 -18.500C3 -20 5 -20.500 7 -19C13 -14 10 -4 0 0Z";
const flowers = [[70, 24, 0.95], [38, 30, 0.6], [102, 30, 0.6], [16, 22, 0.36], [124, 22, 0.36]] as const;

/** Cành anh đào nằm ngang. */
export const AnhDaoOrnament = () => (
  <svg width="140" height="50" viewBox="0 0 140 50" fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 14C24 34 48 44 70 40S116 34 136 14" />
    {flowers.map(([x, y, size]) => (
      <g key={x} transform={`translate(${x} ${y}) scale(${size})`} strokeWidth={1.6 / size}>
        {[0, 72, 144, 216, 288].map((turn) => <path key={turn} d={petal} transform={`rotate(${turn})`} />)}
        <circle r="3" fill="currentColor" stroke="none" />
      </g>
    ))}
  </svg>
);
