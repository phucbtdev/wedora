/** Phong bì đỏ rượu: gỡ dấu sáp, lật nắp, rồi phong bì trượt xuống để lộ thiệp. */
export const RuouVangOpening = () => (
  <div className="opening-letter absolute inset-0 perspective-[1600px]">
    <div className="absolute inset-0 bg-[#5E1A2D]" />
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
      <path d="M0 0L50 44L0 100Z" fill="#561527" /><path d="M100 0L50 44L100 100Z" fill="#561527" />
    </svg>
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="opening-flap absolute inset-x-0 top-0 h-[44%] w-full origin-top">
      <path d="M0 0H100L50 99Z" fill="#74243A" /><path d="M0 0L50 99L100 0" fill="none" stroke="#E3A79C" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
    </svg>
    <div className="absolute top-[44%] left-1/2 -translate-1/2">
      <svg viewBox="0 0 120 120" className="opening-seal size-[min(116px,17vh)]">
        <path d="M60 3C74 1 82 10 93 16C106 23 113 32 115 46C117 58 119 67 113 79C107 92 100 101 87 109C75 116 66 118 53 116C39 115 27 111 18 100C9 90 4 80 4 66C3 52 5 41 13 29C22 16 40 5 60 3Z" fill="#A63A4F" />
        <circle cx="60" cy="60" r="43" fill="#8E2F45" /><circle cx="60" cy="60" r="43" fill="none" stroke="#C97F78" strokeWidth="2" />
        <g fill="none" stroke="#FBEDE8" strokeWidth="4"><circle cx="49" cy="60" r="17" /><circle cx="71" cy="60" r="17" /></g>
      </svg>
    </div>
  </div>
);
