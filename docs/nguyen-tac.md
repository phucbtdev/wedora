# Nguyên tắc code và UI của Wedora

Đây là nguồn thống nhất duy nhất cho cả dự án. **Phải** là bắt buộc. **Nên** là mặc định, làm khác thì ghi lý do trong commit.

## 1. Sáu nguyên tắc gốc

1. **Điện thoại trước.** Khách mở thiệp từ Zalo, bằng 4G. Thiết kế ở bề rộng 390px trước, rồi mới mở rộng.
2. **Nội dung tách khỏi mẫu.** Đổi mẫu không bao giờ làm mất hay thay đổi nội dung đã nhập.
3. **Khách không cần tài khoản.** Mở link là xem và trả lời được ngay.
4. **Riêng tư là mặc định.** Thiệp chứa địa chỉ, số điện thoại, số tài khoản; chỉ hiện những gì cặp đôi chủ động bật. Trang **Các cặp đôi** chỉ có thiệp mà chính cặp đôi đã bật, và chỗ bật phải nói rõ người lạ sẽ thấy gì.
5. **Một thiệp cho cả hai bên.** Mỗi đám cưới có một thiệp, ghi đủ thông tin nhà trai và nhà gái; mọi khách thấy cùng nội dung.
6. **Đơn giản trước.** Không thêm thư viện, lớp trừu tượng hay tính năng khi chưa có nhu cầu thật.

## 2. Công nghệ

| Phần | Chọn |
|---|---|
| Website, API | Next.js (App Router), React, TypeScript `strict` |
| Giao diện | Tailwind CSS; shadcn/ui cho khu quản lý |
| Dữ liệu, đăng nhập | Supabase (PostgreSQL); đăng nhập bằng Google |
| Ảnh | Supabase Storage; chuyển sang Cloudflare R2 khi băng thông ảnh tốn kém. Cơ sở dữ liệu chỉ lưu mã ảnh nên chuyển được mà không sửa nội dung |
| Form, kiểm tra dữ liệu | Zod; React Hook Form cho form dài có nút gửi. Trình sửa thiệp tự lưu từng thay đổi nên không dùng |
| Ảnh khi gửi link | `next/og` vẽ, `sharp` nén JPEG; chỉ chạy ở máy chủ |
| Kiểm thử | Vitest, Playwright |
| Gói phụ thuộc | npm, luôn commit `package-lock.json` |

Trước khi thêm thư viện mới, phải trả lời được: vài chục dòng code tự viết có đủ không, và trang thiệp có nặng thêm không.

## 3. Cấu trúc thư mục

```text
src/
  app/
    (marketing)/     trang chủ, kho mẫu, bảng giá
    (dashboard)/     khu quản lý của cặp đôi
    (admin)/         quản trị Wedora
    [slug]/          trang thiệp công khai
  components/ui/     thành phần shadcn/ui
  components/        thành phần dùng ở nhiều tính năng
  features/          code theo tính năng: editor, guests, rsvp, billing, studio...
  templates/         mỗi mẫu thiệp một thư mục
  lib/               hàm dùng chung: ngày, âm lịch, ảnh, định dạng
supabase/migrations/ mọi thay đổi cơ sở dữ liệu
docs/                tài liệu
```

- Code chỉ một tính năng dùng thì nằm trong `features/<tên>`. Từ hai tính năng trở lên mới đưa ra ngoài.
- `templates/` không được import từ `features/`, `components/ui/` hay Supabase.
- `[slug]` nằm ở gốc nên phải có danh sách slug cấm (`login`, `api`, `bang-gia`...) để không trùng trang hệ thống.

## 4. Quy tắc code

### Đặt tên và ngôn ngữ

| Thứ | Quy tắc | Ví dụ |
|---|---|---|
| File, thư mục | kebab-case | `guest-list.tsx` |
| Component, type | PascalCase | `GuestList`, `WeddingContent` |
| Biến, hàm | camelCase | `formatLunarDate` |
| Bảng, cột | snake_case, bảng số nhiều | `wedding_events.starts_at` |

