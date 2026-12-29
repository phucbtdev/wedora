import { site } from "@/lib/site";

const rings = [12, 22];

/** Hai chiếc nhẫn của Wedora. `running`: một vệt sáng chạy quanh nhẫn trong lúc chờ. */
export const LogoMark = ({ className, running }: { className: string; running?: boolean }) => (
  <svg viewBox="0 0 34 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true" className={className}>
    {rings.map((cx) => <circle key={cx} cx={cx} cy="12" r="9.5" className={running ? "motion-safe:opacity-25" : undefined} />)}
    {running && rings.map((cx, i) => <circle key={cx} cx={cx} cy="12" r="9.5" pathLength="100" strokeLinecap="round" strokeDasharray="34 66" className={`motion-reduce:hidden animate-ring-run ${i ? "[animation-direction:reverse]" : ""}`} />)}
  </svg>
);

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5 text-2xl font-semibold text-primary">
      <LogoMark className="h-6 w-8.5" />
      {site.name}
    </span>
  );
}
