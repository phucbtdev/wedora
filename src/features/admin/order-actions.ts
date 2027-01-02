"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { banks } from "@/features/billing/banks";
import { listPublished } from "@/features/publish/repository";
import { readPacks } from "@/features/studio/repository";
import type { Pack } from "@/features/studio/schema";
import type { Plans } from "@/lib/plans";
import { readCatalog } from "@/lib/supabase/catalog";
import { PLANS_TAG, readPlans } from "@/lib/supabase/plans";
import { currentAdmin } from "./current-admin";
import { orderChangeSchema, orderFiltersSchema, paymentAccountSchema } from "./order-filters";
import { applyOrderChange, findOrders, grantFull, readAccountView, writePaymentAccount, writePlan, type OrderItem, type PaymentAccountView } from "./orders-repository";
import { planConflict, planSchema } from "./plan-schema";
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

export async function getPlansAsAdmin(): Promise<{ plans: Plans; freeTemplates: string[]; packs: Pack[] } | null> {
  if (!(await currentAdmin())) return null;
  const [plans, catalog, packs] = await Promise.all([readPlans(), readCatalog(), readPacks()]);
  return { plans, packs, freeTemplates: catalog.filter((t) => t.visible && t.free).map((t) => t.name) };
}

export async function savePlan(input: unknown): Promise<Failure | { ok: true; plans: Plans }> {
  if (!(await currentAdmin())) return DENIED;
  const parsed = planSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]!.message };
  const plans = { ...(await readPlans()), [parsed.data.id]: parsed.data };
  const conflict = planConflict(plans);
  if (conflict) return { ok: false, message: conflict };
  await writePlan(parsed.data);
  updateTag(PLANS_TAG);
  return { ok: true, plans };
}

export const getPaymentAccount = async (): Promise<PaymentAccountView | null> => ((await currentAdmin()) ? await readAccountView() : null);

export async function savePaymentAccount(input: unknown): Promise<Failure | { ok: true; view: PaymentAccountView }> {
  if (!(await currentAdmin())) return DENIED;
  const parsed = paymentAccountSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]!.message };
  if (parsed.data && !banks[parsed.data.bin]) return { ok: false, message: "Hãy chọn ngân hàng trong danh sách." };
  await writePaymentAccount(parsed.data);
  return { ok: true, view: await readAccountView() };
}
