/** Lông đuôi phượng có mắt công, xếp thành hoa. */
export const PhuongHoangMarker = () => (
  <svg width="36" height="36" viewBox="-50 -50 100 100">
    <circle r="46" fill="#7C1424" stroke="#D9AE5C" strokeWidth="4" />
    {[0, 60, 120, 180, 240, 300].map((turn) => <path key={turn} d="M0 0C-13 -12 -13 -27 0 -38C13 -27 13 -12 0 0Z" fill="#F0D08A" stroke="#7C1424" strokeWidth="2" transform={`rotate(${turn})`} />)}
    {[0, 60, 120, 180, 240, 300].map((turn) => <circle key={turn} cy="-24" r="4.500" fill="#A31C2E" transform={`rotate(${turn})`} />)}
    <circle r="7" fill="#A31C2E" stroke="#F7E2AE" strokeWidth="2" />
  </svg>
);
