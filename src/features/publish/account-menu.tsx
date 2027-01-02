"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { CountBadge } from "@/components/count-badge";
import { LinkLoader } from "@/components/logo-loader";
import { setAccount, useAccount } from "./account-store";
import { signOut } from "./actions";
import { Avatar, type SignedInAccount } from "./avatar";
import { guestsHref, managesMany, totalNews, usageOf } from "./weddings";
import { useCopyLink } from "./share-link";

/** Ảnh đại diện và menu tài khoản. `children` hiện khi chưa đăng nhập. */
export function AccountMenu({ children }: { children?: ReactNode }) {
  const account = useAccount();
  // Giữ chỗ nhưng chưa hiện, để người đã đăng nhập không thấy nút "Đăng nhập" loé lên.
  if (account === "loading") return <div className="invisible">{children}</div>;
  if (account === "error" || account.state !== "signed-in") return children;
  return <Menu account={account} />;
}

const item = "flex min-h-11 w-full items-center px-4 text-left font-medium hover:bg-foreground/5";

function Menu({ account }: { account: SignedInAccount }) {
  const id = useId();
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const many = managesMany(account);
  const news = totalNews(account);
  const published = many ? null : account.weddings[0];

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
      <button ref={trigger} type="button" aria-label={news > 0 ? `Tài khoản, ${news} tin mới từ khách` : "Tài khoản"} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="relative grid size-11 place-items-center rounded-full">
        <Avatar key={account.photo} account={account} />
        <CountBadge count={news} className="absolute -top-0.5 -right-1 border-2 border-background" />
      </button>
      {open && (
        <div id={id} className="absolute top-full right-0 z-30 mt-2 w-72 max-w-[calc(100vw-32px)] rounded-3xl glass py-2">
          <div className="border-b border-border px-4 pt-1 pb-3 wrap-break-word">
            {account.name && <p className="font-semibold">{account.name}</p>}
            <p className="text-sm text-muted-foreground">{account.email}</p>
          </div>
          <ul className="pt-2" onClick={(e) => { if ((e.target as Element).closest("a")) setOpen(false); }}>
            {(many || usageOf(account)) && <li><Link href="/quan-ly-thiep" className={item}>Quản lý thiệp ({account.weddings.length})</Link></li>}
            {!many && <li><Link href="/tao-thiep" className={item}>Sửa thiệp<LinkLoader /></Link></li>}
            {published?.visible && <li><Link href={`/${published.slug}`} className={item}>Xem thiệp<LinkLoader /></Link></li>}
            {published?.visible && <CopyLinkItem slug={published.slug} />}
            {account.weddings.length > 0 && <li><Link href={guestsHref(account)} aria-label={news > 0 ? `Khách mời, ${news} mới` : undefined} className={`${item} justify-between`}>Khách mời<CountBadge count={news} /></Link></li>}
            {account.admin && <li><Link href="/quan-tri" className={item}>Quản trị Wedora</Link></li>}
            <li className="mt-2 border-t border-border pt-2"><button type="button" onClick={leave} className={item}>Đăng xuất</button></li>
          </ul>
          {error && <p role="alert" className="px-4 pt-1 pb-2 font-medium">{error}</p>}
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
