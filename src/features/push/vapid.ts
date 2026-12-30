import { createECDH, createPrivateKey, hkdfSync, sign } from "node:crypto";

const base64 = (data: Buffer | string) => Buffer.from(data).toString("base64url");
/** Bậc của đường cong P-256; khoá riêng phải nằm từ 1 đến nhỏ hơn số này. */
const ORDER = 0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551n;

/**
 * Khoá ký thông báo, tính ra từ khoá bí mật sẵn có của máy chủ để không phải cài thêm biến môi trường.
 * Đổi khoá Supabase thì khoá này đổi theo, và các máy phải bật lại thông báo.
 */
export function vapidKeys(secret: string) {
  // Lấy dư 16 byte để phép chia lấy dư không làm lệch phân bố.
  const seed = BigInt(`0x${Buffer.from(hkdfSync("sha256", secret, "", "wedora-web-push", 48)).toString("hex")}`);
  const d = Buffer.from(((seed % (ORDER - 1n)) + 1n).toString(16).padStart(64, "0"), "hex");
  const ecdh = createECDH("prime256v1");
  ecdh.setPrivateKey(d);
  const point = ecdh.getPublicKey();
  const key = createPrivateKey({ format: "jwk", key: { kty: "EC", crv: "P-256", d: base64(d), x: base64(point.subarray(1, 33)), y: base64(point.subarray(33)) } });
  return { publicKey: base64(point), key };
}

/** Chữ ký theo chuẩn VAPID (RFC 8292), để dịch vụ thông báo biết yêu cầu đến từ Wedora. `site` là địa chỉ liên hệ. */
export function vapidHeader(endpoint: string, secret: string, site: string, now = Date.now()) {
  const { publicKey, key } = vapidKeys(secret);
  const part = (value: object) => base64(JSON.stringify(value));
  const body = `${part({ typ: "JWT", alg: "ES256" })}.${part({ aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 12 * 60 * 60, sub: site })}`;
  return `vapid t=${body}.${base64(sign("sha256", Buffer.from(body), { key, dsaEncoding: "ieee-p1363" }))}, k=${publicKey}`;
}
