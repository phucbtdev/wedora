/** Bông lan trắng giữa hai cành nụ vàng. */
export const LucBaoOrnament = () => (
  <svg width="170" height="54" viewBox="0 0 170 54" strokeLinecap="round" strokeLinejoin="round">
    {[1, -1].map((side) => (
      <g key={side} transform={side < 0 ? "translate(170 0) scale(-1 1)" : undefined}>
        <path d="M62 32C44 42 24 40 4 27" fill="none" stroke="#C99A45" strokeWidth="1.600" />
        {["M46 38C44 29 36 26 30 28C32 35 39 40 46 38Z", "M27 37C26 29 19 25 13 27C15 34 21 38 27 37Z", "M36 39C32 43 27 46 22 46C25 41 30 38 36 39Z"].map((d) => <path key={d} d={d} fill="#1F8A67" stroke="#C99A45" strokeWidth="1" />)}
        <circle cx="4" cy="27" r="2.600" fill="#C99A45" />
      </g>
    ))}
    <g stroke="#C99A45" strokeWidth="0.900" fill="#FFFFFF">
      {[0, 128, 232].map((turn) => <path key={turn} d="M85 27C78 19 78 9 85 3C92 9 92 19 85 27Z" fill="#E8EFDF" transform={`rotate(${turn} 85 27)`} />)}
      <path d="M85 27C88 13 103 9 110 17C114 26 102 36 85 27Z" /><path d="M85 27C82 13 67 9 60 17C56 26 68 36 85 27Z" />
      <path d="M85 27C78 29 79 39 85 42C91 39 92 29 85 27Z" fill="#EFC558" /><circle cx="85" cy="25.500" r="3" />
    </g>
  </svg>
);
