/** Một viên gạch bông xoay chéo, như bậc thềm ở bìa. */
export const GachBongMarker = () => (
  <svg width="34" height="34" viewBox="0 0 34 34">
    <path d="M17 1L33 17L17 33L1 17Z" fill="#FAF0DC" stroke="#1F5350" strokeWidth="2" />
    {[0, 90, 180, 270].map((turn) => <path key={turn} d="M17 17C13 13 13 8.5 17 5C21 8.5 21 13 17 17Z" fill="#A9472C" transform={`rotate(${turn} 17 17)`} />)}
    <circle cx="17" cy="17" r="3" fill="#D9A441" />
  </svg>
);
