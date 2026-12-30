/** Hai cành lá đỡ một bông hoa. */
export const VuonSomOrnament = () => (
  <svg width="170" height="40" viewBox="0 0 170 40" fill="currentColor">
    <path d="M4 26C30 34 52 32 72 24M166 26C140 34 118 32 98 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <path d="M20 29C14 20 16 12 24 8C29 16 28 24 20 29ZM40 30C34 21 37 13 45 9C50 17 48 25 40 30ZM58 28C53 19 56 12 63 8C68 16 66 23 58 28ZM150 29C156 20 154 12 146 8C141 16 142 24 150 29ZM130 30C136 21 133 13 125 9C120 17 122 25 130 30ZM112 28C117 19 114 12 107 8C102 16 104 23 112 28Z" />
    {[0, 72, 144, 216, 288].map((turn) => <ellipse key={turn} cx="85" cy="11" rx="5" ry="7" transform={`rotate(${turn} 85 20)`} />)}
  </svg>
);
