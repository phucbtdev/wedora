const leaf = "M0 0C9 -8 8 -21 0 -28C-8 -21 -9 -8 0 0ZM0 0V-20";

/** Nửa vòng lá nét mực; nửa kia lật lại. */
const Branch = () => (
  <>
    <path d="M100 178C52 172 26 140 26 96C26 70 34 48 48 32" />
    {[[72, 169, -100], [48, 150, -78], [33, 126, -58], [26, 98, -42], [29, 72, -26], [38, 48, -8]].map(([x, y, turn]) => (
      <g key={turn} transform={`translate(${x} ${y})`}><path d={leaf} transform={`rotate(${turn! - 8})`} /><path d={leaf} transform={`rotate(${turn! + 84})`} /></g>
    ))}
    <path d={leaf} transform="translate(48 32) rotate(38)" />
  </>
);

/** Tờ giấy ngà che thiệp, kéo lên như rút khỏi phong bì. */
export const GiayTrangOpening = () => (
  <div className="opening-rise absolute inset-0 bg-[#FAF7F2] shadow-[0_8px_30px_rgb(43_40_38/0.3)] before:absolute before:inset-3.5 before:border before:border-[#2B2826]">
    <div className="absolute top-[25%] left-1/2 -translate-1/2">
      <svg viewBox="0 0 200 200" className="opening-seal size-[min(230px,36vh)]" fill="none" stroke="#2B2826" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="100" cy="100" r="58" fill="#F3DFD4" stroke="none" />
        <Branch /><g transform="translate(200 0) scale(-1 1)"><Branch /></g>
        <circle cx="89" cy="100" r="19" /><circle cx="89" cy="100" r="15.5" /><circle cx="111" cy="100" r="19" /><circle cx="111" cy="100" r="15.5" />
      </svg>
    </div>
  </div>
);
