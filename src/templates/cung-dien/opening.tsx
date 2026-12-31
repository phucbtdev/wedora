/** Một nửa rèm nhung: các nếp gấp dọc, viền tua vàng. */
const Drape = ({ className }: { className: string }) => (
  <div className={`absolute inset-y-0 w-[51%] bg-[repeating-linear-gradient(90deg,#1A3054_0_10px,#2C4D80_24px,#233F6B_36px,#1A3054_46px)] ${className}`} />
);

/** Rèm nhung xanh hoàng gia kéo sang hai bên, diềm rèm bay lên. */
export const CungDienOpening = () => (
  <>
    <Drape className="opening-drape-left left-0 origin-left border-r-2 border-[#12233F]" />
    <Drape className="opening-drape-right right-0 origin-right border-l-2 border-[#12233F]" />
    <div className="opening-rise absolute inset-x-0 top-0 h-[30vh]">
      <svg viewBox="0 0 390 230" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <path d="M0 0H390V130C350 212 300 212 260 130C225 236 165 236 130 130C90 212 40 212 0 130Z" fill="#C9A24F" />
        <path d="M0 0H390V118C350 198 300 198 260 118C225 222 165 222 130 118C90 198 40 198 0 118Z" fill="#2C4D80" />
        <path d="M0 0H390V66C345 126 305 126 260 66C225 140 165 140 130 66C85 126 45 126 0 66Z" fill="#233F6B" />
      </svg>
    </div>
    <div className="absolute top-[33vh] left-1/2 -translate-1/2">
      <svg viewBox="0 0 120 120" className="opening-seal size-[min(124px,17vh)]">
        <circle cx="60" cy="60" r="57" fill="#C9A24F" /><circle cx="60" cy="60" r="50" fill="#FBF6EA" /><circle cx="60" cy="60" r="45" fill="none" stroke="#C9A24F" strokeWidth="2" />
        <path d="M32 78L27 43L46 57L60 33L74 57L93 43L88 78Z" fill="#C9A24F" /><path d="M33 87H87" stroke="#C9A24F" strokeWidth="6" strokeLinecap="round" />
        {[[27, 40], [60, 30], [93, 40]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4.500" fill="#94702B" />)}
      </svg>
    </div>
  </>
);
