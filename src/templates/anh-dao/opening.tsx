const petal = "M0 0C-10 -4 -13 -14 -7 -19C-5 -20.500 -3 -20 -1.500 -18.500L0 -16.500L1.500 -18.500C3 -20 5 -20.500 7 -19C13 -14 10 -4 0 0Z";
// Mười nan quạt, mỗi nan 18 độ; hai nan kề nhau chồng mép một chút để không hở.
const blades = Array.from({ length: 10 }, (_, i) => ({ at: -81 + i * 18, to: i < 5 ? -112 : 112 }));
const flowers = [[-58, -22, 1.7, 20], [56, -28, 1.9, 50], [-30, 48, 1.5, 10], [38, 44, 1.3, 35], [-88, 18, 0.95, 60], [90, 14, 1, 5], [0, -4, 2.6, 0]] as const;

/** Quạt giấy hồng xoè kín màn hình; bấm mở thì các nan khép về hai bên. */
export const AnhDaoOpening = () => (
  <>
    <div className="opening-text absolute inset-0 bg-[#FBDDE3]" />
    {blades.map(({ at, to }, i) => (
      <div
        key={at}
        className={`opening-fan absolute bottom-[-22vh] left-1/2 -ml-[30vh] h-[160vh] w-[60vh] origin-bottom rotate-(--at) [clip-path:polygon(50%_100%,4%_0,96%_0)] ${i % 2 ? "bg-[linear-gradient(90deg,#F6C3CF,#FDEBEE_49.700%,#D9A08F_49.800%,#D9A08F_50.200%,#F9D5DD_50.300%,#FCE6EA)]" : "bg-[linear-gradient(90deg,#FCE6EA,#FFF6F7_49.700%,#D9A08F_49.800%,#D9A08F_50.200%,#FBE0E6_50.300%,#F6C3CF)]"}`}
        style={{ "--at": `${at}deg`, "--to": `${to}deg` } as object}
      />
    ))}
    <svg viewBox="-120 -80 240 160" className="opening-seal absolute top-[24vh] left-1/2 -mt-[90px] -ml-[135px] h-[180px] w-[270px]">
      <path d="M-116 34C-70 6 -30 30 0 10S70 -6 116 -44" fill="none" stroke="#6B4148" strokeWidth="5" strokeLinecap="round" />
      {flowers.map(([x, y, size, turn]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}>
          {[0, 72, 144, 216, 288].map((t) => <path key={t} d={petal} transform={`rotate(${t})`} fill={size > 1.6 ? "#FFE1E8" : "#F09FB5"} stroke="#D9738F" strokeWidth="0.600" />)}
          <circle r="4" fill="#C25B7E" /><circle r="1.800" fill="#F6D48A" />
        </g>
      ))}
    </svg>
  </>
);
