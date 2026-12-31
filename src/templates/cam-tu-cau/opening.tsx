const satin = "bg-[linear-gradient(90deg,#8FB4DE,#E4F0FC_24%,#A9C8E9_48%,#EAF4FD_74%,#8DB1DB)]";
const satinAcross = "bg-[linear-gradient(#8FB4DE,#E4F0FC_24%,#A9C8E9_48%,#EAF4FD_74%,#8DB1DB)]";
const shadow = "shadow-[0_0_14px_rgb(47_86_135/0.35)]";
const loop = "M0 0C28 -48 78 -66 108 -46C128 -30 124 26 100 38C70 50 26 24 0 6Z";
const inside = "M4 0C34 -22 66 -32 92 -22C102 -10 100 14 90 20C64 26 32 14 4 4Z";
const tail = "M-4 6C10 48 34 78 62 150L36 138L18 160C6 104 -8 58 -10 12Z";

/** Hộp quà xanh phấn buộc lụa: nơ tuột ra, dải lụa rút về bốn phía, nắp hộp mở. */
export const CamTuCauOpening = () => (
  <>
    <div className="opening-lid absolute inset-0 bg-[#D3E5F7] bg-[radial-gradient(circle_at_50%_24vh,#FFFFFF,transparent_60vh)]">
      <div className="absolute inset-3 rounded-[28px] border-2 border-white" /><div className="absolute inset-5 rounded-[22px] border border-dashed border-[#7FA3D1]" />
    </div>
    <div className={`opening-untie-up absolute top-0 left-1/2 -ml-6 h-[24vh] w-12 ${satin} ${shadow}`} />
    <div className={`opening-untie-left absolute top-[24vh] left-0 -mt-6 h-12 w-1/2 ${satinAcross} ${shadow}`} />
    <div className={`opening-untie-right absolute top-[24vh] right-0 -mt-6 h-12 w-1/2 ${satinAcross} ${shadow}`} />
    <svg viewBox="-130 -90 260 260" className="opening-seal absolute top-[24vh] left-1/2 -mt-[83px] -ml-[120px] size-[240px] overflow-visible">
      <defs>
        <linearGradient id="cam-tu-cau-lua" x2="1" y2="0.35"><stop stopColor="#8FB4DE" /><stop offset="0.22" stopColor="#E4F0FC" /><stop offset="0.45" stopColor="#A9C8E9" /><stop offset="0.7" stopColor="#F2F8FE" /><stop offset="1" stopColor="#8DB1DB" /></linearGradient>
      </defs>
      <g stroke="#6C94C6" strokeWidth="1">
        {[1, -1].map((side) => (
          <g key={side} transform={`scale(${side} 1)`}><path d={tail} fill="url(#cam-tu-cau-lua)" /><path d={loop} fill="url(#cam-tu-cau-lua)" /><path d={inside} fill="#86ABD8" stroke="none" /><path d="M14 -8C44 -40 76 -54 102 -40M18 10C46 28 74 38 98 30" fill="none" stroke="#FFFFFF" strokeWidth="2" /></g>
        ))}
        <path d="M-15 -15C-6 -21 6 -21 15 -15C19 -4 19 8 14 17C5 22 -5 22 -14 17C-19 8 -19 -4 -15 -15Z" fill="url(#cam-tu-cau-lua)" />
      </g>
    </svg>
  </>
);
