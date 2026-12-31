/** Cửa sổ hoa hồng thu nhỏ. */
export const KinhMauMarker = () => (
  <svg width="36" height="36" viewBox="0 0 36 36">
    <circle cx="18" cy="18" r="17" fill="#2459B8" stroke="#F2B441" strokeWidth="2" />
    {[0, 45, 90, 135, 180, 225, 270, 315].map((turn, i) => <path key={turn} d="M18 18C13.500 13 14 8 18 4C22 8 22.500 13 18 18Z" fill={i % 2 ? "#F2B441" : "#D9365B"} stroke="#0B0B20" transform={`rotate(${turn} 18 18)`} />)}
    <circle cx="18" cy="18" r="3.500" fill="#F8EFD8" stroke="#0B0B20" />
  </svg>
);
