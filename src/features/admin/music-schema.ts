import { z } from "zod";
import { templates } from "@/templates";

export const MAX_MUSIC_BYTES = 5 * 1024 * 1024;

const details = { name: z.string().trim().min(1).max(40), note: z.string().trim().max(80), source: z.string().trim().min(1).max(300) };
const trackId = z.string().regex(/^[a-z0-9-]{1,60}$/);

export const musicChangeSchema = z.discriminatedUnion("change", [
  z.object({ change: z.literal("add"), id: z.uuid(), ...details }),
  z.object({ change: z.literal("edit"), id: trackId, ...details }),
  z.object({ change: z.literal("show"), id: trackId, visible: z.boolean() }),
  z.object({ change: z.literal("remove"), id: trackId }),
  z.object({ change: z.literal("assign"), id: trackId, templateId: z.enum(templates.map((t) => t.id)) }),
]);
export type MusicChange = z.infer<typeof musicChangeSchema>;
