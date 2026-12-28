"use server";

import { z } from "zod";
import { contactSchema, type ContactField } from "./schema";

export type ContactState = {
  values: Record<ContactField, string>;
  errors: Partial<Record<ContactField, string[]>>;
  message: string;
};

export async function sendContact(_: ContactState, form: FormData): Promise<ContactState> {
  const read = (key: ContactField) => {
    const value = form.get(key);
    return typeof value === "string" ? value : "";
  };
  const values = { name: read("name"), reply: read("reply"), message: read("message") };
  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) return { values, errors: z.flattenError(parsed.error).fieldErrors, message: "" };

  // Chưa có nơi nhận câu hỏi (email hoặc cơ sở dữ liệu). Không được báo thành công khi chưa gửi đi đâu.
  // Khi nối nơi nhận thật, thêm giới hạn tần suất gửi.
  return { values, errors: {}, message: "Form liên hệ chưa hoạt động nên câu hỏi chưa được gửi. Mời bạn quay lại sau." };
}
