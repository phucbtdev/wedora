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

Mở http://localhost:3000. Chưa điền khoá Supabase thì trang chủ và trình sửa vẫn chạy, chỉ phần xuất bản báo chưa mở. Cách bật: [Cài đặt xuất bản](docs/cai-dat-xuat-ban.md).

## Kiểm tra

| Lệnh | Việc |
|---|---|
| `npm run typecheck` | Kiểm tra kiểu |
| `npm run lint` | Kiểm tra quy tắc code |
| `npm test` | Test hàm xử lý |
| `npm run build` rồi `npm run e2e` | Test trên trình duyệt |

Test xuất bản và xác nhận tham dự (`e2e/publish.spec.ts`, `e2e/rsvp.spec.ts`) cần Supabase chạy trên máy bằng Docker: `npx supabase start`, rồi điền khoá nó in ra vào `.env.local` kèm `SITE_URL=http://localhost:3100`. Không có thì các test này được bỏ qua.

Email và số Zalo hỗ trợ điền ở `src/lib/site.ts`.
