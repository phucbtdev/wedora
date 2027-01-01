const petal = "M0 4C-16 -6 -46 -38 -44 -68C-43 -88 -22 -98 0 -104C22 -98 45 -84 44 -62C42 -36 16 -6 0 4Z";

/** Đoá mộc lan nhìn thẳng. */
export const MocLanMarker = () => (
  <svg width="36" height="36" viewBox="-112 -112 224 224">
    <g fill="#FFFFFF" stroke="#B08A42" strokeWidth="6" strokeLinejoin="round">
      {[30, 90, 150, 210, 270, 330].map((t) => <path key={t} d={petal} transform={`rotate(${t})`} />)}
      {[0, 120, 240].map((t) => <path key={t} d={petal} transform={`rotate(${t}) scale(.68)`} />)}
    </g>
    <circle r="17" fill="#D9AF57" />
  </svg>
);
