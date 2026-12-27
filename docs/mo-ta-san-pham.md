# Mô tả sản phẩm Wedora, bản đầu

Tài liệu này nói Wedora **làm gì và cho ai**. Cách viết code và giao diện nằm ở [nguyen-tac.md](nguyen-tac.md).

Mục có nhãn **[Giả định]** chưa được kiểm chứng với người dùng. Danh sách đầy đủ ở mục 10.

## 1. Tóm tắt

Wedora giúp cặp đôi Việt Nam tạo thiệp cưới online từ mẫu có sẵn, và gửi cho mỗi khách đúng lời mời dành cho họ.

**Khác biệt [Giả định]:** nhập nội dung một lần, khách nhà gái và khách nhà trai thấy thiệp phù hợp với bên mình: đúng lễ được mời, đúng thứ tự tên hai gia đình, đúng lời mời.

## 2. Người dùng

| Người dùng | Việc họ cần làm | Điều làm họ khó chịu |
|---|---|---|
| **Cô dâu, chú rể** (người mua) | Có thiệp đẹp, gửi nhanh, biết ai đến | Phải làm nhiều thiệp cho hai bên; hỏi từng người có đến không |
| **Khách mời** | Biết lễ nào, giờ nào, ở đâu; trả lời được ngay | Trang tải lâu, chữ nhỏ, bắt đăng ký |
| **Bố mẹ hai bên** | Tên và vai vế đúng, lời mời trang trọng, có âm lịch | Sai tên, sai thứ tự gia đình |

Bố mẹ và khách lớn tuổi có thể vẫn cần thiệp giấy. Bản đầu không thay thế thiệp giấy.

## 3. Phạm vi bản đầu

| Có | Chưa có |
|---|---|
| 3 mẫu thiệp, đổi mẫu giữ nguyên nội dung | Kéo thả tự do |
| Trình sửa có xem trước, tự lưu | Ứng dụng điện thoại |
| Nhiều lễ trong một đám cưới, có âm lịch | Bản tiếng Anh |
| Thiệp theo nhà trai, nhà gái và theo lễ được mời | Xếp bàn, check-in |
| Danh sách khách, nhập Excel, link riêng | Ngân sách, việc cần làm |
| Xác nhận tham dự, lời chúc | Gửi tin nhắn tự động qua Zalo hoặc SMS |
| Thông tin và QR mừng cưới | Xuất file in, livestream |
| Một gói trả phí, thanh toán VietQR | Tên miền riêng, sàn dịch vụ cưới |

## 4. Luồng chính

1. Cặp đôi mở kho mẫu và chọn một mẫu, **chưa cần đăng nhập**.
2. Nhập tên hai người và ngày cưới, thấy ngay thiệp của mình.
3. Sửa lời mời, gia đình, các lễ, ảnh. Bản nháp tự lưu trên máy.
4. Đăng nhập khi muốn lưu lâu dài hoặc xuất bản. Bản nháp chuyển vào tài khoản, không phải nhập lại.
5. Chọn đường link, kiểm tra lần cuối, xuất bản.
6. Thêm khách, chọn bên và các lễ được mời.
7. Sao chép lời mời kèm link của từng khách rồi gửi qua Zalo hoặc Messenger.
8. Khách mở link, xem thiệp, xác nhận tham dự, gửi lời chúc.
9. Cặp đôi xem tổng số người đến từng lễ và xuất Excel.

## 5. Thiệp theo từng bên và từng lễ

### Ba loại link

| Link | Dùng khi | Khách thấy |
|---|---|---|
| **Riêng từng khách** | Mời đích danh | Tên khách, lễ được mời, thứ tự gia đình theo bên |
| **Chung nhà trai / nhà gái** | Gửi nhóm họ hàng, cơ quan | Các lễ cặp đôi đã chọn cho bên đó, không có tên khách |
| **Chung của đám cưới** | Đăng công khai | Chỉ các lễ được bật "công khai" |

### Quy tắc

- Bên nào mời thì tên gia đình bên đó đứng trước. Cặp đôi có thể đổi thứ tự này.
- Mỗi bên có lời mời riêng. Nếu để trống thì dùng lời mời chung.
- Khách chỉ thấy lễ mình được mời, và không thấy dấu hiệu nào về lễ khác.
- Lễ mới tạo **không** tự động công khai.
- Ẩn lễ phải thực hiện ở máy chủ, không chỉ giấu trên giao diện.

