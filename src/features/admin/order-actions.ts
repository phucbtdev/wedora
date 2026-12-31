"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { banks } from "@/features/billing/banks";
import { listPublished } from "@/features/publish/repository";
import { PLANS_TAG } from "@/lib/supabase/plans";
import { currentAdmin } from "./current-admin";
import { billingSettingsSchema, orderChangeSchema, orderFiltersSchema } from "./order-filters";
import { applyOrderChange, findOrders, grantFull, readBillingSettings, writeBillingSettings, type BillingSettingsView, type OrderItem } from "./orders-repository";
import { readWedding, type WeddingDetail } from "./repository";

const DENIED = { ok: false, message: "Phiên quản trị đã hết. Hãy tải lại trang." } as const;
type Failure = { ok: false; message: string };

export const listOrders = async (input: unknown) => ((await currentAdmin()) ? await findOrders(orderFiltersSchema.parse(input)) : null);

export async function changeOrderAsAdmin(input: unknown): Promise<Failure | { ok: true; order: OrderItem }> {
  const admin = await currentAdmin();
  if (!admin) return DENIED;
  const result = await applyOrderChange(orderChangeSchema.parse(input), admin.id);
  return typeof result === "string" ? { ok: false, message: result } : { ok: true, order: result };
}

/** Thiệp của chính quản trị, để chọn thiệp bàn giao cho khách mua gói Làm hộ. */
export async function listOwnWeddings() {
  const admin = await currentAdmin();
  return admin && (await listPublished(admin.id)).map(({ weddingId, couple, slug }) => ({ weddingId, couple, slug }));
}

export async function grantPlan(weddingId: unknown): Promise<Failure | { ok: true; wedding: WeddingDetail }> {
  const admin = await currentAdmin();
  if (!admin) return DENIED;
  const id = z.uuid().parse(weddingId);
  const message = await grantFull(id, admin.id);
  const wedding = message ? null : await readWedding(id);
  return wedding ? { ok: true, wedding } : { ok: false, message: message || "Không tìm thấy thiệp này. Hãy tải lại trang." };
}

export const getBillingSettings = async () => ((await currentAdmin()) ? await readBillingSettings() : null);

export async function saveBillingSettings(input: unknown): Promise<Failure | { ok: true; settings: BillingSettingsView }> {
  if (!(await currentAdmin())) return DENIED;
  const parsed = billingSettingsSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]!.message };
  if (parsed.data.account && !banks[parsed.data.account.bin]) return { ok: false, message: "Hãy chọn ngân hàng trong danh sách." };
  await writeBillingSettings(parsed.data);
  updateTag(PLANS_TAG);
  return { ok: true, settings: await readBillingSettings() };
}
