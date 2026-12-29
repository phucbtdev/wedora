import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import sharp from "sharp";
import { findTemplate } from "@/templates";
import { ShareImage, shareSize } from "@/templates/share-image";
import { getInvitation } from "../data";

/** Không tải được ảnh bìa thì vẫn trả ảnh có tên và ngày, để link gửi đi không bị trống. */
async function loadPhoto(src: string): Promise<string | null> {
  try {
    const response = await fetch(src, { signal: AbortSignal.timeout(4000) });
    if (!response.ok) throw new Error(`mã ${response.status}`);
    return `data:image/jpeg;base64,${Buffer.from(await response.arrayBuffer()).toString("base64")}`;
  } catch (e) {
    console.error("Ảnh chia sẻ: không tải được ảnh bìa", e instanceof Error ? e.message : e);
    return null;
  }
}

export async function GET(_: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const invitation = await getInvitation((await params).slug);
  if (!invitation || typeof invitation === "string") return new Response(null, { status: 404 });
  const { content } = invitation;
  const [font, photo] = await Promise.all([
    readFile(join(process.cwd(), "src/assets/yeseva-one.ttf")),
    content.coverPhoto && loadPhoto(content.coverPhoto.src),
  ]);
  const png = new ImageResponse(<ShareImage template={findTemplate(invitation.templateId)} content={content} photo={photo} />, { ...shareSize, fonts: [{ name: "Yeseva", data: font }] });
  // Ảnh cưới dạng PNG nặng gần 1 MB, Zalo tải chậm và có thể bỏ qua; JPEG nhẹ hơn nhiều lần.
  const jpeg = await sharp(await png.arrayBuffer()).jpeg({ quality: 82, chromaSubsampling: "4:4:4" }).toBuffer();
  // Chỉ nhớ một giờ: ẩn thiệp thì ảnh cũng phải mất theo.
  return new Response(new Uint8Array(jpeg), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=3600", "X-Robots-Tag": "noindex" } });
}
