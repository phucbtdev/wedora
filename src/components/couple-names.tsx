"use client";

import { createContext, useContext, useMemo, useState, useTransition, type ComponentProps, type MouseEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LinkLoader } from "@/components/logo-loader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { saveStartChoice } from "@/features/editor/start-choice";
import { refreshAccount, useAccount } from "@/features/publish/account-store";
import { sampleWedding } from "@/lib/sample-wedding";
import { coverNames } from "@/lib/wedding-view";
import { templates } from "@/templates";
import coverImages from "@/templates/cover-images.json";
import { CoverScale } from "@/templates/cover-scale";

type Names = { groom: string; bride: string };
const NamesContext = createContext<{ names: Names; setNames: (n: Names) => void; /** Đã chạm vào ô tên: dựng sẵn bìa thật bên dưới ảnh, để gõ là thấy ngay */ editing: boolean; startEditing: () => void } | null>(null);

function useNames() {
  const value = useContext(NamesContext);
  if (!value) throw new Error("useNames phải nằm trong CoupleNamesProvider");
  return value;
}

export function CoupleNamesProvider({ children }: { children: ReactNode }) {
  const [names, setNames] = useState<Names>({ groom: sampleWedding.groom.displayName, bride: sampleWedding.bride.displayName });
  const [editing, setEditing] = useState(false);
  const value = useMemo(() => ({ names, setNames, editing, startEditing: () => setEditing(true) }), [names, editing]);
  return <NamesContext value={value}>{children}</NamesContext>;
}

export function CoupleNameInputs() {
  const { names, setNames, startEditing } = useNames();
  return (
    <div className="grid max-w-[460px] grid-cols-2 gap-3" onFocus={startEditing}>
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
export function useSampleContent() {
  const { names } = useNames();
  return {
    ...sampleWedding,
    groom: { ...sampleWedding.groom, displayName: names.groom },
    bride: { ...sampleWedding.bride, displayName: names.bride },
  };
}

const images: Record<string, string> = coverImages;

/**
 * Bìa của một mẫu, rộng theo biến CSS `--cover-w` của khung chứa. Lúc đầu là ảnh chụp sẵn (`scripts/capture-covers.mjs`),
 * để trang không phải tải phông của mọi mẫu; người dùng chạm vào ô tên thì mới dựng bìa thật, mang tên họ nhập.
 */
export function LiveCover({ templateId, sizes, eager = false }: { templateId: string; /** Bề rộng thật, để trình duyệt chọn cỡ ảnh */ sizes: string; eager?: boolean }) {
  const { editing } = useNames();
  const content = useSampleContent();
  const template = templates.find((t) => t.id === templateId);
  if (!template) return null;
  const version = images[templateId];
  const asSample = content.groom.displayName === sampleWedding.groom.displayName && content.bride.displayName === sampleWedding.bride.displayName;
  const still = version && asSample;
  const src = (width: number) => `/bia-mau/${templateId}-${width}.webp?v=${version}`;
  return (
    <div role="img" aria-label={`Mẫu ${template.name} với tên ${coverNames(content).join(" và ")}`} className="relative">
      {/* Ngoài màn hình thì chưa vẽ, nên phông của mẫu đó cũng chưa tải. */}
      {(editing || !still) && <CoverScale className="[content-visibility:auto]"><template.Cover content={content} /></CoverScale>}
      {/* eslint-disable-next-line @next/next/no-img-element -- ảnh đã có sẵn hai cỡ, không cần máy chủ thu nhỏ */}
      {still && <img src={src(720)} srcSet={`${src(360)} 360w, ${src(720)} 720w`} sizes={sizes} alt="" width={390} height={700} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} className={`block aspect-[390/700] w-[calc(var(--cover-w)*1px)] max-w-none ${editing ? "absolute top-0 left-0" : ""}`} />}
    </div>
  );
}

// Quản trị và studio làm nhiều thiệp: chọn mẫu là bắt đầu thiệp mới, không đổi mẫu của thiệp đang sửa dở.
const startsFresh = (account: ReturnType<typeof useAccount>) => typeof account === "object" && account.state === "signed-in" && (account.admin || account.billing.studio !== null);

/** Nút mở trình sửa, mang theo tên vừa nhập và mẫu được chọn (nếu có). */
export function StartButton({ templateId, children, ...props }: { templateId?: string; children: ReactNode } & Omit<ComponentProps<typeof Button>, "asChild">) {
  const { names } = useNames();
  const account = useAccount();
  const router = useRouter();
  const [waiting, start] = useTransition();
  const open = (e: MouseEvent) => {
    const save = (fresh: boolean) => saveStartChoice({ ...names, templateId, fresh });
    if (account !== "loading" || e.metaKey || e.ctrlKey || e.shiftKey) return save(startsFresh(account));
    // Bấm trước khi biết là tài khoản nào: chờ câu trả lời, nếu không studio sẽ đổi nhầm mẫu thiệp của khách trước. Mạng quá chậm thì vẫn mở.
    e.preventDefault();
    if (waiting) return;
    start(async () => {
      const known = await Promise.race([refreshAccount().catch(() => "error" as const), new Promise<"error">((done) => setTimeout(done, 4000, "error"))]);
      save(startsFresh(known));
      router.push("/tao-thiep");
    });
  };
  return (
    <Button {...props} asChild>
      <Link href="/tao-thiep" aria-busy={waiting || undefined} onClick={open}>{children}<LinkLoader /></Link>
    </Button>
  );
}
