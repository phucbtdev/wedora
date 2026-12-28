"use client";

import { createContext, useContext, useMemo, useState, type ComponentProps, type ReactNode } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { saveStartChoice } from "@/features/editor/start-choice";
import { RsvpSection } from "@/features/rsvp/rsvp-section";
import { sampleWedding } from "@/lib/sample-wedding";
import { coverNames } from "@/lib/wedding";
import { templates } from "@/templates";
import { CoverScale } from "@/templates/cover-scale";
import { Invitation } from "@/templates/invitation";

type Names = { groom: string; bride: string };
const NamesContext = createContext<{ names: Names; setNames: (n: Names) => void } | null>(null);

function useNames() {
  const value = useContext(NamesContext);
  if (!value) throw new Error("useNames phải nằm trong CoupleNamesProvider");
  return value;
}

export function CoupleNamesProvider({ children }: { children: ReactNode }) {
  const [names, setNames] = useState<Names>({ groom: sampleWedding.groom.displayName, bride: sampleWedding.bride.displayName });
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

/** Nội dung mẫu, mang tên người dùng vừa nhập. */
function useSampleContent() {
  const { names } = useNames();
  return {
    ...sampleWedding,
    groom: { ...sampleWedding.groom, displayName: names.groom },
    bride: { ...sampleWedding.bride, displayName: names.bride },
  };
}

/** Bìa của một mẫu. Không truyền `width` thì lấy theo biến CSS `--cover-w` của khung chứa. */
export function LiveCover({ templateId, width }: { templateId: string; width?: number }) {
  const content = useSampleContent();
  const template = templates.find((t) => t.id === templateId);
  if (!template) return null;
  return (
    <div role="img" aria-label={`Mẫu ${template.name} với tên ${coverNames(content).join(" và ")}`}>
      <CoverScale width={width}>
        <template.Cover content={content} />
      </CoverScale>
    </div>
  );
}

/** Toàn bộ thiệp mẫu, để xem thử trước khi chọn. */
export function LiveInvitation({ templateId }: { templateId: string }) {
  const content = useSampleContent();
  const template = templates.find((t) => t.id === templateId);
  return template ? <Invitation template={template} content={content} rsvp={RsvpSection({ content, theme: template.theme })} /> : null;
}

/** Nút mở trình sửa, mang theo tên vừa nhập và mẫu được chọn (nếu có). */
export function StartButton({ templateId, children, ...props }: { templateId?: string; children: ReactNode } & Omit<ComponentProps<typeof Button>, "asChild">) {
  const { names } = useNames();
  return (
    <Button {...props} asChild>
      <Link href="/tao-thiep" onClick={() => saveStartChoice({ ...names, templateId })}>{children}</Link>
    </Button>
  );
}
