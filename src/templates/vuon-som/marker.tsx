/** Bông hoa năm cánh với hai chiếc lá, như trên vòm hoa ở bìa. */
export const VuonSomMarker = () => (
  <svg width="34" height="34" viewBox="0 0 34 34">
    <path d="M17 17C8 20 3 27 2 32C9 32 15 27 17 17Z" fill="#7FA36B" />
    <path d="M17 17C26 20 31 27 32 32C25 32 19 27 17 17Z" fill="#7FA36B" />
    {[0, 72, 144, 216, 288].map((turn) => <ellipse key={turn} cx="17" cy="8.5" rx="4.6" ry="6" fill="#E8705A" transform={`rotate(${turn} 17 15.5)`} />)}
    <circle cx="17" cy="15.5" r="3.6" fill="#F9C95C" />
  </svg>
);