- Code đặt tên bằng **tiếng Anh**. Chữ hiển thị, comment và tài liệu bằng **tiếng Việt có dấu**.
- URL công khai bằng tiếng Việt không dấu: `/mau-thiep`, `/bang-gia`.

Từ dùng thống nhất:

| Trong code | Trên giao diện | Nghĩa |
|---|---|---|
| `wedding` | Đám cưới | Đơn vị dữ liệu gốc; mọi thứ thuộc về một đám cưới |
| `invitation` | Thiệp | Trang mà khách xem |
| `template` | Mẫu | Giao diện có thể thay đổi |
| `event` | Lễ, tiệc | Vu quy, thành hôn, tiệc cưới |
| `guest` | Khách mời | Một lời mời, có thể gồm nhiều người |
| `rsvp` | Xác nhận tham dự | Phản hồi của khách |
| `wish` | Lời chúc | Nội dung trong sổ lưu bút |
| `studio` | Studio, đại lý | Tài khoản mua lượt (`credits`) để làm thiệp cho cặp đôi |
| `side: "groom" \| "bride"` | Nhà trai, nhà gái | Bên của khách, chỉ để lọc và thống kê |
| `host: "groom" \| "bride" \| "both"` | Nhà trai, nhà gái, chung | Bên tổ chức một lễ |

### TypeScript và React

- Không dùng `any`, không tắt lỗi bằng `@ts-ignore`. Dữ liệu chưa rõ kiểu dùng `unknown` rồi kiểm tra bằng Zod.
- Kiểu dữ liệu suy ra từ schema Zod (`z.infer`), không khai báo hai lần.
- Mặc định là Server Component. Chỉ thêm `"use client"` ở thành phần nhỏ nhất cần tương tác.
- Không dùng `useEffect` để tính giá trị suy ra được từ props hoặc state.
- Một file làm một việc. Quá khoảng 250 dòng thì xem lại xem có nên tách.
- Comment giải thích **vì sao**, không kể lại code đang làm gì.

### Dữ liệu và bảo mật

- Mọi bảng **phải** bật Row Level Security và có chính sách theo `wedding_id`.
- Mọi dữ liệu từ bên ngoài (form, URL, webhook) **phải** được kiểm tra bằng Zod **ở máy chủ**. Kiểm tra ở trình duyệt chỉ để báo lỗi sớm.
- Trình duyệt không gọi thẳng Supabase. Đọc và ghi đi qua máy chủ Wedora; riêng ảnh tải lên bằng link ký sẵn do máy chủ cấp.
- Mỗi thao tác ghi **phải** tự kiểm tra quyền ở máy chủ. Ẩn nút không phải là phân quyền.
- Khu quản trị: **mọi** server action, kể cả chỉ đọc, phải tự kiểm tra `isAdmin`. Quyền nằm trong `app_metadata`, không bao giờ trong `user_metadata` vì người dùng tự sửa được.
- Khoá bí mật chỉ ở biến môi trường của máy chủ. Ngoại lệ: khoá SePay do quản trị tự đổi, lưu ở bảng `sepay_settings` mà chỉ máy chủ đọc được, không bao giờ gửi lại ra trình duyệt. Không đặt trong biến `NEXT_PUBLIC_*`, không commit `.env`.
- Mã trong link khách mời phải ngẫu nhiên, không đoán được; không dùng số thứ tự hay số điện thoại.
- Dữ liệu riêng của một khách không được nằm trong phần trang lưu cache dùng chung.
- Không ghi tên, số điện thoại, số tài khoản hay mã khách vào log và công cụ thống kê.
- Trang thiệp và trang Các cặp đôi đặt `noindex`. Xác nhận tham dự và lời chúc phải giới hạn tần suất gửi. Lời chúc chưa được cặp đôi cho hiện thì không được gửi về máy của khách khác.
- Wedora không giữ tiền mừng. QR chuyển thẳng vào tài khoản của cặp đôi.
- Tiền mua gói chuyển thẳng vào tài khoản của Wedora, quản trị đối chiếu rồi mở gói, hoặc SePay báo tiền vào thì gói tự mở khi quản trị bật (`receive_transfer`). Đổi gói chỉ qua các hàm trong cơ sở dữ liệu có khoá dòng (`create_order`, `settle_order`, `refund_order`, `grant_plan`, `hand_over`; với studio là `create_credit_order`, `grant_credits`, `publish_with_credit`, `claim_wedding`, `decide_studio`), không ghi thẳng `weddings.plan` hay `studios.credits`. Số tiền luôn tính ở máy chủ.
- Webhook thanh toán phải xác minh chữ ký, đối chiếu số tiền, và xử lý lặp lại nhiều lần vẫn ra một kết quả. Khoản tiền không liên quan tới Wedora thì không lưu.
- Chỉ thay đổi cơ sở dữ liệu bằng migration, không sửa tay trên bản chạy thật.

