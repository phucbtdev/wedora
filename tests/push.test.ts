import { createPublicKey, verify } from "node:crypto";
import { expect, it } from "vitest";
import { endpointSchema } from "@/features/push/endpoint";
import { vapidHeader, vapidKeys } from "@/features/push/vapid";

it("chỉ nhận địa chỉ của các dịch vụ thông báo đã biết", () => {
  const ok = (url: string) => endpointSchema.safeParse(url).success;
  expect(["https://fcm.googleapis.com/fcm/send/a", "https://web.push.apple.com/a", "https://updates.push.services.mozilla.com/wpush/v2/a", "https://wns2-sg2p.notify.windows.com/w/?token=a"].map(ok)).toEqual([true, true, true, true]);
  const bad = ["http://fcm.googleapis.com/a", "https://fcm.googleapis.com.evil.vn/a", "https://evil.vn/fcm.googleapis.com", "https://evilpush.apple.com.vn/a", "https://169.254.169.254/", "https://fcm.googleapis.com:8443/a", "https://x@fcm.googleapis.com/a", "http://localhost:3000", "abc", ""];
  expect(bad.filter(ok)).toEqual([]);
});

it("chữ ký đúng chuẩn, kiểm lại được bằng khoá công khai; cùng khoá bí mật thì khoá không đổi", () => {
  const now = Date.UTC(2027, 0, 1);
  const header = vapidHeader("https://web.push.apple.com/abc", "bi-mat", "https://wedora.vn", now);
  const [, head, body, signature, publicKey] = /^vapid t=([\w-]+)\.([\w-]+)\.([\w-]+), k=([\w-]+)$/.exec(header)!;
  const read = (part: string) => JSON.parse(Buffer.from(part, "base64url").toString());
  expect(read(head!)).toEqual({ typ: "JWT", alg: "ES256" });
  expect(read(body!)).toEqual({ aud: "https://web.push.apple.com", exp: now / 1000 + 43200, sub: "https://wedora.vn" });
  const point = Buffer.from(publicKey!, "base64url");
  expect([point.length, point[0]]).toEqual([65, 4]);
  const key = createPublicKey({ format: "jwk", key: { kty: "EC", crv: "P-256", x: point.subarray(1, 33).toString("base64url"), y: point.subarray(33).toString("base64url") } });
  expect(verify("sha256", Buffer.from(`${head}.${body}`), { key, dsaEncoding: "ieee-p1363" }, Buffer.from(signature!, "base64url"))).toBe(true);
  expect(vapidKeys("bi-mat").publicKey).toBe(publicKey);
  expect(vapidKeys("khac").publicKey).not.toBe(publicKey);
});
