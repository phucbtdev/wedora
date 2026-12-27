# Wedora

Nền tảng tạo thiệp cưới online cho nhiều cặp đôi. Xem [mô tả sản phẩm](docs/mo-ta-san-pham.md) và [nguyên tắc code, UI](docs/nguyen-tac.md).

## Chạy trên máy

Cần Node.js 22 trở lên.

```bash
npm install
```

```bash
npm run dev
```

Mở http://localhost:3000.

## Kiểm tra

| Lệnh | Việc |
|---|---|
| `npm run typecheck` | Kiểm tra kiểu |
| `npm run lint` | Kiểm tra quy tắc code |
| `npm test` | Test hàm xử lý |
| `npm run build` rồi `npm run e2e` | Test trên trình duyệt |

Email và số Zalo hỗ trợ điền ở `src/lib/site.ts`.
