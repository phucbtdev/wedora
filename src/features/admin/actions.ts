"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { refreshCouples } from "@/features/couples/refresh";
import { CATALOG_TAG } from "@/lib/supabase/catalog";
import { accountFiltersSchema, changeSchema } from "./account-filters";
import { applyChange, findAccounts } from "./accounts-repository";
import { currentAdmin } from "./current-admin";
import { filtersSchema, moderationSchema } from "./filters";
import { catalogSchema, toSettings } from "./template-settings";
import { readTemplates, writeTemplates } from "./templates-repository";
import { findWeddings, moderate, readOverview, readWedding } from "./repository";

export const getOverview = async () => ((await currentAdmin()) ? await readOverview() : null);

export const listWeddings = async (input: unknown) => ((await currentAdmin()) ? await findWeddings(filtersSchema.parse(input)) : null);

export async function getWedding(input: unknown) {
  if (!(await currentAdmin())) return null;
  return readWedding(z.uuid().parse(input));
}

/** Trả về thiệp sau khi đổi, hoặc null khi không có quyền hay thiệp không còn. */
export async function moderateWedding(input: unknown) {
  if (!(await currentAdmin())) return null;
  try {
    return await moderate(moderationSchema.parse(input));
  } finally {
    refreshCouples();
  }
}

export async function listAccounts(input: unknown) {
  const admin = await currentAdmin();
  return admin && findAccounts(accountFiltersSchema.parse(input), admin.id);
}

export async function changeAccount(input: unknown) {
  const admin = await currentAdmin();
  if (!admin) return null;
  const { id, change } = changeSchema.parse(input);
  try {
    return await applyChange(id, change, admin.id);
  } finally {
    // Xoá tài khoản là thiệp của họ mất theo.
    if (change === "delete") refreshCouples();
  }
}

export const listTemplates = async () => ((await currentAdmin()) ? await readTemplates() : null);

/** Trả về false khi không có quyền. */
export async function saveTemplates(input: unknown) {
  if (!(await currentAdmin())) return false;
  await writeTemplates(toSettings(catalogSchema.parse(input)));
  updateTag(CATALOG_TAG);
  return true;
}
