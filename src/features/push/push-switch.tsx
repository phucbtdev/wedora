"use client";

import { useEffect, useState } from "react";
import { SwitchRow } from "@/components/ui/switch";
import { pushState, turnOff, turnOn, type PushState } from "./device";

const help: Partial<Record<PushState, string>> = {
  on: "Đang bật trên máy này. Thông báo chỉ ghi số tin mới, không ghi tên khách.",
  off: "Có câu trả lời hoặc lời chúc mới thì máy này báo, kể cả khi bạn không mở Wedora.",
  blocked: "Trình duyệt đang chặn thông báo của Wedora. Hãy mở cài đặt của trang này trong trình duyệt, cho phép Thông báo rồi tải lại trang.",
  unsupported: "Trình duyệt này không nhận được thông báo. Nếu bạn đang mở Wedora từ Zalo hoặc Messenger, hãy mở lại bằng Chrome.",
};

/** Bật tắt thông báo cho riêng máy đang dùng. */
export function PushSwitch() {
  const [state, setState] = useState<PushState | "loading">("loading");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    // Không hỏi được thì coi như đang tắt; bấm bật sẽ báo lỗi cụ thể.
    pushState().catch((): PushState => "off").then((s) => active && setState(s));
    return () => { active = false; };
  }, []);

  async function toggle(on: boolean) {
    setPending(true);
    setError("");
    try {
      if (on) setState(await turnOn());
      else {
        await turnOff();
        setState("off");
      }
    } catch (e) {
      console.error("Đổi thông báo", e);
      setError(`Chưa ${on ? "bật" : "tắt"} được thông báo. Hãy kiểm tra mạng, tải lại trang rồi thử lại.`);
    }
    setPending(false);
  }

  return (
    <section id="thong-bao" aria-label="Thông báo" className="scroll-mt-24 rounded-3xl bg-background px-5 pt-2 pb-5">
      <SwitchRow checked={(state === "on") !== pending} disabled={pending || (state !== "on" && state !== "off")} onChange={(e) => void toggle(e.target.checked)}>Báo tin mới trên máy này</SwitchRow>
      {state === "iphone" ? (
        <div className="text-sm text-muted-foreground">
          <p>Trên iPhone và iPad, cần thêm Wedora vào màn hình chính trước:</p>
          <ol className="mt-1 list-decimal space-y-1 pl-5">
            <li>Mở trang này bằng Safari.</li>
            <li>Bấm nút Chia sẻ, chọn <strong className="font-semibold text-foreground">Thêm vào MH chính</strong>.</li>
            <li>Mở Wedora từ biểu tượng vừa thêm, đăng nhập lại rồi bật thông báo ở mục Tài khoản.</li>
          </ol>
        </div>
      ) : (
        <p role="status" className="min-h-10 text-sm text-muted-foreground">{state === "loading" ? "" : help[state]}</p>
      )}
      {error && <p role="alert" className="mt-2 font-medium text-destructive">{error}</p>}
    </section>
  );
}