### Ngày giờ, tiền, tên

- Thời điểm lưu dạng `timestamptz`, hiển thị theo `Asia/Ho_Chi_Minh`. Ngày không kèm giờ lưu dạng `date`, không đi qua `new Date("YYYY-MM-DD")` để tránh lệch ngày.
- Âm lịch dùng lịch **Việt Nam** (+7), không dùng lịch Trung Quốc có sẵn trong trình duyệt.
- Tiền lưu số nguyên VND, hiển thị `129.000đ`. Ngày hiển thị `17/10/2027` trong khu quản lý; mẫu thiệp được tự trình bày.
- Không tách họ và tên tự động. Lưu riêng tên đầy đủ và tên gọi trên thiệp.

### Lỗi và kiểm thử

- Không nuốt lỗi. Người dùng thấy câu dễ hiểu và việc cần làm tiếp; chi tiết kỹ thuật vào log.
- Nội dung đang sửa được tự lưu. Khi lưu lỗi phải báo rõ và giữ lại phần đã nhập.
- **Phải** có test: âm lịch, phân quyền, thanh toán, đổi mẫu giữ nội dung, xác nhận tham dự.
- Sửa lỗi thì thêm test tái hiện lỗi đó.

## 5. Nguyên tắc UI chung

Wedora có hai thế giới hình ảnh tách biệt:

- **Khu Wedora** (trang chủ, quản lý, quản trị): yên, rõ, dùng một bộ màu và phông chung ở mục 6.
- **Trang thiệp**: mỗi mẫu có cá tính riêng, theo mục 7.

Quy tắc áp dụng cho cả hai:

- Dùng tốt từ 360px, không cuộn ngang.
- Vùng bấm tối thiểu 44×44px. Ô nhập có chữ từ 16px để iPhone không tự phóng to.
- Tương phản đạt WCAG AA: chữ thường 4.5:1, chữ lớn 3:1.
- Dùng được bằng bàn phím và luôn thấy vị trí đang chọn.
- Không truyền thông tin chỉ bằng màu; kèm chữ hoặc biểu tượng.
- Chuyển động ngắn, có mục đích, và tắt khi máy bật "giảm chuyển động".
- Phông phải hiển thị đúng "Nguyễn Thuỷ", "Đặng Hữu Phước", "Trưởng nữ" ở mọi độ đậm được dùng.

## 6. UI khu Wedora

### Màu

Khai báo thành biến theo tên của shadcn/ui. Không viết mã màu trực tiếp trong component.

