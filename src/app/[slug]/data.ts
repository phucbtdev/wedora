import { cache } from "react";
import { findGuest } from "@/features/guests/repository";
import { findInvitation } from "@/features/publish/repository";

/** Trang và phần metadata dùng chung một lần đọc. */
export const getInvitation = cache((slug: string) => findInvitation(slug));

/** Khách của link riêng, null khi là link chung. */
export const getGuest = cache((weddingId: string, code: unknown) => findGuest(weddingId, code));
