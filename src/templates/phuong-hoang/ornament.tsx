import { PhuongHoangMarker } from "./marker";

const plume = <path d="M2 24C28 28 46 6 74 10C92 12 104 20 116 16M30 23C46 26 58 34 78 30M48 15C54 6 64 2 78 2" />;

/** Hai lông đuôi phượng cuộn ra hai bên. */
export const PhuongHoangOrnament = () => (
  <span className="flex items-center gap-1">
    {[1, -1].map((side) => (
      <svg key={side} width="104" height="34" viewBox="0 0 118 36" fill="none" stroke="#C6973F" strokeWidth="2.200" strokeLinecap="round" className={side > 0 ? "order-1 -scale-x-100" : "order-3"}>
        {plume}
        <circle cx="116" cy="16" r="3" fill="#C6973F" transform="translate(-3 0)" /><circle cx="78" cy="30" r="2.500" fill="#C6973F" /><circle cx="78" cy="3" r="2.500" fill="#C6973F" />
      </svg>
    ))}
    <span className="order-2 [&>svg]:size-13"><PhuongHoangMarker /></span>
  </span>
);
