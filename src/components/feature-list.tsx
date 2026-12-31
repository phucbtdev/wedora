import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export const FeatureList = ({ features, className }: { features: string[]; className?: string }) => (
  <ul className={cn("flex flex-col gap-3", className)}>
    {features.map((f) => <li key={f} className="flex gap-2.5 wrap-anywhere"><Check aria-hidden="true" className="mt-0.5 size-5 shrink-0" />{f}</li>)}
  </ul>
);
