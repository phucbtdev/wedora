const JEWELS = ["#B3193F", "#F2B441", "#2459B8", "#0F8466", "#7A35A0", "#F2B441"];
const turns = (count: number) => Array.from({ length: count }, (_, i) => (360 / count) * i);

/** Bức tường tối có cửa sổ hoa hồng: phóng to dần cho đến khi khách đi xuyên qua tâm hoa. */
export const KinhMauOpening = () => (
  <div className="opening-through absolute inset-0 origin-[50%_24vh] bg-[#14143A]">
    <div className="absolute top-[24vh] left-1/2 -translate-1/2">
      <div className="absolute inset-[-28%] bg-[radial-gradient(circle,#5B7BE0_0%,transparent_68%)] opacity-60" />
      <svg viewBox="-100 -100 200 200" className="relative size-[min(270px,40vh)]" stroke="#0B0B20" strokeWidth="2">
        <circle r="98" fill="#0B0B20" />
        {turns(24).map((t, i) => <path key={t} d="M-11.500 -83L-12.700 -96A97 97 0 0 1 12.700 -96L11.500 -83A84 84 0 0 0 -11.500 -83Z" fill={JEWELS[i % 6]} transform={`rotate(${t})`} />)}
        {turns(12).map((t, i) => <path key={t} d="M0 0L-21.500 -80A83 83 0 0 1 21.500 -80Z" fill={i % 2 ? "#17306F" : "#2459B8"} transform={`rotate(${t})`} />)}
        {turns(12).map((t, i) => <path key={t} d="M0 0C-17 -28 -14 -56 0 -74C14 -56 17 -28 0 0Z" fill={i % 2 ? "#7A35A0" : "#D9365B"} transform={`rotate(${t})`} />)}
        {turns(12).map((t) => <circle key={t} cy="-70" r="7" fill="#F2B441" transform={`rotate(${t + 15})`} />)}
        {turns(8).map((t, i) => <path key={t} d="M0 0L-11.500 -27.700A30 30 0 0 1 11.500 -27.700Z" fill={i % 2 ? "#E99A2C" : "#FFD983"} transform={`rotate(${t})`} />)}
        <circle r="10" fill="#FFF6DC" />
      </svg>
    </div>
  </div>
);
