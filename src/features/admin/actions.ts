"use server";

import { z } from "zod";
import { currentUser, isAdmin } from "@/lib/supabase/user";
import { filtersSchema } from "./filters";
import { findWeddings, readOverview, readWedding } from "./repository";

// Ai cũng gọi thẳng được server action, nên từng hàm tự kiểm tra quyền chứ không dựa vào việc trang đã ẩn.
const allowed = async () => {
  const user = await currentUser();
  return user !== null && isAdmin(user);
};

export const getOverview = async () => ((await allowed()) ? await readOverview() : null);

export const listWeddings = async (input: unknown) => ((await allowed()) ? await findWeddings(filtersSchema.parse(input)) : null);

export async function getWedding(input: unknown) {
  if (!(await allowed())) return null;
  return readWedding(z.uuid().parse(input));
}
