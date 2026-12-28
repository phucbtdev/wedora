import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Khai báo cỡ chữ riêng, nếu không tailwind-merge hiểu nhầm text-title là màu chữ.
const twMerge = extendTailwindMerge({ extend: { theme: { text: ["title", "display"] } } });

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