## 6. Các màn hình

### 6.1 Trang chủ và kho mẫu

- Trang chủ cho nhập tên hai người và xem tên đó trên các mẫu.
- Mỗi mẫu có trang xem thử đầy đủ, ghi rõ miễn phí hay trả phí.
- Có bảng giá và câu hỏi thường gặp.

### 6.2 Trình sửa thiệp

| Phần | Nội dung | Bắt buộc |
|---|---|---|
| Hai bạn | Tên đầy đủ, tên gọi trên thiệp, ảnh bìa | Tên |
| Gia đình | Tên cha mẹ, vai vế, quê quán | Không |
| Lễ và tiệc | Tên lễ, ngày, giờ, địa điểm, địa chỉ | Ít nhất một lễ |
| Lời mời | Lời mời chung, lời mời từng bên | Có sẵn gợi ý |
| Câu chuyện | Các mốc thời gian | Không |
| Album | Ảnh, sắp xếp thứ tự | Không |
| Mừng cưới | Tên, ngân hàng, số tài khoản, ảnh QR | Không |
| Giao diện | Mẫu, bộ màu, phông, nhạc, ẩn/hiện và thứ tự các phần | Có mặc định |

- Âm lịch tự tính theo ngày dương; cặp đôi sửa lại được.
- Trước khi xuất bản, Wedora cảnh báo nội dung mẫu còn sót, lễ thiếu địa chỉ và ngày đã qua.
- Sửa thiệp đã xuất bản: thay đổi nằm ở bản nháp, chỉ hiện với khách khi bấm **Cập nhật thiệp**.
- Đổi đường link thì link cũ vẫn mở được.

### 6.3 Khách mời

- Thêm từng người, dán danh sách, hoặc nhập Excel theo file mẫu. Cho xem trước và báo dòng lỗi trước khi nhập.
- Mỗi khách có: tên, cách xưng hô trên thiệp, bên, các lễ được mời, số người tối đa, ghi chú riêng.
- Nút **Sao chép lời mời** gồm lời nhắn và link. Cặp đôi tự đánh dấu "Đã gửi".
- Lọc theo bên, lễ, trạng thái: chưa gửi, đã gửi, sẽ đến, không đến.

### 6.4 Trang thiệp

- Thứ tự mặc định: bìa, lời mời, gia đình, lễ và tiệc, xác nhận tham dự, câu chuyện, album, lời chúc, mừng cưới.
- Mỗi lễ có nút **Chỉ đường** và **Thêm vào lịch**.
- Phần mừng cưới thu gọn, khách bấm mới hiện số tài khoản.
- Sau ngày cưới, thiệp chuyển sang lời cảm ơn, xác nhận tham dự tự đóng.

### 6.5 Xác nhận tham dự và lời chúc

- Khách trả lời **theo từng lễ**: đến hay không, bao nhiêu người, ghi chú món ăn.
- Khách có link riêng sửa được câu trả lời đến hạn cặp đôi đặt.
- Khách dùng link chung phải nhập tên; phản hồi vào mục **Chưa đối chiếu** để cặp đôi ghép với danh sách.
- Lời chúc mặc định hiện sau khi cặp đôi duyệt; có thể tắt bước duyệt.

### 6.6 Tổng quan

- Số người đến từng lễ, tách nhà trai và nhà gái.
- Khách chưa trả lời, lời chúc chờ duyệt, việc nên làm tiếp.
- Xuất Excel.

### 6.7 Cài đặt

- Mời người cùng quản lý: cô dâu, chú rể, người nhà. **Chủ** có toàn quyền; **người cùng quản lý** không xoá được đám cưới và không quản lý thanh toán.
- Đặt mật khẩu cho link chung; tạm ẩn thiệp; xoá đám cưới và toàn bộ dữ liệu khách.

### 6.8 Quản trị Wedora

- Tìm đám cưới, xem gói và đơn hàng, xử lý thiệp bị báo cáo.
- Nhân viên không xem danh sách khách và số tài khoản, trừ khi cặp đôi đồng ý để được hỗ trợ. Mỗi lần xem đều được ghi lại.

## 7. Gói sử dụng

Tất cả con số là **[Giả định]**.

