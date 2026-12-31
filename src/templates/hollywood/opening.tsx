/** Bảng dập khi quay phim: thanh trên dập xuống, rồi cả bảng rơi đi. */
export const HollywoodOpening = () => (
  <div className="opening-letter absolute inset-0">
    <div className="absolute inset-x-0 top-[17vh] bottom-0 bg-[#16171D]">
      <div className="h-[7vh] bg-[repeating-linear-gradient(115deg,#F4F5F8_0_44px,#16171D_44px_88px)]" />
      <div className="mx-6 mt-[3vh] grid grid-cols-[1fr_auto_1fr] items-center gap-3 border-y-2 border-[#C9CCD6] py-[1.6vh]">
        <span className="h-0.5 bg-[#C9CCD6]" />
        <svg viewBox="-17 -17 34 34" className="size-[min(64px,8vh)]"><path d="M0 -16L4 -5H16L6.5 2L10 13.500L0 6.500L-10 13.500L-6.5 2L-16 -5H-4Z" fill="#E2AE45" /></svg>
        <span className="h-0.5 bg-[#C9CCD6]" />
      </div>
    </div>
    <div className="absolute inset-x-0 top-0 h-[17vh] bg-[#8E0E22]" />
    <div className="opening-clap absolute top-[9.5vh] -left-4 h-[7vh] w-[120%] origin-bottom-left -rotate-[9deg] bg-[repeating-linear-gradient(65deg,#F4F5F8_0_44px,#16171D_44px_88px)] shadow-xl" />
    <span className="absolute top-[15.5vh] left-2 size-5 rounded-full border-4 border-[#9C6E1E] bg-[#FFE2A0]" />
  </div>
);
