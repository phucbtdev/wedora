/** Hai dải mây men màu chầu viên ngọc. */
export const LongPhungOrnament = () => (
  <svg width="148" height="48" viewBox="0 0 148 48" stroke="#D2A351" strokeWidth="1.600" strokeLinecap="round" strokeLinejoin="round">
    {[1, -1].map((side) => (
      <g key={side} transform={side < 0 ? "translate(148 0) scale(-1 1)" : undefined}>
        <path d="M2 36C12 38 14 32 19 32C15 23 22 15 30 18C31 7 47 6 49 17C57 13 64 21 58 29C55 37 20 41 2 36Z" fill={side > 0 ? "#2C9C88" : "#E2483F"} />
        <path d="M23 33C20 26 27 20 31 25M37 31C32 20 41 14 46 20M51 31C49 24 54 19 58 24" fill="none" stroke="#FBE3A6" />
      </g>
    ))}
    <circle cx="74" cy="27" r="10.500" fill="#0E4A57" strokeWidth="2" /><path d="M74 19C78 23 79.500 26 77.500 30C76 32.500 72 32.500 70.500 30C69 27 72.500 25 74 19Z" fill="#FFF1D6" stroke="none" /><path d="M74 12C71 8 75 6 74 2C79 6 78 9 74 12Z" fill="#E2483F" strokeWidth="1.200" />
  </svg>
);
