import "server-only";
import qrcode from "qrcode-generator";
import sharp from "sharp";

const field = (id: string, value: string) => `${id}${String(value.length).padStart(2, "0")}${value}`;

/** CRC-16/CCITT-FALSE, bắt buộc ở cuối mã. */
export function crc16(text: string) {
  let crc = 0xffff;
  for (const char of text) {
    crc ^= char.charCodeAt(0) << 8;
    for (let i = 0; i < 8; i++) crc = (crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

export type Transfer = { bin: string; account: string; amount: number; content: string };

/** Nội dung mã VietQR chuyển nhanh đến số tài khoản, theo chuẩn EMVCo và NAPAS. */
export function vietQrText({ bin, account, amount, content }: Transfer) {
  const receiver = field("00", bin) + field("01", account);
  const body =
    field("00", "01") + field("01", "12") + field("38", field("00", "A000000727") + field("01", receiver) + field("02", "QRIBFTTA")) +
    field("53", "704") + field("54", String(amount)) + field("58", "VN") + field("62", field("08", content)) + "6304";
  return body + crc16(body);
}

/** Vẽ ở máy chủ Wedora, không gửi số tài khoản cho dịch vụ khác. Dùng PNG để khách nhấn giữ lưu được về máy rồi quét từ ảnh. */
export async function vietQrImage(transfer: Transfer) {
  const qr = qrcode(0, "M");
  qr.addData(vietQrText(transfer));
  qr.make();
  const count = qr.getModuleCount();
  const quiet = 4;
  let path = "";
  for (let y = 0; y < count; y++) for (let x = 0; x < count; x++) if (qr.isDark(y, x)) path += `M${x + quiet} ${y + quiet}h1v1h-1z`;
  const side = count + quiet * 2;
  // Mỗi ô đúng 12 điểm ảnh để cạnh ô không bị nhoè.
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${side * 12}" height="${side * 12}" viewBox="0 0 ${side} ${side}" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${side}v${side}H0z"/><path d="${path}"/></svg>`;
  const png = await sharp(Buffer.from(svg)).png({ palette: true, colours: 2 }).toBuffer();
  return `data:image/png;base64,${png.toString("base64")}`;
}
