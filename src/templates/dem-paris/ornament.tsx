/** Nửa mặt trời toả tia giữa hai nét kẻ ba. */
export const DemParisOrnament = () => (
  <svg width="170" height="40" viewBox="0 0 170 40" fill="none" stroke="currentColor" strokeWidth="2.4">
    <path d="M0 38H170M8 32H50M120 32H162M18 26H46M124 26H152" />
    {[-75, -50, -25, 0, 25, 50, 75].map((turn, i) => <path key={turn} d={i % 2 ? "M85 24V4" : "M85 24V10"} transform={`rotate(${turn} 85 38)`} />)}
    <path d="M75 38A10 10 0 0 1 95 38Z" fill="currentColor" />
  </svg>
);
