import { z } from "zod";

const isEmailOrPhone = (v: string) => z.email().safeParse(v).success || /^\+?\d{9,12}$/.test(v.replace(/[\s.-]/g, ""));

export const contactSchema = z.object({
  name: z.string().trim().min(1, "Hãy nhập tên của bạn.").max(80, "Tên dài quá 80 ký tự. Hãy rút ngắn lại."),
  reply: z.string().trim().max(120, "Hãy nhập ngắn hơn 120 ký tự.").refine(isEmailOrPhone, "Hãy nhập email hoặc số điện thoại đúng để chúng tôi trả lời bạn."),
  message: z.string().trim().min(1, "Hãy nhập câu hỏi của bạn.").max(2000, "Câu hỏi dài quá 2.000 ký tự. Hãy rút ngắn lại."),
});

export type ContactField = keyof z.infer<typeof contactSchema>;