| Biến | Mã | Dùng cho |
|---|---|---|
| `background` | `#FFFFFF` | Khối nội dung, ô nhập |
| `muted` | `#F7F5F6` | Nền vùng phụ |
| `grouped` | `#F3EFF1` | Nền trang có các khối trắng |
| `foreground` | `#231A1F` | Chữ chính |
| `muted-foreground` | `#6B5F65` | Chữ phụ |
| `border` | `#E4DDE0` | Đường phân cách |
| `input` | `#8F8288` | Viền ô nhập |
| `primary` | `#7A2E4D` | Nút chính, mục đang chọn, viền focus; chữ trên nền này màu trắng |
| `success` | `#1F7A4D` | Thành công, khách tham dự |
| `warning` | `#8A5A00` | Cần chú ý |
| `destructive` | `#B3261E` | Xoá, lỗi |
| `tile-rose` | `#B8436B` | Chỉ làm nền ô biểu tượng |
| `tile-blue` | `#2F5F9E` | Chỉ làm nền ô biểu tượng |

- Mỗi màn hình chỉ có **một** nút `primary`.
- Trang chủ giữ tối giản: nền sáng, chỉ các bìa thiệp và gói Trọn vẹn có màu đậm; mỗi phần một ý, tối đa một câu mô tả. Chỉ quảng cáo tính năng đã có.
- Bản đầu chỉ làm giao diện sáng.

### Chữ và khoảng cách

- Một phông: **Be Vietnam Pro**, độ đậm 400, 500, 600.
- Cỡ chữ: 14 (phụ), 16 (nội dung), 20 (tiêu đề nhỏ), 28 (tiêu đề trang), 40 (trang chủ), 56 (riêng câu mở đầu trang chủ trên máy tính). Không nhỏ hơn 14px.
- Khoảng cách theo bội số của 4px: 4, 8, 12, 16, 24, 32, 48, 64.
- Cả khu Wedora theo phong cách iOS: nền `grouped`, nội dung gom trong khối trắng không viền.
- Bo góc: nút dạng viên thuốc, ô nhập và khối con 16px, khối trắng 24px, tấm trượt và mảng màu lớn 32px.
- Chọn một trong hai đến ba mục thì dùng thanh chọn (`segmented`); bật tắt dùng công tắc (`SwitchRow`).
- Kính (Liquid Glass) chỉ dùng cho lớp nổi và nút, bằng các lớp có sẵn trong `globals.css`: `glass` (thanh tab, menu, nút trên ảnh; tấm trượt thêm `glass-thick`), `glass-lens` (mục đang chọn trên kính), `glass-bar` (đầu trang), `glass-toast` (lời báo), `glass-control` (nút phụ), `glass-tint` (nút chính), `glass-track` và `glass-thumb` (thanh chọn, công tắc). Không tự viết `backdrop-filter` trong component.
- Khối nội dung và ô nhập luôn trắng đặc, không làm kính. Chữ trên kính dùng `foreground` hoặc `muted-foreground`, và phải đạt WCAG AA cả khi thiệp nền rất tối nằm phía sau. Máy bật "giảm trong suốt" thì kính thành nền đặc.
- Đổ bóng chỉ dùng cho kính.
- Không lồng khối trắng trong khối trắng. Mục con trong khối trắng dùng nền `grouped`.

### Thành phần

