const leaf = "M0 -28C-9 -47 -46 -50 -50 -14C-53 18 -20 44 0 72C20 44 53 18 50 -14C46 -50 9 -47 0 -28Z";

/** Một miếng trầu: ba lá trầu chụm lại, quả cau ở giữa. */
export const TrauCauOrnament = () => (
  <svg width="112" height="74" viewBox="-58 -50 116 76">
    {[-62, 62, 0].map((turn) => (
      <g key={turn} transform={`rotate(${turn}) translate(0 -6) scale(0.42 -0.42) translate(0 28)`}>
        <path d={leaf} fill={turn ? "#4F7F3C" : "#7DA757"} stroke="#2C5429" strokeWidth="2.500" />
        <path d="M0 -28V62M0 -14C-20 -14 -34 2 -38 18M0 -14C20 -14 34 2 38 18" fill="none" stroke="#DCEBB8" strokeWidth="2" />
      </g>
    ))}
    <ellipse cy="12" rx="8.500" ry="11" fill="#A9C878" stroke="#3E6B33" />
    <path d="M0 0C6 0 9 3 7.500 7C4 9 3 7 0 10C-3 7 -4 9 -7.500 7C-9 3 -6 0 0 0Z" fill="#E9CC87" stroke="#8A6526" />
  </svg>
);
