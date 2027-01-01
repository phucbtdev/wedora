"use client";

import { Download } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";

/** iPad mới tự nhận là máy Mac, chỉ khác ở màn hình cảm ứng. */
const isApplePhone = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const never = () => () => {};

/** Đổi ngay tại chỗ, không chờ tải: iPhone chỉ cho mở bảng chia sẻ liền sau cú bấm. */
function toFile(dataUrl: string, name: string) {
  const bytes = Uint8Array.from(atob(dataUrl.slice(dataUrl.indexOf(",") + 1)), (c) => c.charCodeAt(0));
  return new File([bytes], name, { type: "image/png" });
}

/**
 * Nút lưu mã QR vào thư viện ảnh. Trên iPhone, link tải luôn rơi vào ứng dụng Tệp và trang web không được tự ghi vào Ảnh;
 * cách duy nhất là bảng chia sẻ của máy, nơi có mục Lưu hình ảnh. Máy khác thì tải về như thường, thư viện ảnh tự thấy.
 */
export function SaveQr({ qr, code }: { qr: string; code: string }) {
  const apple = useSyncExternalStore(never, isApplePhone, () => false);
  const [failed, setFailed] = useState(false);
  const name = `${code}.png`;
  const look = "mx-auto mt-1 flex w-fit";
  const label = <><Download aria-hidden="true" className="size-5" />Lưu ảnh QR</>;
  if (!apple) return <Button asChild variant="outline" className={look}><a href={qr} download={name}>{label}</a></Button>;

  const save = async () => {
    setFailed(false);
    try {
      const data = { files: [toFile(qr, name)] };
      // Trình duyệt bên trong vài ứng dụng không có bảng chia sẻ ảnh.
      if (!navigator.canShare?.(data)) return setFailed(true);
      await navigator.share(data);
    } catch (error) {
      // Khách tự đóng bảng thì không phải lỗi.
      if (!(error instanceof DOMException && error.name === "AbortError")) setFailed(true);
    }
  };
  return (
    <>
      <Button variant="outline" className={look} onClick={save}>{label}</Button>
      {failed
        ? <p role="alert" className="mt-2 text-center text-sm">Trình duyệt này chưa lưu được bằng nút. Hãy nhấn giữ mã QR rồi chọn <strong className="font-semibold">Lưu vào Ảnh</strong>.</p>
        : <p className="mt-2 text-center text-sm text-muted-foreground">Bấm nút rồi chọn <strong className="font-semibold">Lưu hình ảnh</strong> để mã QR vào ứng dụng Ảnh.</p>}
    </>
  );
}
