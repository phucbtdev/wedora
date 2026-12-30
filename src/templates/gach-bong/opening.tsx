const tile = (turn: number) => <path key={turn} d="M100 100C70 70 66 40 100 14C134 40 130 70 100 100Z" fill="#A9472C" transform={`rotate(${turn} 100 100)`} />;
const bud = (turn: number) => <path key={turn} d="M100 88C90 70 90 56 100 40C110 56 110 70 100 88Z" fill="#D9A441" transform={`rotate(${turn} 100 100)`} />;

/** Bông gạch lớn nằm giữa hai cánh cửa, mỗi cánh mang một nửa. */
const Rosette = ({ className }: { className: string }) => (
  <svg viewBox="0 0 200 200" className={`absolute top-[29%] size-[min(210px,34vh)] -translate-y-1/2 ${className}`}>
    <circle cx="100" cy="100" r="99" fill="#D9A441" /><circle cx="100" cy="100" r="92" fill="#FAF0DC" /><circle cx="100" cy="100" r="86" fill="none" stroke="#1F5350" strokeWidth="3" />
    {[0, 90, 180, 270].map(tile)}{[45, 135, 225, 315].map(bud)}
    <circle cx="100" cy="100" r="17" fill="#1F5350" /><circle cx="100" cy="100" r="7" fill="#FAF0DC" />
  </svg>
);

/** Các nan lá sách, vẽ bằng dải màu lặp lại nên cao bao nhiêu cũng đủ. */
const door = "absolute inset-y-0 w-1/2 overflow-hidden bg-[#1F5350] before:absolute before:inset-4 before:rounded before:bg-[repeating-linear-gradient(#1A4745_0_16px,#1F5350_16px_26px)]";

/** Hai cánh cửa lá sách mở ra hiên nhà. */
export const GachBongOpening = () => (
  <>
    <div className={`opening-door-left left-0 origin-left ${door}`}><Rosette className="right-0 translate-x-1/2" /></div>
    <div className={`opening-door-right right-0 origin-right border-l-2 border-[#143B39] ${door}`}><Rosette className="left-0 -translate-x-1/2" /></div>
  </>
);
