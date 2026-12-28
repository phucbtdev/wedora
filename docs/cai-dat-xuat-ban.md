# Cài đặt xuất bản

Làm một lần, khoảng 20–30 phút. Cần một tài khoản [Supabase](https://supabase.com) và một tài khoản Google.

Tên nút trên trang Supabase và Google có thể thay đổi đôi chút theo thời gian.

## 1. Tạo dự án Supabase

1. Bấm **New project**, đặt tên `wedora`, chọn vùng **Singapore**.
2. Lưu mật khẩu cơ sở dữ liệu ở nơi an toàn.
3. Ghi lại **mã dự án**: phần `abcd...` trong địa chỉ `https://abcd....supabase.co`.

## 2. Tạo bảng dữ liệu

Trong thư mục dự án, đăng nhập Supabase:

```bash
npx supabase login
```

Nối với dự án vừa tạo (thay `MA_DU_AN`):

```bash
npx supabase link --project-ref MA_DU_AN
```

Tạo bảng:

```bash
npx supabase db push
```

Mỗi lần lấy code mới có thêm file trong `supabase/migrations/`, chạy lại lệnh `db push` này.

Không chạy `supabase config push`: file cấu hình trong dự án chỉ dành cho máy của lập trình viên.

## 3. Bật đăng nhập Google

1. Vào [Google Cloud Console](https://console.cloud.google.com), tạo dự án `wedora`.
2. Mở **Google Auth Platform**, điền tên ứng dụng và email hỗ trợ, chọn người dùng **External**.
3. Tạo **OAuth client** loại **Web application**. Ở **Authorized redirect URIs**, thêm:
   `https://MA_DU_AN.supabase.co/auth/v1/callback`
4. Sao chép **Client ID** và **Client secret**.
5. Trong Supabase, mở **Authentication → Sign In / Providers → Google**, bật lên và dán hai giá trị đó.
6. Cũng ở trang này, tắt **Email** vì Wedora không dùng.
7. Mở **Authentication → URL Configuration**, thêm vào **Redirect URLs**:
   - `http://localhost:3000/auth/callback`
   - `https://TEN-MIEN-CUA-BAN/auth/callback` khi đã có tên miền

Khi còn ở chế độ **Testing**, Google chỉ cho những email bạn thêm vào danh sách thử đăng nhập. Bấm **Publish app** trước khi mở cho mọi người.

## 4. Điền khoá

Chép `.env.example` thành `.env.local`, rồi điền từ **Project Settings → API Keys** của Supabase.

| Biến | Lấy ở đâu |
|---|---|
| `SUPABASE_URL` | `https://MA_DU_AN.supabase.co` |
| `SUPABASE_PUBLISHABLE_KEY` | Publishable key |
| `SUPABASE_SECRET_KEY` | Secret key |
| `SITE_URL` | Địa chỉ website; khi chạy trên máy để `http://localhost:3000` |

`SUPABASE_SECRET_KEY` mở được toàn bộ dữ liệu. Không gửi cho ai, không dán vào khung chat, không commit.


## 5. Kiểm tra

1. Chạy `npm run dev`, mở `http://localhost:3000/tao-thiep`.
2. Bấm **Xuất bản thiệp**, đăng nhập Google, chọn đường link rồi xuất bản.
3. Mở link trong cửa sổ ẩn danh để xem như khách.

## 6. Đưa lên Vercel

1. Trên [Vercel](https://vercel.com/new), đăng nhập bằng GitHub rồi import kho `wedora`. Vercel lấy nhánh `main` làm bản chính thức.
2. Điền ba biến `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`. Không điền `SITE_URL` cho đến khi có tên miền riêng.
3. Bấm **Deploy**, rồi ghi lại địa chỉ chính thức dạng `https://....vercel.app`.
4. Trong Supabase, mở **Authentication → URL Configuration**: đổi **Site URL** thành địa chỉ đó, và thêm `https://DIA-CHI-DO/auth/callback` vào **Redirect URLs**. Google Cloud không phải sửa gì.

`vercel.json` đặt máy chủ ở Singapore, cùng nơi với cơ sở dữ liệu. Gói miễn phí của Vercel chỉ dùng để thử, không dùng thương mại.

Đăng nhập chỉ chạy trên địa chỉ chính thức. Các bản xem trước của từng nhánh có địa chỉ khác nên không đăng nhập được.
