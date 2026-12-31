const petal = "M0 0C-13 -3 -14 -17 -6 -20C-3 -21 -1 -20 0 -19C1 -20 3 -21 6 -20C14 -17 13 -3 0 0Z";

/** Bông cẩm tú cầu nhỏ bốn cánh. */
export const CamTuCauMarker = () => (
  <svg width="36" height="36" viewBox="-22 -22 44 44">
    <circle r="21" fill="#FFFFFF" stroke="#7FA3D1" strokeWidth="1.500" />
    {[0, 90, 180, 270].map((turn) => <path key={turn} d={petal} fill={turn % 180 ? "#A2ACE6" : "#8DB6E4"} stroke="#FFFFFF" transform={`rotate(${turn + 45}) scale(0.88)`} />)}
    <circle r="3.500" fill="#FFFFFF" /><circle r="1.800" fill="#2F5687" />
  </svg>
);
