"use server";

import { z } from "zod";
import { currentUser, isAdmin } from "@/lib/supabase/user";
import { accountFiltersSchema, changeSchema } from "./account-filters";
import { applyChange, findAccounts } from "./accounts-repository";
import { filtersSchema } from "./filters";
import { findWeddings, readOverview, readWedding } from "./repository";

// Ai cũng gọi thẳng được server action, nên từng hàm tự kiểm tra quyền chứ không dựa vào việc trang đã ẩn.
const currentAdmin = async () => {
  const user = await currentUser();
  return user && isAdmin(user) ? user : null;
};

export const getOverview = async () => ((await currentAdmin()) ? await readOverview() : null);

export const listWeddings = async (input: unknown) => ((await currentAdmin()) ? await findWeddings(filtersSchema.parse(input)) : null);

export async function getWedding(input: unknown) {
  if (!(await currentAdmin())) return null;
  return readWedding(z.uuid().parse(input));
}

export async function listAccounts(input: unknown) {
  const admin = await currentAdmin();
  return admin && findAccounts(accountFiltersSchema.parse(input), admin.id);
}

export async function changeAccount(input: unknown) {
  const admin = await currentAdmin();
  if (!admin) return null;
  const { id, change } = changeSchema.parse(input);
  return applyChange(id, change, admin.id);
}