- Dùng shadcn/ui trước khi tự viết. Chỉ thêm thành phần khi màn hình cần đến, chỉnh theo màu, cỡ chữ và vùng bấm ở trên, và bỏ phần chưa dùng.
- Biểu tượng dùng Lucide. Nút chỉ có biểu tượng phải có `aria-label`. Không dùng emoji làm biểu tượng.
- Trong khối danh sách, mỗi dòng có một ô biểu tượng màu (`IconTile`) kèm chữ. Màu chỉ để trang trí, không mang nghĩa riêng. Màn hình có nhiều dòng như trình sửa thì dùng một màu nhạt (`soft`) cho mọi ô.
- Trên điện thoại, khu quản lý dùng thanh tab cạnh dưới (`TabBar`): Thiệp, Khách mời, Tài khoản. Quản trị có thanh tab riêng, tối đa bốn mục; trang cùng mục chuyển bằng thanh chọn (`features/admin/sections.ts`). Chi tiết và việc phụ mở trong tấm trượt từ dưới lên (`BottomSheet`); trên máy tính là hộp thoại.
- Ô nhập luôn có nhãn phía trên. Placeholder chỉ là ví dụ, không thay nhãn. Lỗi hiện ngay dưới ô.
- Bảng quản trị không để chữ xuống dòng: tên và email nằm chung ô đầu (`IdentityCell`), mỗi thứ một dòng, dài quá thì cắt bằng dấu ba chấm; bản đầy đủ có trong tấm chi tiết.
- Trên điện thoại, bảng nhiều cột chuyển thành danh sách; trình sửa thiệp dùng hai tab **Sửa** và **Xem**.
- Chữ trên thiệp sửa được ngay ở bản xem trước, form là cách thứ hai; cả hai ghi vào cùng một nội dung. Chỗ sửa trên thiệp cao theo dòng chữ nên được miễn mức 44px, vì form luôn có ô đủ lớn.
- Ô sửa trên thiệp không được ghi đè chữ khi con trỏ đang ở trong ô, để bộ gõ tiếng Việt không mất dấu.
- Hành động xoá: cho hoàn tác nếu được; nếu không thì hỏi xác nhận và nói rõ mất gì.
- Mỗi màn hình có dữ liệu phải thiết kế đủ bốn trạng thái: đang tải, trống, lỗi, có dữ liệu. Trạng thái trống phải chỉ ra việc nên làm tiếp.
- Chờ quá nửa giây thì hiện logo chờ (`logo-loader.tsx`), nhanh hơn thì không hiện để khỏi nháy. Trang của khu quản lý có `loading.tsx`. Trang chủ, kho mẫu, trang xem thử, trình sửa và `[slug]` thì không, vì nội dung sẽ hiện trễ hơn và link không có thiệp sẽ không còn trả về mã 404; `Link` tới những trang đó dùng `LinkLoader`.

### Câu chữ

- Gọi người dùng là **"bạn"**. Lịch sự, ngắn, không dùng thuật ngữ kỹ thuật.
- Chỉ viết hoa chữ đầu câu và tên riêng.
- Nút ghi đúng việc sẽ xảy ra: "Xuất bản thiệp", không ghi "OK" hay "Xác nhận".
- Lỗi nói chuyện gì xảy ra và cách sửa: "Ảnh lớn hơn 10 MB. Hãy chọn ảnh nhỏ hơn."

## 7. Quy tắc mẫu thiệp

