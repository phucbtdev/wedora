import "server-only";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { supabaseConfig } from "./supabase/config";

/** Phân biệt nơi gửi để giới hạn tần suất, mà không lưu địa chỉ IP của khách. Mỗi việc một mã, nên không nối được với nhau. */
export async function clientHash(purpose: "rsvp" | "report" | "wish") {
  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
  return createHmac("sha256", supabaseConfig().secretKey).update(`${purpose}:${ip}`).digest("hex").slice(0, 32);
}
