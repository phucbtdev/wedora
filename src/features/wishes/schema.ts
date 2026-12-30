import { z } from "zod";
import { MAX_AUTHOR, MAX_WISH } from "./limits";

export const wishSchema = z.object({
  id: z.uuid(),
  author: z.string().trim().min(1).max(MAX_AUTHOR),
  // Bỏ bớt dòng trống, để một lời chúc không đẩy các lời khác ra xa.
  message: z.string().trim().min(1).max(MAX_WISH).transform((s) => s.replace(/\s*\n\s*\n\s*/g, "\n\n")),
});
