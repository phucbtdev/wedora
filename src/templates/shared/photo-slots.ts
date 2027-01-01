/**
 * Chia ảnh cưới: vài ảnh đầu nằm xen giữa các phần, phần còn lại gom thành album gần cuối thiệp.
 * `parts` là các phần đang hiện. Trả về ảnh đứng ngay sau từng phần; "start" là đầu thân thiệp, khi không có lời mời.
 */
export function placePhotos<T>(photos: T[], parts: string[]): { after: Map<string, { photo: T; index: number }>; rest: T[] } {
  const has = (key: string) => parts.includes(key);
  const slots = [
    has("invitation") ? "invitation" : "start",
    has("families") && "families",
    has("schedule") ? "schedule" : has("events") && "events",
    has("rsvp") && "rsvp",
  ].filter((slot) => slot !== false);
  const inline = photos.slice(0, slots.length);
  return { after: new Map(inline.map((photo, index) => [slots[index]!, { photo, index }])), rest: photos.slice(slots.length) };
}
