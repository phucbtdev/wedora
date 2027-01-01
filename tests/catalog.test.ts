import { expect, it } from "vitest";
import { catalogSchema, move, toSettings } from "@/features/admin/template-settings";
import { mergeCatalog } from "@/templates/catalog";

const row = { is_visible: true, is_free: false };

it("chưa có lựa chọn nào thì theo mặc định trong code", () => {
  expect(mergeCatalog([]).map((t) => [t.id, t.free, t.visible])).toEqual([["song-hy", true, true], ["ruou-vang", false, true], ["vuon-som", false, true], ["song-bien", false, true], ["giay-trang", false, true], ["cung-dien", false, true], ["dem-paris", false, true], ["ngoc-trai", false, true], ["cam-tu-cau", false, true], ["anh-dao", false, true], ["thien-nga", false, true], ["trau-cau", false, true], ["tu-dang", false, true], ["ho-diep", false, true], ["phuong-hoang", false, true], ["moc-lan", false, true], ["phung-vu", false, true], ["minh-chau", false, true], ["doi-xanh", false, true], ["long-phung", false, true], ["luc-bao", false, true], ["bach-kim", false, true]]);
});

it("theo lựa chọn của quản trị; mẫu mặc định luôn hiện và miễn phí; mẫu lạ bị bỏ qua; mẫu chưa có lựa chọn đứng cuối", () => {
  const merged = mergeCatalog([
    { template_id: "vuon-som", ...row, is_visible: false, is_free: true, position: 0 },
    { template_id: "song-hy", ...row, is_visible: false, position: 1 },
    { template_id: "da-xoa", ...row, position: 2 },
  ]);
  expect(merged.map((t) => [t.id, t.free, t.visible])).toEqual([["vuon-som", true, false], ["song-hy", true, true], ["ruou-vang", false, true], ["song-bien", false, true], ["giay-trang", false, true], ["cung-dien", false, true], ["dem-paris", false, true], ["ngoc-trai", false, true], ["cam-tu-cau", false, true], ["anh-dao", false, true], ["thien-nga", false, true], ["trau-cau", false, true], ["tu-dang", false, true], ["ho-diep", false, true], ["phuong-hoang", false, true], ["moc-lan", false, true], ["phung-vu", false, true], ["minh-chau", false, true], ["doi-xanh", false, true], ["long-phung", false, true], ["luc-bao", false, true], ["bach-kim", false, true]]);
});

it("chỉ nhận danh mục đủ mẫu và không đụng mẫu mặc định", () => {
  const list = mergeCatalog([]);
  expect(catalogSchema.safeParse(list).success).toBe(true);
  expect(catalogSchema.safeParse(list.slice(1)).success).toBe(false);
  expect(catalogSchema.safeParse([...list, list[0]]).success).toBe(false);
  expect(catalogSchema.safeParse(list.map((t) => ({ ...t, visible: false }))).success).toBe(false);
  expect(toSettings(catalogSchema.parse(move(list, 0, 1))).map((s) => [s.template_id, s.position])).toEqual([["ruou-vang", 0], ["song-hy", 1], ["vuon-som", 2], ["song-bien", 3], ["giay-trang", 4], ["cung-dien", 5], ["dem-paris", 6], ["ngoc-trai", 7], ["cam-tu-cau", 8], ["anh-dao", 9], ["thien-nga", 10], ["trau-cau", 11], ["tu-dang", 12], ["ho-diep", 13], ["phuong-hoang", 14], ["moc-lan", 15], ["phung-vu", 16], ["minh-chau", 17], ["doi-xanh", 18], ["long-phung", 19], ["luc-bao", 20], ["bach-kim", 21]]);
});
