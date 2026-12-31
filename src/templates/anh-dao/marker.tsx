const petal = "M0 0C-10 -4 -13 -14 -7 -19C-5 -20.500 -3 -20 -1.500 -18.500L0 -16.500L1.500 -18.500C3 -20 5 -20.500 7 -19C13 -14 10 -4 0 0Z";

/** Bông anh đào năm cánh. */
export const AnhDaoMarker = () => (
  <svg width="36" height="36" viewBox="-22 -22 44 44">
    <circle r="21" fill="#FFFFFF" stroke="#D9A08F" strokeWidth="1.500" />
    {[0, 72, 144, 216, 288].map((turn) => <path key={turn} d={petal} fill="#F5B8C6" stroke="#D9738F" strokeWidth="0.800" transform={`rotate(${turn}) scale(0.92)`} />)}
    <circle r="4" fill="#A63D62" /><circle r="1.600" fill="#F6D48A" />
  </svg>
);
