import { z } from "zod";

const text = z.string().trim().min(1).max(200).optional().catch(undefined);
const metadataSchema = z.object({ full_name: text, name: text, avatar_url: text, picture: text }).catch({});

/** Người dùng tự sửa được phần thông tin này, nên chỉ nhận ảnh từ máy chủ ảnh của Google. */
function googlePhoto(value: string | undefined) {
  if (!value || !URL.canParse(value)) return null;
  const url = new URL(value);
  return url.protocol === "https:" && url.hostname.endsWith(".googleusercontent.com") ? url.href : null;
}

export function readProfile(metadata: unknown) {
  const m = metadataSchema.parse(metadata);
  return { name: m.full_name ?? m.name ?? "", photo: googlePhoto(m.avatar_url ?? m.picture) };
}
