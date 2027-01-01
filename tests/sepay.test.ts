import { createHmac } from "node:crypto";
import { expect, it } from "vitest";
import { isSignedBySepay, orderCodesIn, readSepayBody, sepayKeySchema, sepaySchema } from "@/features/billing/sepay";

const key = "khoa-thu-nghiem-123456";
const now = 1_800_000_000_000;
const sign = (body: string, at = String(now / 1000), secret = key) => `sha256=${createHmac("sha256", secret).update(`${at}.${body}`).digest("hex")}`;

it("chỉ nhận tin có chữ ký đúng khoá, đúng nội dung và còn mới", () => {
  const body = '{"id":1,"content":"Trọng Phúc"}';
  const at = String(now / 1000);
  const check = (signature: string | null, timestamp: string | null = at, text = body) => isSignedBySepay(key, new TextEncoder().encode(text), signature, timestamp, now);
  expect(check(sign(body))).toBe(true);
  for (const wrong of [null, "", "sha256=", sign(body).slice(7), sign(body, at, "khoa-khac-khoa-khac"), `${sign(body)}0`]) expect(check(wrong), String(wrong)).toBe(false);
  expect(check(sign(body), at, body.replace("1", "2"))).toBe(false);
  expect(check(sign(body), String(now / 1000 + 1))).toBe(false);
  expect(check(sign(body), null)).toBe(false);
  const old = String(now / 1000 - 2 * 86_400);
  expect(check(sign(body, old), old)).toBe(false);
  expect(check(sign(body, "abc"), "abc")).toBe(false);
});

it("tìm mã đơn dù ngân hàng chèn dấu cách, dấu gạch hay đổi chữ thường", () => {
  expect(orderCodesIn("WEDORA7K3M9Q")).toEqual(["WEDORA7K3M9Q"]);
  expect(orderCodesIn("MBVCB.123.wedora 7k3m9q.CT tu 001", "BankAPINotify WEDORA7K3M9Q")).toEqual(["WEDORA7K3M9Q"]);
  expect(orderCodesIn("WEDORA7K3M9Q WEDORAABCDEF")).toEqual(["WEDORA7K3M9Q", "WEDORAABCDEF"]);
  expect(orderCodesIn("tien an trua", "WEDORA 7K")).toEqual([]);
});

it("đọc tin của SePay khi số là chữ, trường trống hoặc dư trường", () => {
  const base = { id: 92704, gateway: "Vietcombank", transferType: "in", transferAmount: 179000, content: null, code: null };
  expect(sepaySchema.parse(base)).toEqual({ id: "92704", transferType: "in", transferAmount: 179000, content: "", description: "" });
  expect(sepaySchema.parse({ ...base, id: "92704", transferType: "IN", transferAmount: "179000.00" })).toMatchObject({ id: "92704", transferType: "in", transferAmount: 179000 });
  for (const bad of [{ id: null }, { id: "" }, { transferAmount: -1 }, { transferAmount: 1.5 }, { transferAmount: null }, { transferType: "khac" }]) expect(sepaySchema.safeParse({ ...base, ...bad }).success, JSON.stringify(bad)).toBe(false);
});

it("đọc được tin gửi kiểu JSON, form và multipart; nội dung hỏng thì trả về null", async () => {
  const fields = { id: "92704", transferType: "in", transferAmount: "10000", content: "WEDORA7K3M9Q chuyển tiền" };
  const read = async (body: BodyInit, type?: string) => {
    const sent = new Response(body);
    return readSepayBody(new Uint8Array(await sent.arrayBuffer()), type ?? sent.headers.get("content-type"));
  };
  const form = new FormData();
  for (const [k, v] of Object.entries(fields)) form.set(k, v);
  // Chuỗi ngăn cách của multipart nằm trong content-type nên phải lấy từ cùng một lần tạo.
  const multipart = new Response(form);
  const type = multipart.headers.get("content-type")!;
  const bodies = [await read(JSON.stringify(fields), "application/json"), await read(JSON.stringify(fields), ""), await read(new URLSearchParams(fields)), await readSepayBody(new Uint8Array(await multipart.arrayBuffer()), type)];
  for (const body of bodies) expect(sepaySchema.parse(body)).toMatchObject({ id: "92704", transferType: "in", transferAmount: 10000, content: fields.content });
  expect(await read("không phải json", "application/json")).toBeNull();
  expect(await read("hỏng", "multipart/form-data")).toBeNull();
});

it("khoá chép thiếu hoặc có dấu cách ở giữa thì báo, dấu cách hai đầu thì bỏ", () => {
  expect(sepayKeySchema.parse(`  ${key}\n`)).toBe(key);
  for (const bad of ["ngan", "co dau cach o giua khoa", "khoá-có-dấu-tiếng-việt"]) expect(sepayKeySchema.safeParse(bad).success, bad).toBe(false);
});
