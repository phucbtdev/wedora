import { site } from "@/lib/site";

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5 text-2xl font-semibold text-primary">
      <svg width="34" height="24" viewBox="0 0 34 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" />
        <circle cx="22" cy="12" r="9.5" />
      </svg>
      {site.name}
    </span>
  );
}
