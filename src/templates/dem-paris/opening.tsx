const STRIPS = 6;
const RAYS = Array.from({ length: 13 }, (_, i) => -90 + i * 15);

const Sunburst = () => (
  <svg viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" className="size-full">
    <rect width="390" height="844" fill="#14130F" />
    <g stroke="#E6C67F" fill="none">
      {RAYS.map((t, i) => <path key={t} d={`M195 344V${i % 2 ? 150 : 96}`} strokeWidth={i % 2 ? 3 : 6} transform={`rotate(${t} 195 380)`} />)}
      <path d="M0 380H390M0 392H390M0 404H390" strokeWidth="3" />
      <path d="M14 0V844M26 0V844M376 0V844M364 0V844" strokeWidth="2" stroke="#8F6C2E" />
    </g>
    <path d="M157 380A38 38 0 0 1 233 380Z" fill="#E6C67F" />
  </svg>
);

/** Cửa thang máy art deco: sáu nan cửa trượt lên và xuống xen kẽ. */
export const DemParisOpening = () => (
  <>
    {Array.from({ length: STRIPS }, (_, i) => (
      // Mỗi nan mang một phần của cùng bức tranh, rộng thêm 1px để không hở.
      <div key={i} className={`absolute inset-y-0 overflow-hidden ${i % 2 ? "opening-sink" : "opening-rise"}`} style={{ left: `${(100 / STRIPS) * i}%`, width: `calc(${100 / STRIPS}% + 1px)` }}>
        <div className="absolute inset-y-0 w-screen" style={{ left: `calc(${(-100 / STRIPS) * i}vw)` }}><Sunburst /></div>
      </div>
    ))}
  </>
);
