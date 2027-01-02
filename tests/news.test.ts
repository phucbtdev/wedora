import { expect, it } from "vitest";
import { guestsHref, totalNews, type PublishedWedding } from "@/features/publish/weddings";
import { defaultPlans } from "@/lib/plans";
import { isNew } from "@/features/rsvp/is-new";

const wedding = (weddingId: string, answers: number, wishes: number) => ({ weddingId, news: { answers, wishes } }) as PublishedWedding;
const account = (...weddings: PublishedWedding[]) => ({ state: "signed-in" as const, email: "", name: "", photo: null, admin: false, weddings, billing: { studio: null, plan: "free" as const, waiting: false, plans: defaultPlans } });

it("cộng tin mới của mọi thiệp, và dẫn tới thiệp có tin", () => {
  expect(totalNews(account(wedding("a", 0, 0), wedding("b", 2, 1)))).toBe(3);
  expect(guestsHref(account(wedding("a", 0, 0), wedding("b", 0, 1)))).toBe("/khach-moi?thiep=b");
  expect(guestsHref(account(wedding("a", 0, 0), wedding("b", 0, 0)))).toBe("/khach-moi");
  expect(guestsHref(account(wedding("a", 5, 0)))).toBe("/khach-moi");
});

it("so giờ đúng cả khi máy chủ bỏ số lẻ ở cuối; cặp đôi ghi giúp thì không mới", () => {
  const seen = "2026-12-30T07:00:00.12+00:00";
  expect(["2026-12-30T07:00:00.123+00:00", "2026-12-30T07:00:01+00:00"].map((t) => isNew(t, seen))).toEqual([true, true]);
  expect([null, seen, "2026-12-30T07:00:00+00:00"].map((t) => isNew(t, seen))).toEqual([false, false, false]);
});
