import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { fullDate } from "@/lib/dates";
import { coverNames } from "@/lib/wedding";
import { findTemplate } from "@/templates";
import { fitText } from "@/templates/fit-text";
import { getInvitation } from "./data";

export const alt = "Thiệp cưới";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const invitation = await getInvitation((await params).slug);
  if (!invitation || invitation === "hidden") return new Response(null, { status: 404 });
  const { share } = findTemplate(invitation.templateId);
  const names = coverNames(invitation.content);
  const font = await readFile(join(process.cwd(), "src/assets/yeseva-one.ttf"));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: 60, background: share.background, color: share.text, fontFamily: "Yeseva" }}>
        <div style={{ fontSize: 44 }}>Thiệp cưới</div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", margin: "28px 0 32px", color: share.names, lineHeight: 1.15, fontSize: fitText(names, 120, 1000) }}>
          {names.map((n, i) => <div key={i}>{n}</div>)}
        </div>
        <div style={{ fontSize: 44 }}>{fullDate(invitation.content.date)}</div>
      </div>
    ),
    { ...size, fonts: [{ name: "Yeseva", data: font }] },
  );
}