1. Mọi mẫu nhận **cùng một** kiểu dữ liệu `WeddingContent` và chỉ hiển thị, không tự lấy hay lưu dữ liệu.
2. Mẫu cần trường mới thì thêm vào kiểu chung, để tuỳ chọn, và các mẫu cũ vẫn chạy.
3. Người dùng sửa được: chữ, ảnh, nhạc, bộ màu và phông có sẵn của mẫu, ẩn/hiện và thứ tự các phần. **Không** có kéo thả tự do.
4. Tuỳ chỉnh màu và phông lưu theo từng mẫu; quay lại mẫu cũ thì lựa chọn vẫn còn.
5. Mẫu không dùng shadcn/ui và không dùng màu thương hiệu Wedora.
6. Chữ người dùng nhập phải hiện qua `edit` (`shared/edit-text.ts`) để sửa được trong trình sửa. Trang của khách không truyền `edit`, nên không tải phần sửa.
7. Phần không có nội dung thì tự ẩn, không để khung trống. Ảnh cưới nằm xen giữa các phần (`shared/photo-slots.ts`), ảnh dư mới vào album; khung ảnh lớn (`album.wide`) phải đẹp cả khi đứng một mình.
8. Bìa phải có hai dạng: tranh của mẫu, và khung cho ảnh cưới (`coverPhoto`). Ảnh cưới luôn tràn hết bề ngang và cao từ 60% bìa trở lên; mỗi mẫu cắt mép ảnh theo một đường riêng và chỉ đặt họa tiết ở góc hoặc mép, không che giữa ảnh. Chữ không nằm trực tiếp trên ảnh nếu không có nền đủ tương phản với mọi ảnh.
9. Nhạc không tự phát khi chưa có thao tác của khách (bấm **Mở thiệp** hoặc **Bật nhạc**), luôn có nút tắt, và phải có quyền sử dụng. Nơi phát nhạc lấy kho nhạc qua `getMusic` rồi `trackOf` (`lib/music.ts`); mẫu chỉ nhận địa chỉ bản nhạc. Bản quản trị tải thêm phải ghi nguồn và quyền sử dụng. Ba bản có sẵn do Wedora tự soạn (`scripts/compose-music.py`), chơi bằng bộ tiếng Fluid R3 giấy phép MIT.
10. Hiệu ứng chỉ dùng CSS, đi theo khách suốt chiều dài thiệp rồi tự dừng sau khoảng bốn phút, nằm dưới chữ và ảnh (chỉ hai mép thiệp được có hiệu ứng ở trên), không che nút bấm, tắt khi máy bật "giảm chuyển động", và cặp đôi tắt được. Hiệu ứng không được làm chữ mờ hay ẩn đi, vì trình duyệt chạy sai là khách mất thông tin. Riêng màn mở thiệp che cả màn hình cho đến khi khách bấm: phải bấm được khi JavaScript chưa tải xong, chuyển động dưới 2 giây, hiện mỗi lần vào link, và không hiện khi trình duyệt không hỗ trợ.
11. Không mẫu nào được trùng kiểu với mẫu khác, kể cả khi bỏ màu đi. Mỗi mẫu có riêng: bố cục bìa, cách bày gia đình, lễ tiệc, album (`theme.families`, `events`, `album`), dòng thời gian (`theme.timeline`, `marker.tsx`), mép nối và họa tiết nền (`theme.edge`, `pattern`), hình trên tiêu đề (`ornament.tsx`), loại hiệu ứng và cách mở thiệp. Test `tests/templates.test.ts` kiểm tra việc này.
12. Dữ liệu mẫu phải là giả rõ ràng. Bản nháp mới có đủ nội dung mẫu như trang xem thử, gồm ba ảnh cưới cho mỗi mẫu; ảnh mẫu là tranh vẽ (`scripts/draw-sample-photos.py`, tranh bìa ở `scripts/draw-covers.py`), không dùng ảnh người trông như thật; trình sửa phải nhắc ở mọi phần còn nội dung mẫu, và không bao giờ chèn nội dung mẫu vào thiệp đã có nội dung của người dùng. Số tài khoản mẫu không bao giờ xuất hiện trong thiệp của người dùng.

13. Mỗi mẫu thuộc một nhóm phong cách (`templates/styles.ts`), để lọc khi chọn mẫu. Danh sách nhiều mẫu luôn nằm trong tấm trượt, không trải ra giữa form.
14. Gói (miễn phí hay Trọn vẹn), ẩn hiện và thứ tự của mẫu do quản trị đặt, lưu ở bảng `template_settings`. Nơi hiển thị lấy qua `getCatalog`, chỗ kiểm tra quyền dùng `readCatalog`; không đọc thẳng `free` trong code của mẫu. Gói dùng chung cho mọi thiệp của một tài khoản; nó nằm ở `weddings.plan` của từng đám cưới và các hàm trong cơ sở dữ liệu giữ cho chúng bằng nhau; riêng thiệp studio làm bằng lượt (`studio_id`) luôn đủ quyền và không bị hạ theo tài khoản. Số thiệp theo gói, `open_wedding` chặn khi đã đủ; tên, giá và giới hạn của gói do quản trị đặt (`plan_settings`), lấy qua `getPlans`, chỗ tính tiền dùng `readPlans`; không viết cứng tên gói hay con số trong giao diện. Bản nhớ của danh mục chỉ giữ lựa chọn của quản trị, vì nó sống qua các lần triển khai.

Mỗi mẫu phải qua danh sách này trước khi phát hành:

