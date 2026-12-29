import { cache } from "react";
import { findInvitation } from "@/features/publish/repository";

/** Trang và phần metadata dùng chung một lần đọc. */
export const getInvitation = cache((slug: string) => findInvitation(slug));
