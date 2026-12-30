const crest = "M0 20Q50 0 100 20T200 20T300 20T400 20V60H0Z";

/** Một lớp sóng chạy suốt bề ngang; phần dưới là nền đặc. */
const Wave = ({ top, color, flip }: { top: string; color: string; flip?: boolean }) => (
  <div className="absolute inset-x-0 bottom-0" style={{ top }}>
    <svg viewBox="0 0 400 60" preserveAspectRatio="none" className={`absolute inset-x-0 top-0 h-[60px] w-full ${flip ? "-scale-x-100" : ""}`}><path d={crest} fill={color} /></svg>
    <div className="absolute inset-x-0 top-[58px] bottom-0" style={{ background: color }} />
  </div>
);

/** Trời chiều kéo lên, mặt biển rút xuống. */
export const SongBienOpening = () => (
  <>
    <div className="opening-rise absolute inset-x-0 top-0 h-[60%] overflow-hidden bg-linear-to-b from-[#FFB99A] to-[#FFF0D2]">
      <svg viewBox="0 0 200 200" className="absolute bottom-[14%] left-1/2 size-[min(220px,34vh)] -translate-x-1/2"><circle cx="100" cy="100" r="96" fill="#FF9E80" /><path d="M36 74H110M88 96H170M24 118H92" stroke="#FFF0D2" strokeWidth="5" strokeLinecap="round" opacity="0.55" /></svg>
      <svg viewBox="0 0 200 60" className="absolute top-[14%] left-[12%] w-[150px]" fill="none" stroke="#0E4A5A" strokeWidth="4" strokeLinecap="round"><path d="M14 40Q28 24 42 44Q56 24 70 40M96 18Q106 8 116 22Q126 8 136 18" /></svg>
    </div>
    <div className="opening-sink absolute inset-x-0 top-[34%] bottom-0">
      <Wave top="0%" color="#5DB0B5" /><Wave top="6%" color="#2C7F8A" flip /><Wave top="12%" color="#155E6E" /><Wave top="19%" color="#0E4A5A" flip />
    </div>
  </>
);
