/** Mái hiên sọc che kín cửa hàng, cuộn lên để lộ thiệp. */
export const MiamiOpening = () => (
  <div className="opening-roll absolute inset-x-0 top-0 h-[106%] origin-top">
    <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,#FFB3C6_0_12.5%,#FFF6F0_12.5%_25%)] [mask:radial-gradient(ellipse_6.25vw_40px_at_50%_calc(100%-40px),#000_98%,#0000)_0_0/12.5vw_100%_repeat-x,linear-gradient(#000,#000)_0_0/100%_calc(100%-40px)_no-repeat]" />
    <div className="absolute top-[24vh] left-1/2 size-[min(250px,38vh)] -translate-1/2 rounded-full border-[6px] border-[#E8457E] bg-[#FFE29A] outline-[8px] outline-white">
      <svg viewBox="-125 -125 250 250" className="size-full">
        {[1, -1].map((side) => (
          <g key={side} transform={`scale(${side} 1)`} fill="none" strokeLinecap="round">
            <path d="M-54 62L-56 104M-40 62L-36 104" stroke="#E8457E" strokeWidth="4" />
            <path d="M-112 40C-86 22 -50 20 -28 38C-14 54 -28 70 -54 72C-80 74 -98 62 -112 40Z" fill="#FF8FA3" />
            <path d="M-34 48C6 46 4 6 -18 -10C-42 -28 -40 -62 -14 -64" stroke="#FF8FA3" strokeWidth="15" />
            <path d="M-14 -72C2 -72 4 -56 -4 -46C-6 -54 -10 -58 -16 -58Z" fill="#4A1532" />
          </g>
        ))}
        <path d="M0 -78C-17 -90 -15 -103 -7.5 -103.500C-3 -103.5 -.8 -101 0 -98.500C.8 -101 3 -103.5 7.5 -103.500C15 -103 17 -90 0 -78Z" fill="#E8457E" />
      </svg>
    </div>
    <div className="absolute inset-x-5 top-[45vh] h-[42vh] rounded-[40px] bg-white/90" />
  </div>
);
