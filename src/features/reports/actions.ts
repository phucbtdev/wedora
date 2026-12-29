"use server";

import { z } from "zod";
import { findInvitation } from "@/features/publish/repository";
import { clientHash } from "@/lib/client-hash";
import { MAX_REPORT_NOTE, reasonKeys } from "@/lib/report-reasons";
import { createAdminClient } from "@/lib/supabase/admin";

const reportSchema = z
  .object({ slug: z.string(), reason: z.enum(reasonKeys), note: z.string().trim().max(MAX_REPORT_NOTE) })
  .refine((r) => r.reason !== "khac" || r.note.length > 0);

/** Khách báo cáo một thiệp đang mở. Không cần tài khoản. */
export async function reportInvitation(input: unknown): Promise<{ ok: boolean; message: string }> {
  const fail = (message: string) => ({ ok: false, message });
  const parsed = reportSchema.safeParse(input);
  if (!parsed.success) return fail("Có thông tin chưa hợp lệ. Hãy kiểm tra lại rồi gửi lần nữa.");
  const { slug, reason, note } = parsed.data;
  const invitation = await findInvitation(slug);
  if (!invitation || typeof invitation === "string") return fail("Thiệp này không còn mở nên không cần báo cáo nữa.");

  const { data, error } = await createAdminClient().rpc("submit_report", { p_wedding_id: invitation.weddingId, p_client_hash: await clientHash("report"), p_reason: reason, p_note: note });
  if (error) throw new Error(`Lưu báo cáo: ${error.code}`);
  switch (z.enum(["ok", "rate_limited", "not_found"]).parse(data)) {
    case "ok":
      return { ok: true, message: "" };
    case "rate_limited":
      return fail("Có quá nhiều báo cáo gửi từ mạng này. Hãy thử lại vào ngày mai.");
    case "not_found":
      return fail("Thiệp này không còn mở nên không cần báo cáo nữa.");
  }
}