| | Miễn phí | Trọn vẹn |
|---|---|---|
| Giá | 0đ | 199.000đ, trả một lần cho một đám cưới |
| Mẫu | 1 mẫu | Tất cả |
| Ảnh | 10 | 100 |
| Khách có link riêng | 50 | Không giới hạn trong mức sử dụng hợp lý |
| Thiệp theo từng bên | Có | Có |
| Dòng "Tạo bằng Wedora" | Có | Tắt được |
| Thời hạn sau ngày cưới cuối | 3 tháng | 24 tháng |

- Điểm khác biệt nằm trong gói miễn phí để ai cũng thử được.
- Hết hạn mức chỉ chặn **thêm mới**. Thiệp đã gửi không bao giờ bị tắt trước ngày cưới vì lý do gói.
- Báo trước 30 ngày và 7 ngày khi sắp hết hạn, cho tải dữ liệu về.
- Mẫu trả phí được dùng thử trong trình sửa; chỉ cần trả tiền khi xuất bản.

## 8. Tình huống cần xử lý

| Tình huống | Cách xử lý |
|---|---|
| Đổi ngày hoặc địa điểm sau khi đã gửi | Link giữ nguyên, thiệp hiện dòng "Đã cập nhật"; nhắc cặp đôi báo khách đã xác nhận |
| Hoãn hoặc huỷ cưới | Tạm ẩn thiệp và thay bằng một lời nhắn ngắn do cặp đôi viết |
| Khách chuyển tiếp link riêng | Người khác xem được thiệp; cặp đôi tạo lại link mới cho khách đó được |
| Chỉ một bên tổ chức, hoặc hai bên làm chung | Tắt chia theo bên, thiệp dùng một nội dung |
| Cha hoặc mẹ đã mất, hoặc gia đình không nêu tên | Bỏ trống được; tên hiển thị là chữ tự do nên thêm được cách ghi riêng |
| Hai cặp đôi muốn cùng đường link | Gợi ý thêm ngày cưới, ví dụ `minhanh-quochuy-1710` |

## 9. Đo lường

| Câu hỏi | Chỉ số | Mục tiêu [Giả định] |
|---|---|---|
| Có dễ tạo không? | Người bắt đầu sửa và xuất bản được | 30% |
| Có được dùng thật không? | Đám cưới đã xuất bản có từ 10 khách mở thiệp | 60% |
| Khách có trả lời không? | Khách có link riêng và đã xác nhận | 50% |
| Điểm khác biệt có giá trị không? | Đám cưới đã xuất bản có dùng chia theo bên | 40% |
| Có trả tiền không? | Đám cưới đã xuất bản chuyển sang gói trả phí | 5% |

Thống kê không chứa tên, số điện thoại hay mã link của khách.

## 10. Cần kiểm chứng

| Giả định | Cách kiểm chứng | Nếu sai |
|---|---|---|
| Làm thiệp cho hai bên là việc phiền thật | Hỏi 5–10 cặp đôi đã gửi thiệp thế nào | Chọn lại điểm khác biệt |
| Đối thủ chưa làm tốt việc này | Tự tạo thiệp trên ChungDoi, CineLove, Trao Thiệp | Làm tốt hơn hẳn, hoặc chọn hướng khác |
| Cặp đôi chịu nhập danh sách khách | Cho dùng thử với 10 khách thật | Lấy link chung từng bên làm trọng tâm |
| 199.000đ là mức hợp lý | Hỏi số tiền họ đã trả, không hỏi "bạn có sẵn sàng trả" | Đổi giá hoặc quyền lợi |
| Ba mẫu là đủ để bắt đầu | Xem người dùng thử có bỏ đi vì thiếu mẫu | Thêm mẫu trước khi mở bán |

Ngoài ra cần luật sư xác nhận về dữ liệu cá nhân và nơi đặt máy chủ trước khi mở rộng rãi.

## 11. Thứ tự phát hành

1. **Bản dùng thử:** kho mẫu, trình sửa, đổi mẫu; dữ liệu lưu trên máy người dùng.
2. **Gửi được thật:** đăng nhập, xuất bản, link chung từng bên.
3. **Đủ cho một đám cưới:** khách mời, link riêng, xác nhận tham dự, lời chúc, tổng quan.
4. **Mở bán:** ba mẫu hoàn chỉnh, thanh toán, quản trị, điều khoản và chính sách bảo mật.
