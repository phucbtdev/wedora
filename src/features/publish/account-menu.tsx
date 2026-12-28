"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { setAccount, useAccount } from "./account-store";
import { signOut, type Account } from "./actions";
import { useCopyLink } from "./share-link";

type SignedIn = Extract<Account, { state: "signed-in" }>;

/** Ảnh đại diện và menu tài khoản. `children` hiện khi chưa đăng nhập. */
export function AccountMenu({ children }: { children?: ReactNode }) {
  const account = useAccount();
  // Giữ chỗ nhưng chưa hiện, để người đã đăng nhập không thấy nút "Đăng nhập" loé lên.
  if (account === "loading") return <div className="invisible">{children}</div>;
  if (account === "error" || account.state !== "signed-in") return children;
  return <Menu account={account} />;
}

const item = "flex min-h-11 w-full items-center px-4 text-left font-medium hover:bg-muted";

function Menu({ account }: { account: SignedIn }) {
  const id = useId();
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const { published } = account;

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("focusin", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("focusin", close);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  async function leave() {
    setError("");
    try {
      await signOut();
    } catch {
      return setError("Chưa đăng xuất được. Hãy kiểm tra mạng rồi thử lại.");
    }
    // Rời trang trước khi đổi trạng thái, vì trang hiện tại có thể đang hiện dữ liệu riêng của tài khoản này.
    router.push("/");
    setAccount({ state: "signed-out" });
  }

  return (
    <div ref={root} className="relative">
      <button ref={trigger} type="button" aria-label="Tài khoản" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="grid size-11 place-items-center rounded-full">
        <Avatar key={account.photo} account={account} />
      </button>
      {open && (
        <div id={id} className="absolute top-full right-0 z-30 mt-2 w-72 max-w-[calc(100vw-32px)] rounded-xl border border-border bg-background py-2 shadow-lg">
          <div className="border-b border-border px-4 pt-1 pb-3 wrap-break-word">
            {account.name && <p className="font-semibold">{account.name}</p>}
            <p className="text-sm text-muted-foreground">{account.email}</p>
          </div>
          <ul className="pt-2" onClick={(e) => { if ((e.target as Element).closest("a")) setOpen(false); }}>
            <li><Link href="/tao-thiep" className={item}>Sửa thiệp</Link></li>
            {published?.visible && <li><Link href={`/${published.slug}`} className={item}>Xem thiệp</Link></li>}
            {published?.visible && <CopyLinkItem slug={published.slug} />}
            {published && <li><Link href="/khach-moi" className={item}>Khách trả lời</Link></li>}
            {account.admin && <li><Link href="/quan-tri" className={item}>Quản trị Wedora</Link></li>}
            <li className="mt-2 border-t border-border pt-2"><button type="button" onClick={leave} className={item}>Đăng xuất</button></li>
          </ul>
          {error && <p role="alert" className="px-4 pt-1 pb-2 text-destructive">{error}</p>}
        </div>
      )}
    </div>
  );
}

function CopyLinkItem({ slug }: { slug: string }) {
  const { state, copy } = useCopyLink(slug);
  return (
    <li>
      <button type="button" onClick={copy} className={item}><span aria-live="polite">{state === "copied" ? "Đã sao chép link" : "Sao chép link thiệp"}</span></button>
      {state === "failed" && <p role="alert" className="px-4 pb-2 text-sm">Trình duyệt chặn sao chép. Hãy nhấn giữ link này: <span className="font-semibold break-all select-all">{window.location.origin}/{slug}</span></p>}
    </li>
  );
}

function Avatar({ account }: { account: SignedIn }) {
  const [broken, setBroken] = useState(false);
  if (account.photo && !broken) {
    // Google từ chối ảnh khi biết trang gọi đến, nên không gửi referrer. Ảnh nhỏ sẵn, không cần next/image.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={account.photo} alt="" width={36} height={36} referrerPolicy="no-referrer" onError={() => setBroken(true)} className="size-9 rounded-full bg-muted object-cover" />;
  }
  return <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-primary font-semibold text-primary-foreground">{[...(account.name || account.email || "?")][0]!.toLocaleUpperCase("vi")}</span>;
}
