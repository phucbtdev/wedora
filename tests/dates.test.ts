import { describe, expect, it } from "vitest";
import { fullDate, lunarDate, shortDate, shortLunarDate } from "@/lib/dates";
import { canChi, toLunar } from "@/lib/lunar";

const lunar = (y: number, m: number, d: number) => {
  const l = toLunar(d, m, y);
  return `${l.day}/${l.month}${l.leap ? "n" : ""}/${l.year}`;
};

describe("âm lịch Việt Nam", () => {
  it("mùng một Tết", () => {
    expect(lunar(2023, 1, 22)).toBe("1/1/2023");
    expect(lunar(2024, 2, 10)).toBe("1/1/2024");
    expect(lunar(2025, 1, 29)).toBe("1/1/2025");
    expect(lunar(2026, 2, 17)).toBe("1/1/2026");
  });
  it("khác lịch Trung Quốc ở Tết 1985 và 2007", () => {
    expect(lunar(1985, 1, 21)).toBe("1/1/1985");
    expect(lunar(2007, 2, 17)).toBe("1/1/2007");
  });
  it("tháng nhuận", () => {
    expect(lunar(2023, 3, 22)).toBe("1/2n/2023");
    expect(lunar(2025, 7, 25)).toBe("1/6n/2025");
  });
  it("can chi", () => {
    expect(canChi(2024)).toBe("Giáp Thìn");
  });
});

describe("định dạng ngày", () => {
  it("ngày cưới mẫu", () => {
    expect(shortDate("2027-10-17")).toBe("17.10.2027");
    expect(fullDate("2027-10-17")).toBe("Chủ nhật, 17.10.2027");
    expect(lunarDate("2027-10-17")).toBe("Ngày 18 tháng 9 năm Đinh Mùi");
    expect(shortLunarDate("2027-10-17")).toBe("Ngày 18 tháng 9 âm lịch");
  });
  it("trả về rỗng khi ngày không hợp lệ", () => {
    for (const bad of ["", "2027-02-30", "0002-10-17"]) expect(fullDate(bad) + lunarDate(bad)).toBe("");
  });
});
