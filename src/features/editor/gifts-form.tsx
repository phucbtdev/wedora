"use client";

import { Plus, QrCode, Trash2 } from "lucide-react";
import { useContext } from "react";
import { Button } from "@/components/ui/button";
import { MAX_GIFTS, type Gift, type WeddingContent } from "@/lib/wedding-view";
import { TextField } from "@/components/fields";
import { addItem, newId, patchItem, setContent, UndoContext, useRemoveItem } from "./use-content";
import { useImageInput } from "./use-image-input";

const newGift = (qr: Gift["qr"] = null): Gift => ({ id: newId(), owner: "", bank: "", account: "", qr });
const Failure = ({ text }: { text: string }) => text && <p role="alert" className="text-sm font-medium wrap-anywhere text-destructive">{text}</p>;

function QrField({ gift }: { gift: Gift }) {
  const { input, busy, error, open } = useImageInput("Chọn ảnh QR cho tài khoản này", (qr) => patchItem("gifts", gift.id, { qr }));
  const offerUndo = useContext(UndoContext);
  const { qr } = gift;

  function remove() {
    patchItem("gifts", gift.id, { qr: null });
    offerUndo({ label: "Đã bỏ ảnh QR.", restore: () => patchItem("gifts", gift.id, { qr }) });
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element -- ảnh đã được nén */}
      {qr && <img src={qr.src} width={qr.width} height={qr.height} alt="Ảnh QR đã chọn" className="size-32 rounded-2xl bg-background object-contain p-2" />}
      {input}
      <div className="flex flex-col items-start gap-2">
        <Button variant="outline" disabled={busy} onClick={open}><QrCode aria-hidden="true" className="size-5" />{busy ? "Đang thêm ảnh…" : qr ? "Đổi ảnh QR" : "Thêm ảnh QR"}</Button>
        {qr && <Button variant="outline" onClick={remove}><Trash2 aria-hidden="true" className="size-5" />Bỏ ảnh QR</Button>}
      </div>
      <Failure text={error} />
    </div>
  );
}

export function GiftsForm({ content }: { content: WeddingContent }) {
  const removeItem = useRemoveItem();
  const { input, busy, error, open } = useImageInput("Chọn ảnh QR mới", (qr) =>
    // Nén ảnh mất một lúc, nên kiểm tra lại số tài khoản đúng lúc thêm.
    setContent((c) => (c.gifts.length < MAX_GIFTS ? { ...c, gifts: [...c.gifts, newGift(qr)] } : c)),
  );
  return (
    <>
      <p className="text-muted-foreground">Lưu ảnh mã QR nhận tiền trong ứng dụng ngân hàng rồi thêm vào đây. Khách bấm mới thấy. Hãy tự quét thử trước khi gửi thiệp.</p>
      <ul className="flex flex-col gap-3 empty:hidden">
        {content.gifts.map((g, i) => (
          <li key={g.id} className="flex flex-col gap-4 rounded-2xl bg-grouped p-4">
            <QrField gift={g} />
            {g.qr && <p className="text-sm text-muted-foreground">Đã có ảnh QR thì các ô dưới đây có thể để trống.</p>}
            <TextField label="Chủ tài khoản" value={g.owner} onValue={(owner) => patchItem("gifts", g.id, { owner })} />
            <TextField label="Ngân hàng" value={g.bank} onValue={(bank) => patchItem("gifts", g.id, { bank })} />
            <TextField label="Số tài khoản" inputMode="numeric" maxLength={30} value={g.account} onValue={(account) => patchItem("gifts", g.id, { account })} />
            <Button variant="outline" className="self-start" onClick={() => removeItem("gifts", g, i, "một tài khoản")}><Trash2 aria-hidden="true" className="size-5" />Xoá tài khoản này</Button>
          </li>
        ))}
      </ul>
      {input}
      {content.gifts.length < MAX_GIFTS && (
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" disabled={busy} onClick={open}><QrCode aria-hidden="true" className="size-5" />{busy ? "Đang thêm ảnh…" : content.gifts.length > 0 ? "Thêm mã QR khác" : "Thêm ảnh QR"}</Button>
          <Button variant="outline" onClick={() => addItem("gifts", newGift())}><Plus aria-hidden="true" className="size-5" />Thêm tài khoản</Button>
        </div>
      )}
      <Failure text={error} />
    </>
  );
}
