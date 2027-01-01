"use server";

import { z } from "zod";
import { sepayKeySchema } from "@/features/billing/sepay";
import { markReviewed, readSepay, readSepayView, writeSepay, type SepayView } from "@/features/billing/sepay-repository";
import { currentAdmin } from "./current-admin";

export type SepayResult = { ok: false; message: string } | { ok: true; view: SepayView };
const DENIED = { ok: false, message: "Phiên quản trị đã hết. Hãy tải lại trang." } as const;

export const getSepay = async () => ((await currentAdmin()) ? await readSepayView() : null);

export async function saveSepayKey(input: unknown): Promise<SepayResult> {
  if (!(await currentAdmin())) return DENIED;
  const key = sepayKeySchema.safeParse(input);
  if (!key.success) return { ok: false, message: key.error.issues[0]!.message };
  // Khoá mới thì chưa có tin nào chứng tỏ kết nối chạy được.
  await writeSepay({ secret: key.data, last_seen_at: null });
  return { ok: true, view: await readSepayView() };
}

export async function switchSepay(input: unknown): Promise<SepayResult> {
  if (!(await currentAdmin())) return DENIED;
  const enabled = z.boolean().parse(input);
  if (enabled && !(await readSepay()).secret) return { ok: false, message: "Hãy lưu khoá bí mật của SePay trước khi bật." };
  await writeSepay({ enabled });
  return { ok: true, view: await readSepayView() };
}

export async function reviewTransfer(id: unknown): Promise<SepayResult> {
  if (!(await currentAdmin())) return DENIED;
  await markReviewed({ id: z.string().min(1).max(64).parse(id) });
  return { ok: true, view: await readSepayView() };
}
