"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { sampleWedding } from "@/lib/sample-wedding";
import { templates } from "@/templates";
import { CoverScale } from "@/templates/cover-scale";

type Names = { groom: string; bride: string };
const NamesContext = createContext<{ names: Names; setNames: (n: Names) => void } | null>(null);

function useNames() {
  const value = useContext(NamesContext);
  if (!value) throw new Error("useNames phải nằm trong CoupleNamesProvider");
  return value;
}

export function CoupleNamesProvider({ children }: { children: ReactNode }) {
  const [names, setNames] = useState<Names>({ groom: sampleWedding.groomName, bride: sampleWedding.brideName });
  const value = useMemo(() => ({ names, setNames }), [names]);
  return <NamesContext value={value}>{children}</NamesContext>;
}

export function CoupleNameInputs() {
  const { names, setNames } = useNames();
  return (
    <div className="grid max-w-[460px] grid-cols-2 gap-3">
      <div className="flex min-w-0 flex-col gap-1.5">
        <Label htmlFor="groom">Chú rể</Label>
        <Input id="groom" maxLength={30} autoComplete="off" value={names.groom} onChange={(e) => setNames({ ...names, groom: e.target.value })} />
      </div>
      <div className="flex min-w-0 flex-col gap-1.5">
        <Label htmlFor="bride">Cô dâu</Label>
        <Input id="bride" maxLength={30} autoComplete="off" value={names.bride} onChange={(e) => setNames({ ...names, bride: e.target.value })} />
      </div>
    </div>
  );
}

/** Bìa của một mẫu, mang tên người dùng vừa nhập. */
export function LiveCover({ templateId, width }: { templateId: string; width: number }) {
  const { names } = useNames();
  const template = templates.find((t) => t.id === templateId);
  if (!template) return null;
  const groomName = names.groom.trim() || "Chú rể";
  const brideName = names.bride.trim() || "Cô dâu";
  return (
    <div role="img" aria-label={`Mẫu ${template.name} với tên ${groomName} và ${brideName}`}>
      <CoverScale width={width}>
        <template.Cover content={{ ...sampleWedding, groomName, brideName }} />
      </CoverScale>
    </div>
  );
}
