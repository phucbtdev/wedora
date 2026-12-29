const leaf = "M0 0C14 -13 12 -33 0 -50C-12 -33 -14 -13 0 0Z";
const greens = ["#7FA36B", "#4F7D57", "#8FAE7C"];

const Flower = ({ x, y, size, color }: { x: number; y: number; size: number; color: string }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`}>
    {[0, 72, 144, 216, 288].map((turn) => <ellipse key={turn} cy="-14" rx="10" ry="13" fill={color} transform={`rotate(${turn})`} />)}
    <circle r="7" fill="#F9D772" />
  </g>
);

/** Một cành dài mọc từ góc, lá xếp hai bên. */
const Branch = ({ turn, length, shade }: { turn: number; length: number; shade: number }) => (
  <g transform={`rotate(${turn})`}>
    <path d={`M0 0V${-length * 30}`} stroke="#7FA36B" strokeWidth="3" />
    {Array.from({ length }, (_, i) => (
      <g key={i} transform={`translate(0 ${-i * 30 - 14}) scale(${1.05 - i * 0.05})`}>
        <path d={leaf} transform="rotate(-52)" fill={greens[(i + shade) % 3]} /><path d={leaf} transform="rotate(52)" fill={greens[(i + shade + 1) % 3]} />
      </g>
    ))}
    <path d={leaf} transform={`translate(0 ${-length * 30 + 4})`} fill={greens[shade]} />
  </g>
);

/** Khóm hoa lá ở một góc, vẽ cho góc dưới bên trái; các góc khác lật lại. */
const Corner = ({ className }: { className: string }) => (
  <svg viewBox="0 0 200 270" className={`absolute overflow-visible h-[min(270px,34vh)] ${className}`}>
    <g transform="translate(6 264)">
      <Branch turn={6} length={7} shade={0} /><Branch turn={34} length={6} shade={1} /><Branch turn={64} length={4} shade={2} />
      <Flower x={34} y={-34} size={1.5} color="#E8705A" /><Flower x={92} y={-26} size={1} color="#F2A08C" /><Flower x={26} y={-98} size={0.9} color="#F2A08C" />
    </g>
  </svg>
);

/** Mép lá cùng màu với nền nên chỉ thấy khi hai bên tách ra. */
const LeafyEdge = ({ className }: { className: string }) => (
  <svg className={`absolute inset-y-0 h-full w-10 ${className}`}>
    <defs><pattern id="mep-la" width="40" height="30" patternUnits="userSpaceOnUse" fill="#2F5237">{[30, 60].map((y) => <path key={y} d={leaf} transform={`translate(-3 ${y}) rotate(54)`} />)}</pattern></defs>
    <rect width="40" height="100%" fill="url(#mep-la)" />
  </svg>
);

const side = "absolute inset-y-0 w-1/2 bg-[#2F5237]";

/** Hai bên lá rẽ ra để lộ vòm hoa. */
export const VuonSomOpening = () => (
  <>
    <div className={`opening-part-left left-0 origin-bottom-left ${side}`}><LeafyEdge className="left-full" /><Corner className="bottom-0 left-0" /><Corner className="top-0 left-0 -scale-y-100" /></div>
    <div className={`opening-part-right right-0 origin-bottom-right ${side}`}><LeafyEdge className="right-full -scale-x-100" /><Corner className="right-0 bottom-0 -scale-x-100" /><Corner className="top-0 right-0 -scale-100" /></div>
  </>
);
