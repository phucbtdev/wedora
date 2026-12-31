const petal = "M70 24C62 20 60 8 66 5C68 4 69 5 70 6C71 5 72 4 74 5C80 8 78 20 70 24Z";

/** Bông hoa nhỏ giữa hai chuỗi ngọc nhỏ dần. */
export const NgocTraiOrnament = () => (
  <svg width="140" height="46" viewBox="0 0 140 46" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
    {[0, 72, 144, 216, 288].map((turn) => <path key={turn} d={petal} transform={`rotate(${turn} 70 24)`} />)}
    <circle cx="70" cy="24" r="3" fill="currentColor" />
    {[42, 31, 21.5, 13.5, 7].map((x, i) => [x, 140 - x].map((cx) => <circle key={cx} cx={cx} cy="24" r={5 - i * 0.8} />))}
  </svg>
);