- [ ] Tên rất dài và rất ngắn đều không vỡ bố cục
- [ ] Bìa có ảnh dọc, ảnh ngang và không có ảnh
- [ ] Không có ảnh, một ảnh, và số ảnh tối đa
- [ ] Phân biệt rõ lễ nhà trai, nhà gái và lễ chung mà không chỉ dựa vào màu
- [ ] Một lễ và năm lễ; thiếu tên cha hoặc mẹ
- [ ] Một mốc và nhiều mốc trên dòng thời gian, cả khi ẩn phần xác nhận tham dự (nền đổi màu)
- [ ] Đủ dấu tiếng Việt
- [ ] Đúng ở 360px, 390px và máy tính
- [ ] Đọc rõ với người lớn tuổi: nội dung từ 16px
- [ ] Link gửi qua Zalo và Messenger hiện đúng ảnh, tên

## 8. Tốc độ trang thiệp

- Nội dung chính hiện trong **2,5 giây** (LCP) trên điện thoại tầm trung, mạng 4G.
- JavaScript riêng của trang thiệp dưới **50 KB** sau nén, không tính React và Next.js.
- Ảnh nén ngay trên máy người dùng, tạo sẵn các cỡ 480, 960 và 1600px. Ảnh dưới màn hình đầu tải sau. Luôn khai báo kích thước để trang không giật.
- Trang chủ, kho mẫu và mẫu thiệp lấy hàm từ `lib/wedding-view`, không từ `lib/wedding`, để không tải Zod về trình duyệt.
- Trang chủ và kho mẫu hiện **ảnh chụp sẵn** của bìa (`public/bia-mau`), chỉ dựng bìa thật khi người dùng chạm vào ô tên. Thêm mẫu hay sửa bìa thì chạy `npm run covers` rồi build lại; `tests/cover-images.test.ts` báo lỗi nếu quên.
- Mỗi tranh SVG của mẫu dưới **35 KB** sau nén (`tests/art-size.test.ts`). Vẽ lại tranh bằng `scripts/draw-covers.py` thì chạy `npm run art` để nén.
- Lúc mở thiệp và cuộn, máy chỉ được dịch chuyển hình đã vẽ sẵn, không vẽ lại. Lớp chuyển động là một thẻ HTML riêng, không phải phần tử con trong SVG; lớp mở bằng lỗ khoét thì để tranh trong một thẻ con (`templates/opening.css`).
- Trang giống nhau với mọi người thì để lưu sẵn: không đọc `searchParams`, cookie hay header ở máy chủ. Trang Các cặp đôi cũng lưu sẵn, nên mọi thao tác có thể đưa một thiệp lên, gỡ xuống hay đổi bìa **phải** gọi `refreshCouples`, nếu không người lạ vẫn thấy thiệp đã gỡ. Nội dung theo ngày (như số ngày còn lại) tính ở trình duyệt.
- Phần nặng chỉ dùng sau khi bấm (như hộp xuất bản) thì tải lúc bấm, có trạng thái chờ và báo lỗi khi mất mạng.
- Tối đa hai họ phông mỗi mẫu, tự lưu trên hệ thống của mình.
- Link chia sẻ trả về trực tiếp mã 200, không chuyển hướng; có đủ `og:title`, `og:description`, `og:image`. Địa chỉ `og:image` đổi theo mỗi lần cập nhật thiệp, vì Zalo và Messenger nhớ ảnh theo địa chỉ.

## 9. Git và hoàn thành công việc

- Commit dạng `feat: thêm danh sách khách mời`. Loại dùng: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`.
- Dự án có một người làm nên commit và đẩy thẳng lên `main`, mỗi commit làm một việc. `main` tự triển khai lên website, nên chỉ đẩy khi mọi mục dưới đây đã xong.

Một việc chỉ xong khi:

- [ ] Kiểm tra kiểu, lint, test và build đều qua
- [ ] Đã xem thật ở 390px và trên máy tính
- [ ] Có đủ trạng thái tải, trống, lỗi
- [ ] Quyền truy cập đã kiểm tra ở máy chủ
- [ ] Tài liệu này được cập nhật nếu có quy tắc thay đổi
