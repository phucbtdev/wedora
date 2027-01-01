import { expect, it } from "vitest";
import { placePhotos } from "@/templates/shared/photo-slots";

const all = ["invitation", "families", "events", "schedule", "rsvp", "story", "wishes", "gifts"];
const look = (photos: number[], parts: string[]) => {
  const { after, rest } = placePhotos(photos, parts);
  return [[...after].map(([part, { photo }]) => `${part}:${photo}`), rest];
};

it("bốn ảnh đầu nằm xen giữa các phần, ảnh còn lại vào album", () => {
  expect(look([1, 2, 3], all)).toEqual([["invitation:1", "families:2", "schedule:3"], []]);
  expect(look([1, 2, 3, 4, 5, 6], all)).toEqual([["invitation:1", "families:2", "schedule:3", "rsvp:4"], [5, 6]]);
  expect(look([], all)).toEqual([[], []]);
});

it("phần nào đang ẩn thì ảnh dời sang chỗ khác, không ảnh nào bị mất", () => {
  expect(look([1, 2, 3, 4], ["invitation", "families", "events", "story"])).toEqual([["invitation:1", "families:2", "events:3"], [4]]);
  expect(look([1, 2], ["story"])).toEqual([["start:1"], [2]]);
});
