// Vẽ biểu tượng khi thêm Wedora vào màn hình chính và biểu tượng nhỏ trên thông báo. Chạy lại khi đổi logo.
import sharp from "sharp";

// Nền vuông kín vì điện thoại tự bo góc; hai vòng nằm gọn trong vùng an toàn ở giữa.
const rings = (color) => `<g fill="none" stroke="${color}" stroke-width="2.6"><circle cx="13" cy="17" r="7.5"/><circle cx="21" cy="17" r="7.5"/></g>`;
const app = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 34 34"><rect width="34" height="34" fill="#7A2E4D"/>${rings("#fff")}</svg>`;
// Android chỉ dùng độ trong suốt của biểu tượng này.
const badge = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="2 2 30 30">${rings("#fff")}</svg>`;

const draw = (svg, size, file) => sharp(Buffer.from(svg), { density: 1600 }).resize(size, size).png({ compressionLevel: 9 }).toFile(file);
await Promise.all([draw(app, 192, "public/icon-192.png"), draw(app, 512, "public/icon-512.png"), draw(app, 180, "src/app/apple-icon.png"), draw(badge, 96, "public/badge-96.png")]);
