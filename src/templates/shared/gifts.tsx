import type { Gift } from "@/lib/wedding-view";
import { CopyButton } from "./copy-button";
import { plainText, type EditText } from "./edit-text";

const owned = (what: string, owner: string) => (owner.trim() ? `${what} của ${owner}` : what);

/** Ẩn sau một lần bấm, để số tài khoản không lộ khi khách chỉ lướt thiệp hay chụp màn hình. */
export function Gifts({ items, buttonShape, edit }: { items: Gift[]; buttonShape: string; edit?: EditText }) {
  const text = edit ?? plainText;
  const hasQr = items.some((g) => g.qr);
  return (
    <details>
      <summary className={`mx-auto flex min-h-12 w-fit items-center border border-current px-6 ${buttonShape}`}>{hasQr ? "Xem mã QR mừng cưới" : "Xem thông tin chuyển khoản"}</summary>
      {hasQr && <p className="mt-6 text-base">Nhấn giữ mã QR để lưu ảnh, rồi mở ứng dụng ngân hàng và chọn quét từ ảnh.</p>}
      <ul className="mt-6 flex flex-col gap-9">
        {items.map((g) => (
          <li key={g.id} className="flex flex-col items-center gap-1 wrap-break-word">
            {g.qr && (
              // Nền trắng và viền trống giữ cho máy quét đọc được trên mọi màu của mẫu.
              <span className="mb-3 block w-full max-w-[300px] rounded-2xl bg-white p-3">
                {/* eslint-disable-next-line @next/next/no-img-element -- ảnh đã được nén; giữ một cỡ lớn để ảnh khách lưu về vẫn quét được */}
                <img src={g.qr.src} width={g.qr.width} height={g.qr.height} alt={owned("Mã QR chuyển khoản", g.owner)} loading="lazy" decoding="async" className="block h-auto w-full" />
              </span>
            )}
            {(edit || g.owner.trim()) && <p className="font-semibold">{text({ item: "gifts", id: g.id, field: "owner" }, g.owner)}</p>}
            {(edit || g.bank.trim()) && <p>{text({ item: "gifts", id: g.id, field: "bank" }, g.bank)}</p>}
            {(edit || g.account.trim()) && <p className={`mb-2 text-2xl font-semibold break-all ${edit ? "" : "select-all"}`}>{text({ item: "gifts", id: g.id, field: "account" }, g.account)}</p>}
            {g.account.trim() && <CopyButton text={g.account.replace(/\s/g, "")} label={owned("số tài khoản", g.owner)} />}
          </li>
        ))}
      </ul>
    </details>
  );
}
