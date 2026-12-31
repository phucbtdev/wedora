import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CatalogItem } from "@/templates/catalog";

type Props = { choices: CatalogItem[]; current: string; disabled: boolean; onFlip: (id: string) => void; onChoose: () => void };

/** Lật qua từng mẫu ngay trên bản xem trước, để so sánh cả tấm thiệp với nội dung của mình. */
export function TemplateFlip({ choices, current, disabled, onFlip, onChoose }: Props) {
  const at = choices.findIndex((t) => t.id === current);
  if (choices.length < 2 || at < 0) return null;
  const flip = (step: -1 | 1) => onFlip(choices[(at + step + choices.length) % choices.length]!.id);
  return (
    <div role="group" aria-label="Lật mẫu" className="mx-auto flex max-w-[480px] items-center justify-between gap-2 px-4 pt-1 lg:w-[390px] lg:px-0">
      <Button variant="outline" size="icon" aria-label="Mẫu trước" disabled={disabled} onClick={() => flip(-1)}><ChevronLeft aria-hidden="true" className="size-5" /></Button>
      <button type="button" disabled={disabled} onClick={onChoose} className="min-h-11 min-w-0 rounded-full px-4 leading-tight">
        <span aria-live="polite" className="font-semibold">{choices[at]!.name}</span>
        <span className="block text-sm text-muted-foreground"><span className="sr-only">Mẫu </span>{at + 1}/{choices.length}<span className="sr-only">, xem tất cả mẫu</span></span>
      </button>
      <Button variant="outline" size="icon" aria-label="Mẫu sau" disabled={disabled} onClick={() => flip(1)}><ChevronRight aria-hidden="true" className="size-5" /></Button>
    </div>
  );
}
