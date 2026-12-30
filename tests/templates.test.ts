import { expect, it } from "vitest";
import { templates } from "@/templates";

it("không có hai mẫu trùng kiểu ở bất kỳ phần nào", () => {
  const looks = {
    "mép nối": templates.map((t) => t.theme.edge.svg),
    "họa tiết nền": templates.map((t) => t.theme.pattern.svg),
    "gia đình": templates.map((t) => t.theme.families.card),
    "lễ và tiệc": templates.map((t) => t.theme.events.card + t.theme.events.when),
    album: templates.map((t) => t.theme.album.grid + t.theme.album.item + t.theme.album.image),
    "dòng thời gian": templates.map((t) => t.theme.timeline.layout),
    "phông tiêu đề": templates.map((t) => t.theme.heading),
    "cách trượt vào": templates.map((t) => t.theme.reveal),
    "hiệu ứng": templates.map((t) => t.effect.kind),
  };
  for (const [part, all] of Object.entries(looks)) expect(new Set(all).size, part).toBe(templates.length);
});
