"use client";

import { useState } from "react";
import type { Account } from "./actions";

export type SignedInAccount = Extract<Account, { state: "signed-in" }>;

export function Avatar({ account, large = false }: { account: Pick<SignedInAccount, "name" | "email" | "photo">; large?: boolean }) {
  const [broken, setBroken] = useState(false);
  const size = large ? "size-16 text-title" : "size-9";
  if (account.photo && !broken) {
    // Google từ chối ảnh khi biết trang gọi đến, nên không gửi referrer. Ảnh nhỏ sẵn, không cần next/image.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={account.photo} alt="" width={96} height={96} referrerPolicy="no-referrer" onError={() => setBroken(true)} className={`${size} shrink-0 rounded-full bg-muted object-cover`} />;
  }
  return <span aria-hidden="true" className={`${size} grid shrink-0 place-items-center rounded-full bg-primary font-semibold text-primary-foreground`}>{[...(account.name || account.email || "?")][0]!.toLocaleUpperCase("vi")}</span>;
}
