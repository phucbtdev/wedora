const size = "size-[min(210px,34vh)]";

/** Mặt trống vàng có chữ song hỷ, nằm giữa hai cánh cửa nên mỗi cánh mang một nửa. */
const Medallion = ({ className }: { className: string }) => (
  <svg viewBox="0 0 200 200" className={`absolute top-[29%] -translate-y-1/2 ${size} ${className}`}>
    <circle cx="100" cy="100" r="98" fill="#E9B44C" />
    <circle cx="100" cy="100" r="88" fill="none" stroke="#A5161D" strokeWidth="2" />
    <path transform="translate(38.4 41) scale(1.34)" fill="none" stroke="#A5161D" strokeWidth="5" d="M22 2V24M3 10H41M8 23H36M11 31H33V42H11ZM14 46L17 53M30 46L27 53M9 65H35V86H9ZM70 2V24M51 10H89M56 23H84M59 31H81V42H59ZM62 46L65 53M78 46L75 53M57 65H83V86H57ZM0 57H92" />
  </svg>
);

const door = "absolute inset-y-0 w-1/2 overflow-hidden bg-[#A5161D] before:absolute before:inset-3 before:border-4 before:border-double before:border-[#E9B44C]";

/** Hai cánh cửa đỏ mở vào trong. */
export const SongHyOpening = () => (
  <>
    <div className={`opening-door-left left-0 origin-left before:border-r-0 before:right-0 ${door}`}><Medallion className="right-0 translate-x-1/2" /></div>
    <div className={`opening-door-right right-0 origin-right border-l border-[#7E0D14] before:border-l-0 before:left-0 ${door}`}><Medallion className="left-0 -translate-x-1/2" /></div>
  </>
);
