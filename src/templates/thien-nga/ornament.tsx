const swan = "M4 40C10 43 16 41 22 38C34 33 46 36 52 42C57 48 50 54 38 54C22 55 9 49 4 40ZM50 42C60 38 60 28 53 22C46 16 49 7 57 7C61 7 63 9 63 11L69 14L61 15C56 14 54 17 59 21C68 29 66 43 52 50M16 44C22 42 32 42 40 46M22 49C28 48 34 48 40 50";

/** Đôi thiên nga quay mặt vào nhau, cổ uốn thành hình trái tim. */
export const ThienNgaOrnament = () => (
  <svg width="142" height="58" viewBox="0 0 142 58" fill="none" stroke="currentColor" strokeWidth="1.600" strokeLinecap="round" strokeLinejoin="round">
    <path d={swan} />
    <path d={swan} transform="matrix(-1 0 0 1 142 0)" />
  </svg>
);
