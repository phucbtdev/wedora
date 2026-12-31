const tones = ["#EADFFB", "#D3BDF1", "#B598E0", "#8F6CC4", "#6F4CA8"];
// Mỗi hàng: vị trí ngang của từng bông, thon dần xuống dưới
const rows = [[-13, -4, 5, 13], [-10, -1, 9], [-12, -5, 4, 11], [-8, 0, 8], [-5, 4], [-6, 1, 6], [-2, 3], [0], [1], [0]];

/** Ba chùm tử đằng rủ từ một nhành cong. */
export const TuDangOrnament = () => (
  <svg width="150" height="92" viewBox="-75 -16 150 92">
    <path d="M-72 4C-44 -16 -20 8 0 -3S44 -16 72 4" fill="none" stroke="#B8945A" strokeWidth="2" strokeLinecap="round" />
    {[-58, -22, 22, 58].map((x) => <path key={x} d="M0 0C7 -8 19 -8 26 0C19 7 7 7 0 0Z" fill="#8FB08C" transform={`translate(${x} -4) rotate(${x < 0 ? 150 : 30})`} />)}
    {[[-42, 0, 0.72], [42, 0, 0.72], [0, 2, 1]].map(([x, y, scale]) => (
      <g key={x} transform={`translate(${x} ${y}) scale(${scale})`}>
        {rows.map((row, r) => row.map((c, i) => (
          <path key={`${r}${c}`} d="M0 5C-7 5 -8 -3 -4 -5Q-1 -6 0 -3Q1 -6 4 -5C8 -3 7 5 0 5Z" transform={`translate(${c} ${4 + r * 6.8}) rotate(${c * -2.5}) scale(${1 - r * 0.06})`} fill={tones[Math.min(4, Math.floor(r / 2.2 + (i % 2) * 0.8))]} stroke="#8F6CC4" strokeWidth="0.500" />
        )))}
      </g>
    ))}
  </svg>
);
