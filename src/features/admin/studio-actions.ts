"use server";

import { readPacks } from "@/features/studio/repository";
import { packSchema, type Pack } from "@/features/studio/schema";
import { currentAdmin } from "./current-admin";
import { studioChangeSchema, studioFiltersSchema } from "./studio-filters";
import { applyStudioChange, findStudios, writePack, type StudioItem } from "./studios-repository";

const DENIED = { ok: false, message: "Phiên quản trị đã hết. Hãy tải lại trang." } as const;
type Failure = { ok: false; message: string };

export const listStudios = async (input: unknown) => ((await currentAdmin()) ? await findStudios(studioFiltersSchema.parse(input)) : null);

export async function changeStudio(input: unknown): Promise<Failure | { ok: true; studio: StudioItem }> {
  const admin = await currentAdmin();
  if (!admin) return DENIED;
  const parsed = studioChangeSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]!.message };
  const result = await applyStudioChange(parsed.data, admin.id);
  return typeof result === "string" ? { ok: false, message: result } : { ok: true, studio: result };
}

export async function savePack(input: unknown): Promise<Failure | { ok: true; packs: Pack[] }> {
  if (!(await currentAdmin())) return DENIED;
  const parsed = packSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]!.message };
  await writePack(parsed.data);
  return { ok: true, packs: await readPacks() };
}
