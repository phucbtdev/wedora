# Mô tả sản phẩm Wedora, bản đầu

Tài liệu này nói Wedora **làm gì và cho ai**. Cách viết code và giao diện nằm ở [nguyen-tac.md](nguyen-tac.md).

Mục có nhãn **[Giả định]** chưa được kiểm chứng với người dùng. Danh sách đầy đủ ở mục 10.

## 1. Tóm tắt

Wedora giúp cặp đôi Việt Nam tạo thiệp cưới online từ mẫu có sẵn, ghi đủ thông tin của cả nhà trai và nhà gái trong **một thiệp duy nhất**, rồi gửi cho khách bằng một đường link.

**Khác biệt [Giả định]:** ít bước, mẫu đẹp, và khách nhìn là biết ngay lễ nào của nhà nào, giờ nào, ở đâu. Các nền tảng khác cũng có mẫu và link riêng, nên Wedora phải hơn ở chất lượng trình bày và độ dễ dùng.

## 2. Người dùng

| Người dùng | Việc họ cần làm | Điều làm họ khó chịu |
|---|---|---|
| **Cô dâu, chú rể** (người mua) | Có thiệp đẹp, gửi nhanh, biết ai đến | Công cụ rối, sửa mãi không đẹp; hỏi từng người có đến không |
| **Khách mời** | Biết lễ nào của nhà nào, giờ nào, ở đâu; trả lời được ngay | Trang tải lâu, chữ nhỏ, bắt đăng ký |
| **Bố mẹ hai bên** | Tên và vai vế đúng, lời mời trang trọng, có âm lịch | Sai tên, sai thứ tự gia đình |
| **Studio, đại lý** | Làm thiệp cho nhiều cặp đôi, giá theo lượt, giao lại dễ | Trả giá lẻ từng thiệp; phải giữ thiệp của khách mãi |

Bố mẹ và khách lớn tuổi có thể vẫn cần thiệp giấy. Bản đầu không thay thế thiệp giấy.

## 3. Phạm vi bản đầu

| Có | Chưa có |
|---|---|
| 22 mẫu thiệp, đổi mẫu giữ nguyên nội dung | Kéo thả tự do |
| Trình sửa có xem trước, tự lưu | Ứng dụng điện thoại |
| Nhiều lễ trong một đám cưới, có âm lịch | Bản tiếng Anh |
| Một thiệp ghi đủ thông tin nhà trai và nhà gái | Thiệp khác nhau theo từng bên |
| Mỗi lễ ghi rõ nhà trai, nhà gái hay chung | Xếp bàn, check-in |
| Danh sách khách, nhập Excel, link riêng | Ngân sách, việc cần làm |
| Xác nhận tham dự, lời chúc | Gửi tin nhắn tự động qua Zalo hoặc SMS |
| Thông tin và QR mừng cưới | Xuất file in, livestream |
| Hai gói trả phí (Trọn vẹn, Làm hộ), chuyển khoản bằng VietQR; tài khoản studio, đại lý mua theo lượt | Tên miền riêng, sàn dịch vụ cưới |

## 4. Luồng chính

1. Cặp đôi mở kho mẫu và chọn một mẫu, **chưa cần đăng nhập**.
2. Nhập tên hai người và ngày cưới, thấy ngay thiệp của mình.
3. Sửa lời mời, gia đình, các lễ, ảnh. Bản nháp tự lưu trên máy.
4. Đăng nhập khi muốn lưu lâu dài hoặc xuất bản. Bản nháp chuyển vào tài khoản, không phải nhập lại.
5. Chọn đường link, kiểm tra lần cuối, xuất bản.
6. Gửi link chung ngay, hoặc thêm danh sách khách để có link kèm tên từng người.
7. Sao chép lời mời kèm link rồi gửi qua Zalo hoặc Messenger.
8. Khách mở link, xem thiệp, xác nhận tham dự, gửi lời chúc.
9. Cặp đôi xem tổng số người đến từng lễ và xuất Excel.

## 5. Một thiệp cho cả hai bên

Mỗi đám cưới có **một** thiệp. Mọi khách thấy cùng nội dung, chỉ khác tên người được mời nếu dùng link riêng.

### Cách trình bày

- **Gia đình:** nhà trai và nhà gái đặt cạnh nhau, ngang hàng, đủ tên cha mẹ và quê quán. Cặp đôi chọn bên nào đứng trước.
- **Lễ và tiệc:** một lịch trình chung, xếp theo thời gian. Mỗi lễ có nhãn **Nhà trai**, **Nhà gái** hoặc **Chung**, kèm ngày giờ, âm lịch, địa điểm và nút chỉ đường riêng.
- Nhãn bên phải là chữ, không chỉ dùng màu.
- Hai lễ cùng ngày khác địa điểm vẫn tách thành hai mục để khách không đi nhầm.

Ví dụ:

| Lễ | Bên | Thời gian | Địa điểm |
|---|---|---|---|
| Lễ vu quy | Nhà gái | 09:00, thứ bảy 16/10/2027 | Tư gia nhà gái, Hội An |
| Lễ thành hôn | Nhà trai | 10:00, chủ nhật 17/10/2027 | Tư gia nhà trai, Đà Nẵng |
| Tiệc cưới | Chung | 18:00, chủ nhật 17/10/2027 | Trung tâm tiệc cưới, Đà Nẵng |

### Hai loại link

| Link | Dùng khi | Khác nhau |
|---|---|---|
| **Chung** | Gửi nhóm, đăng công khai | Mời chung; cặp đôi bật được ô để khách tự ghi tên, thiệp gọi theo tên đó |
| **Riêng từng khách** | Mời đích danh | Có tên khách; phản hồi tự khớp với danh sách |

### Hệ quả cần biết

Mọi khách thấy mọi lễ. Lễ chỉ dành cho người nhà, như ăn hỏi, thì cặp đôi không ghi vào thiệp. Trình sửa nhắc điều này ở phần lễ và tiệc.

## 6. Các màn hình

### 6.1 Trang chủ và kho mẫu

- Trang chủ cho nhập tên hai người và xem tên đó trên các mẫu.
- Cuộn qua màn hình đầu của trang chủ thì có nút **Lên đầu trang** ở góc dưới bên phải.
- **Hỗ trợ qua Zalo:** trang chủ, kho mẫu, Các cặp đôi, trình sửa, Khách mời, Tài khoản và Quản lý thiệp có nút mở khung chat Zalo của Wedora ở tab mới. Trang thiệp của khách không có, vì khách cần hỏi cô dâu, chú rể. Số Zalo đặt ở `src/lib/site.ts`; để trống thì nút tự ẩn.
- Mỗi mẫu có trang xem thử đầy đủ, ghi rõ miễn phí hay trả phí.
- Có bảng giá và câu hỏi thường gặp.
- **Đã làm:** hai mươi hai mẫu: Song Hỷ (truyền thống, miễn phí), Rượu Vang (tiệc tối), Vườn Sớm (ngoài trời), Sóng Biển (bên biển), Giấy Trắng (tối giản); hai mẫu châu Âu: Cung Điện (hoàng gia Pháp), Đêm Paris (art deco); Ngọc Trai (hoa giấy trắng, ngọc trai), Cẩm Tú Cầu (xanh phấn, nơ lụa, viền ren), Anh Đào (hồng phấn, trăng tròn trên hồ), Thiên Nga (trắng, gia huy mạ vàng có chữ cái đầu tên hai bạn), Trầu Cau (truyền thống Việt, trầu cau trước mặt trống đồng), Tử Đằng (tím phấn, xích đu dưới giàn hoa), Hồ Điệp (cẩm thạch trắng vân vàng, lan hồ điệp), Phượng Hoàng (gấm đỏ đô, đôi phượng thếp vàng), Mộc Lan (lụa champagne, một đoá mộc lan tựa vòng vàng, ít chi tiết), Phụng Vũ (nhung đỏ mận, một con phượng vàng đuôi dài, ít chi tiết), Minh Châu (vỏ sò trắng ánh xà cừ với một viên ngọc lớn, ít chi tiết), Đồi Xanh (sân golf pastel trong nắng sớm, cờ hồng trên đồi cỏ sọc), Long Phụng (rồng phượng men màu viền vàng theo lối pháp lam Huế, nhiều chi tiết), Lục Bảo (lan trắng trên đá malachite vân vàng, khung cắt giác như mặt ngọc) và Bạch Kim (những lớp trắng uốn lượn như kiến trúc hiện đại, hoa rum và vòng bạch kim). Kho mẫu `/mau-thiep` lọc theo phong cách hoặc mẫu miễn phí, mỗi ô lọc có xấp thiệp nhỏ mang màu của nhóm (bộ lọc tự hiện khi có từ 7 mẫu), 24 mẫu mỗi trang (thanh phân trang tự hiện khi có từ 25 mẫu), và trang xem thử `/mau-thiep/<mã mẫu>`. Tên nhập ở một trang được giữ khi sang trang kia.
- **Đã làm (Các cặp đôi):** trang công khai `/cap-doi` trưng bìa thiệp, tên, ngày cưới và số ngày còn lại của những cặp đôi **tự bật** mục **Hiện trên trang Các cặp đôi** (mặc định tắt, ở hộp xuất bản và trang Tài khoản). Bấm vào là mở cả thiệp, nên chỗ bật nói rõ người lạ sẽ thấy địa chỉ, tên cha mẹ, số tài khoản và mã QR. Cặp mới bật đứng đầu, 12 cặp mỗi trang. Thiệp tạm ẩn thì tự rời trang. Trang được lưu sẵn để mở nhanh, và đổi ngay khi cặp đôi hoặc quản trị thay đổi. Trang đặt `noindex`.

### 6.2 Trình sửa thiệp

Đầu form là thẻ **Mẫu đang dùng**, tô bằng màu của mẫu, có nút **Đổi mẫu**; ngay dưới là tiến độ: còn mấy phần cần xem lại và nút tới phần kế tiếp. Các phần chia ba nhóm: Thông tin chính, Ảnh và câu chuyện, Tuỳ chọn.

- **Chọn mẫu:** mở trong tấm trượt, mọi bìa hiện tên và ngày của hai bạn, lọc theo phong cách (Truyền thống, Nhẹ nhàng, Sang trọng; nhóm Rực rỡ tự hiện lại khi có mẫu). Bấm một mẫu là đổi ngay và hoàn tác được. Trên bản xem trước có nút lật sang mẫu trước, mẫu sau.
- **Xem trước đi cùng phần đang sửa:** trên máy tính, mở phần nào thì thiệp cuộn tới phần đó; trên điện thoại, bấm **Xem** thì tới phần vừa mở, bấm **Sửa** thì về chỗ đang làm dở.

| Phần | Nội dung | Bắt buộc |
|---|---|---|
| Hai bạn | Tên đầy đủ, tên gọi trên thiệp, ảnh bìa | Tên |
| Gia đình | Tên cha mẹ, vai vế, quê quán | Không |
| Lễ và tiệc | Tên lễ, nhà trai / nhà gái / chung, ngày, giờ, địa điểm, địa chỉ | Ít nhất một lễ |
| Lời mời | Một lời mời chung | Có sẵn gợi ý |
| Lịch trình | Các mốc giờ trong từng lễ: đón khách, làm lễ, khai tiệc | Không |
| Chuyện tình yêu | Các mốc thời gian của hai bạn, tự xếp thứ tự | Không |
| Ảnh cưới | Ảnh, sắp xếp thứ tự | Không |
| Mừng cưới | Tên, ngân hàng, số tài khoản, ảnh QR | Không |
| Giao diện | Mẫu, bộ màu, phông, nhạc, ẩn/hiện và thứ tự các phần | Có mặc định |

- Âm lịch tự tính theo ngày dương; cặp đôi sửa lại được.
- **Đã làm (bản dùng thử):** mọi phần ở trên, trừ sửa tay âm lịch, bộ màu, phông và đổi thứ tự các phần. Bản nháp và ảnh nằm trong trình duyệt (IndexedDB); chỉ gửi lên máy chủ khi bấm xuất bản.
- **Đã làm (sửa trên thiệp):** bấm vào chữ ở bản xem trước để sửa: tên, lời mời, gia đình, tên và địa điểm lễ, lịch trình, chuyện tình yêu, tài khoản mừng cưới. Bấm vào ngày hoặc giờ thì mở thẳng bộ chọn của máy, âm lịch tự tính. Bấm vào ảnh cưới để đổi chỗ hoặc xoá, sau chuyện tình yêu có nút thêm ảnh. Thêm lễ và ẩn phần vẫn sửa trong form.
- **Đã làm (ảnh bìa):** thay tranh trên bìa bằng một ảnh cưới, từ mục **Ảnh bìa** hoặc nút ngay trên thiệp; chỉnh được vị trí ảnh trong khung. Ảnh giữ nguyên khi đổi mẫu, bỏ ảnh thì bìa trở lại tranh của mẫu. Ảnh hiện khi gửi link qua Zalo, Messenger có ảnh bìa bên trái, tên và ngày bên phải; không có ảnh bìa thì chỉ có tên và ngày.
- **Đã làm (ảnh QR mừng cưới):** tối đa 4 tài khoản, mỗi tài khoản một ảnh mã QR do cặp đôi lưu từ ứng dụng ngân hàng. Có ảnh QR thì tên, ngân hàng và số tài khoản không bắt buộc. Khách bấm **Xem mã QR mừng cưới** mới thấy, kèm cách lưu ảnh để quét; Wedora không đọc hay kiểm tra mã trong ảnh.
- **Đã làm (lịch trình và chuyện tình yêu):** mỗi lễ có tối đa 10 mốc giờ, tự xếp theo giờ, có gợi ý tính từ giờ của lễ. Mỗi mẫu bày chuyện tình yêu một kiểu: Song Hỷ là thiếp viền vàng nối bằng đồng tiền, Rượu Vang là cặp nhẫn trên sợi mảnh ở giữa, Vườn Sớm là lối mòn có hoa, Sóng Biển là bưu thiếp đặt nghiêng, Giấy Trắng là mục lục đánh số, Cung Điện là khung bầu dục nối bằng ruy băng, Đêm Paris là bậc thang, Ngọc Trai là chuỗi ngọc võng, Cẩm Tú Cầu là dải lụa, Anh Đào là trăng đầy dần, Thiên Nga là từng chương đánh số La Mã, Trầu Cau là chuỗi thẻ gỗ treo, Tử Đằng là tờ giấy gấp nếp, Hồ Điệp là cành lan mỗi mốc một bông, Phượng Hoàng là hai sợi tơ bện, Mộc Lan là chuỗi vòng vàng ghi ngày, Phụng Vũ là những chiếc lông phượng vắt ngang, Minh Châu là viên ngọc lớn dần qua từng mốc, Đồi Xanh là những lá cờ nối nhau bằng đường bóng bay, Long Phụng là những viên ngọc trên thân rồng, Lục Bảo là một khung ngọc cắt giác lớn, Bạch Kim là những đĩa tròn nổi gối lên nhau. Bản nháp mới có sẵn lịch trình, câu chuyện và ba ảnh cưới mẫu giống trang xem thử, để bấm **Dùng mẫu này** là thấy thiệp đủ các phần; ảnh mẫu là tranh vẽ theo phong cách từng mẫu, đổi mẫu thì đổi theo và tự nhường chỗ khi có ảnh thật; mỗi phần có nút xoá nhanh nội dung mẫu, và hộp xuất bản nhắc khi còn sót. Đã điền nội dung của mình rồi thì chọn mẫu khác chỉ đổi mẫu, không chèn thêm nội dung mẫu. Tài khoản quản trị bấm **Dùng mẫu này** là bắt đầu một thiệp mới, bản đang sửa dở được cất lại.
- **Đã làm (diện mạo từng mẫu):** mỗi mẫu bày một kiểu ở mọi phần: gia đình, lễ và tiệc, album, chuyện tình yêu, tiêu đề, họa tiết nền và mép nối giữa các phần (mây, đường cong, thảm cỏ, bậc gạch, sóng trôi, giấy xé, rèm rủ, vòm nhọn, răng cưa vàng, bóng đèn, tia chớp, mặt trời).
- **Đã làm (nhạc và hiệu ứng):** mỗi mẫu có một bản nhạc và hiệu ứng riêng (giấy vàng và đồng tiền, đốm sáng, bướm, hoa giấy, bọt nước, lá nét mực, lông vũ, mảnh kính, pháo hoa, sao vàng, chất bài neon, bóng bay), chạy suốt chiều dài thiệp, phía sau chữ; cặp đôi đổi bản nhạc, tắt nhạc hoặc tắt hiệu ứng ở mục **Nhạc và hiệu ứng**. Khách bấm **Mở thiệp** hoặc **Bật nhạc** mới phát. Cặp đôi chọn trong kho nhạc do quản trị quản lý (mục 6.8), chưa tự tải nhạc riêng lên được vì vướng bản quyền.
- **Đã làm (màn mở thiệp):** khách bấm link thì thấy thiệp đang đóng, có tên hai bạn và nút **Mở thiệp**. Song Hỷ mở hai cánh cửa, Rượu Vang mở phong bì, Vườn Sớm rẽ cành lá, Sóng Biển rút mặt nước, Giấy Trắng kéo tờ giấy lên. Lần nào vào link cũng có màn này, và nhạc phát từ cú bấm đó. Cặp đôi tắt được ở mục **Nhạc và hiệu ứng**.
- **Đã làm (quay lại sau khi đăng nhập):** đăng nhập từ hộp xuất bản thì về đúng bước xuất bản đang dở; từ trang Khách mời, Quản lý thiệp hoặc quản trị thì về trang đó; còn lại về trang Tài khoản, không mở hộp nào. Nơi về chỉ nhận các trang có trong `lib/sign-in.ts`.
- **Đã làm (tài khoản):** Google luôn hỏi chọn tài khoản khi đăng nhập; đăng nhập xong, header thay nút Đăng nhập bằng ảnh đại diện Google (không có ảnh thì hiện chữ cái đầu) và menu: sửa thiệp, xem thiệp, khách mời, đăng xuất.
- **Đã làm (hộp xuất bản):** đầu hộp là thiệp của hai bạn trong phong bì kèm trạng thái; xuất bản xong thì thiệp trượt ra và nút chính chuyển sang gửi link. Chỗ nên xem lại gập gọn, chỗ bắt buộc sửa thì mở sẵn.
- **Đã làm (xuất bản):** đăng nhập Google, chọn và đổi đường link, cập nhật, tạm ẩn, mở lại thiệp đã xuất bản trên máy khác. Số thiệp mỗi tài khoản theo gói, mỗi thiệp tối đa 10 đường link; tài khoản quản trị không giới hạn (mục 7). Sửa từ hai máy thì hỏi giữ bản nào, nói rõ ảnh nào sẽ mất, và hoàn tác được; không tự ghi đè. Mẫu trả phí và album vượt số ảnh của gói miễn phí cần gói trả phí khi xuất bản (mục 7).
- **Đã làm (link thiệp):** nút **Sao chép link** ở đầu trang sửa thiệp, trang khách mời, menu tài khoản và hộp xuất bản. Máy có bảng chia sẻ thì có thêm nút **Gửi link** để chọn thẳng Zalo, Messenger. Thiệp chưa xuất bản hoặc đang tạm ẩn thì không hiện.
- **Chưa làm:** tự lưu bản nháp vào tài khoản, dòng "Đã cập nhật" trên thiệp, lời cảm ơn sau ngày cưới, đặt mật khẩu, dừng thiệp khi hết hạn lưu.
- Trước khi xuất bản, Wedora cảnh báo nội dung mẫu còn sót, lễ thiếu địa chỉ và ngày đã qua.
- Sửa thiệp đã xuất bản: thay đổi nằm ở bản nháp, chỉ hiện với khách khi bấm **Cập nhật thiệp**.
- Đổi đường link thì link cũ vẫn mở được.

### 6.3 Khách mời

- Thêm từng người, dán danh sách, hoặc nhập Excel theo file mẫu. Cho xem trước và báo dòng lỗi trước khi nhập.
- Mỗi khách có: tên, cách xưng hô trên thiệp, khách nhà trai hay nhà gái, số người tối đa, ghi chú riêng.
- Bên của khách chỉ dùng để lọc và thống kê, không làm thiệp thay đổi.
- Nút **Sao chép lời mời** gồm lời nhắn và link. Cặp đôi tự đánh dấu "Đã gửi".
- Lọc theo bên, trạng thái: chưa gửi, đã gửi, sẽ đến, không đến.
- **Đã làm (danh sách khách, link riêng):** trang Khách mời có hai phần **Danh sách khách** và **Trả lời**. Thêm từng người hoặc dán danh sách chép từ Excel (cột: tên, cách gọi trên thiệp, nhà, số người, ghi chú; chỉ có tên cũng được), xem trước, báo dòng lỗi, bỏ dòng trùng. Mỗi khách có lời mời soạn sẵn kèm link `/duong-link?k=mã` để gửi hoặc sao chép, công tắc **Đã gửi lời mời**, và cặp đôi ghi giúp câu trả lời cho khách không tự bấm được, kể cả khi đã hết hạn. Đổi link riêng thì link cũ thành link chung. Xoá khách hoàn tác được; câu trả lời của khách đã xoá trở về **chưa đối chiếu**. Ghi chú riêng không bao giờ lên thiệp.
- **Chưa làm:** đọc thẳng file Excel, biết khách đã mở thiệp hay chưa, sửa mẫu lời mời.

### 6.4 Trang thiệp

- Thứ tự mặc định: bìa, lời mời, gia đình, lễ và tiệc, lịch trình, xác nhận tham dự, chuyện tình yêu, lời chúc, mừng cưới.
- Ảnh cưới nằm xen giữa các phần, không dồn về cuối: ảnh 1 sau lời mời, ảnh 2 sau gia đình, ảnh 3 sau lễ tiệc và lịch trình, ảnh 4 sau xác nhận tham dự. Từ ảnh thứ năm, hoặc khi phần đứng trước đang ẩn, ảnh gom vào album sau chuyện tình yêu.
- Mỗi lễ có nút **Chỉ đường** và **Thêm vào lịch**.
- Phần mừng cưới thu gọn, khách bấm mới hiện số tài khoản.
- Sau ngày cưới, thiệp chuyển sang lời cảm ơn, xác nhận tham dự tự đóng.

### 6.5 Xác nhận tham dự và lời chúc

- Khách chọn **những lễ mình sẽ đến**, số người và ghi chú món ăn; hoặc báo không đến được.
- Khách có link riêng sửa được câu trả lời đến hạn cặp đôi đặt.
- Khách dùng link chung phải nhập tên và chọn là khách nhà trai hay nhà gái; phản hồi vào mục **Chưa đối chiếu** để cặp đôi ghép với danh sách.
- Khách viết lời chúc ngay trên thiệp, tối đa 500 ký tự, không cần tài khoản. Mở bằng link riêng thì ký bằng tên trong danh sách khách.
- Lời chúc mặc định hiện sau khi cặp đôi duyệt; có thể tắt bước duyệt bằng công tắc **Tự hiện lời chúc mới**, có hiệu lực ngay.
- Cặp đôi xem, cho hiện, ẩn và xoá (hoàn tác được) lời chúc ở trang Khách mời, mục **Lời chúc**. Cả phần này ẩn được trong trình sửa; khi ẩn, máy chủ cũng không nhận lời chúc.
- Khách chỉ thấy lời chúc đang hiện, mới nhất trước, mỗi lần 10 lời.
- **Đã làm (link chung):** khách trả lời trên thiệp, sửa lại được trên cùng máy đến hạn cặp đôi đặt (mặc định hết ngày lễ cuối). Giới hạn 30 lần gửi trong 10 phút cho mỗi địa chỉ mạng và 2.000 câu trả lời cho mỗi thiệp. Trang Khách mời (`/khach-moi`) có tổng số người từng lễ theo bên, lọc theo câu trả lời và theo nhà, bấm vào khách để xem chi tiết, xoá có hoàn tác và tải file CSV mở bằng Excel.
- **Đã làm (link riêng):** thiệp hiện tên khách ở màn mở và trên lời mời. Khách không phải nhập tên và chọn bên, số người không vượt mức được mời, câu trả lời lưu ở máy chủ nên mở trên máy nào cũng thấy và sửa được. Mã sai hoặc đã đổi thì thiệp hiện như link chung.
- **Đã làm (ghi tên trên link chung):** cặp đôi bật **Hỏi tên khách khi mở thiệp** ở mục **Nhạc và hiệu ứng** (mặc định tắt) thì màn mở có ô hỏi tên, khách không bắt buộc ghi. Ghi tên thì thiệp hiện "Thân gửi…" và điền sẵn tên khi trả lời. Tên chỉ nhớ trên máy của khách; cặp đôi chỉ thấy khi khách gửi câu trả lời. Tắt màn mở thì không có ô này.
- Câu trả lời từ link chung nằm ở mục **chưa đối chiếu**, cặp đôi ghép với khách hoặc bỏ ghép.
- **Đã làm (báo tin mới):** số câu trả lời và lời chúc chưa xem hiện ở ảnh đại diện, menu tài khoản, thanh tab, trang Tài khoản và Quản lý thiệp. Bấm Khách mời thì mở đúng thiệp và đúng mục có tin, dòng mới có nhãn **Mới**. Mở mục nào thì mục đó tính là đã xem. Khách sửa câu trả lời thì báo lại; cặp đôi tự ghi giúp khách thì không.
- **Không làm:** thông báo đẩy trên điện thoại; đã làm rồi bỏ ngày 30/12/2026 theo yêu cầu. Cặp đôi xem số tin mới ngay trong Wedora.
- **Chưa làm:** báo qua email.

### 6.6 Tổng quan

- Số người đến từng lễ, tách nhà trai và nhà gái.
- Khách chưa trả lời, lời chúc chờ duyệt, việc nên làm tiếp.
- Xuất Excel.

### 6.7 Cài đặt

- Mời người cùng quản lý: cô dâu, chú rể, người nhà. **Chủ** có toàn quyền; **người cùng quản lý** không xoá được đám cưới và không quản lý thanh toán.
- Đặt mật khẩu cho thiệp; tạm ẩn thiệp; xoá đám cưới và toàn bộ dữ liệu khách.

### 6.8 Quản trị Wedora

- Tìm đám cưới, xem gói và đơn hàng, xử lý thiệp bị báo cáo.
- Nhân viên không xem danh sách khách và số tài khoản, trừ khi cặp đôi đồng ý để được hỗ trợ. Mỗi lần xem đều được ghi lại.
- **Đã làm (menu bốn mục):** **Tổng quan**; **Khách hàng** (Đám cưới, Tài khoản, Studio); **Gói** (Đơn, Các gói, Nhận tiền); **Kho mẫu** (Mẫu thiệp, Nhạc). Trang cùng mục chuyển bằng thanh chọn ở đầu trang. Danh sách chỉ hiện thứ cần để nhận ra từng dòng; chi tiết và nút thao tác nằm trong tấm mở ra khi bấm vào dòng.
- **Đã làm:** Tổng quan xếp việc đang chờ lên đầu (đơn chờ kiểm tra tiền, thiệp bị báo cáo, chưa nhập tài khoản nhận tiền), rồi số liệu và vài thiệp cập nhật gần đây. Trang Đám cưới tìm theo tên, email, đường link kể cả link cũ; lọc trạng thái; xem chi tiết. Không sửa được nội dung thiệp; không gửi tên khách và số tài khoản về trình duyệt. Quyền quản trị là `role: "admin"` trong `app_metadata` của tài khoản Supabase.
- **Đã làm (tài khoản):** trang Tài khoản tìm theo tên không cần dấu hoặc email, lọc quản trị và đang khoá, xem ngày tạo, lần đăng nhập gần nhất và số đám cưới. Khoá, mở khoá, cấp và bỏ quyền quản trị đều hỏi lại trước. Khoá có hiệu lực ngay cả với phiên đang mở, nhưng thiệp đã gửi vẫn mở để khách của họ không bị ảnh hưởng. Không ai tự khoá hay tự bỏ quyền của mình được, và phải bỏ quyền quản trị trước khi khoá, nên luôn còn ít nhất một quản trị.
- **Đã làm (mẫu thiệp):** trang Mẫu thiệp ẩn hoặc hiện mẫu trong kho, chuyển mẫu giữa miễn phí và Trọn vẹn, đổi thứ tự, xem số thiệp đang dùng. Lưu là trang chủ, kho mẫu, trang xem thử và trình sửa đổi theo. Song Hỷ là mẫu của mọi bản nháp mới nên luôn hiện và miễn phí. Ẩn hoặc chuyển sang trả phí không ảnh hưởng thiệp đã xuất bản bằng mẫu đó: vẫn mở và vẫn cập nhật được. Mẫu ẩn vẫn xem thử được bằng link. Hình, tên, phông của mẫu nằm trong code, không sửa ở đây.
- **Đã làm (báo cáo và khoá thiệp):** cuối mỗi thiệp có nút **Báo cáo thiệp này**, khách không cần tài khoản; tối đa 10 báo cáo mỗi ngày từ một địa chỉ mạng, chỉ lưu mã băm. Tổng quan báo số thiệp cần xem, trang Đám cưới lọc được **Bị báo cáo** và **Đang khoá**. Quản trị bỏ qua báo cáo, gỡ thiệp khỏi trang Các cặp đôi, hoặc khoá thiệp kèm lý do. Khoá thì khách không xem và không trả lời được; cặp đôi thấy lý do, vẫn sửa được nội dung nhưng không tự mở khoá được. Quản trị vẫn xem được thiệp đang khoá để duyệt lại. Cặp đôi không được biết ai báo cáo. Khoá thiệp không khoá tài khoản: muốn chặn người đó tạo thiệp mới thì khoá cả tài khoản.
- **Đã làm (xoá tài khoản):** người dùng tự xoá ở trang Tài khoản, quản trị xoá giúp ở trang quản trị. Xoá hết thiệp, ảnh, đường link, câu trả lời của khách rồi mới xoá tài khoản; không hoàn tác được. Tài khoản quản trị phải được bỏ quyền trước.
- **Đã làm (nhạc):** trang Nhạc nghe thử, tải thêm bản MP3 (tối đa 5 MB, bắt buộc ghi nguồn và quyền sử dụng), sửa tên, ẩn hiện, và chọn bản nhạc cho từng mẫu. Ẩn bản nhạc thì thiệp đang dùng vẫn phát. Bản đang có thiệp chọn hoặc đang là nhạc của mẫu thì không xoá được; ba bản có sẵn trong code chỉ ẩn được. Đổi nhạc của mẫu thì mọi thiệp để "Theo mẫu thiệp" đổi theo.
- **Đã làm (gói và đơn):** trang Đơn liệt kê đơn theo trạng thái, tìm theo mã chuyển khoản hoặc email; tiền thu trong tháng nằm ở Tổng quan. Quản trị so sao kê rồi mở gói, huỷ đơn không thấy tiền, hoặc thu hồi gói sau khi tự chuyển trả tiền; mỗi việc đều hỏi lại trước. Bàn giao thiệp Làm hộ từ tài khoản quản trị sang tài khoản khách. Trang Nhận tiền nhập tài khoản ngân hàng và quét thử mã QR. Tặng gói Trọn vẹn ở trang Đám cưới (ghi thành đơn 0đ). Tổng quan báo số đơn chờ kiểm tra tiền.
- **Đã làm (sửa thông tin gói):** trang Các gói sửa tên, câu giới thiệu, giá, bật tắt nhận đăng ký, số thiệp, số ảnh, số khách có link riêng, số tháng lưu và các quyền lợi ghi thêm. Trang chủ, trang đăng ký và giới hạn thật đổi theo ngay. Luôn có đúng ba gói; không muốn bán gói nào thì tắt nhận đăng ký. Gói cao phải đắt hơn và không kém gói thấp. Hạ giới hạn áp dụng cả với thiệp đã mua, nhưng thiệp, ảnh và khách đã có vẫn giữ và thiệp vẫn cập nhật được. Đơn đã tạo giữ giá cũ.
- **Đã làm (studio, đại lý):** trang Studio liệt kê đăng ký theo trạng thái, tìm theo tên, số điện thoại hoặc email; duyệt, từ chối hoặc tạm dừng (có lý do, studio đọc được), mở lại, tặng lượt (ghi thành đơn 0đ). Trang Các gói đặt số lượt, giá và mở bán ba gói lượt; mặc định **chưa bán** cho đến khi quản trị mở. Đơn mua lượt nằm chung trang Đơn. Tổng quan báo số studio chờ duyệt.
- **Đã làm (tự xác nhận tiền qua SePay):** ở trang Nhận tiền, quản trị lưu khoá bí mật của SePay rồi bật hoặc tắt **Tự mở gói khi tiền vào**; mặc định tắt. SePay gọi `/api/sepay` mỗi khi tiền vào, chữ ký HMAC-SHA256 phải đúng. Đủ tiền và đúng mã đơn thì gói tự mở. Dư tiền vẫn mở gói và báo quản trị trả phần dư. Thiếu tiền, không rõ mã, chuyển hai lần, thiệp đã xoá hay đổi gói thì không tự mở, hiện ở **Khoản tiền cần bạn xem** và ở Tổng quan. Khi tắt, tiền vào vẫn được ghi lại và đơn lên mục Chờ kiểm tra. Cách mở gói bằng tay vẫn dùng được. Khoản tiền không có mã WEDORA và không trùng số tiền của đơn nào thì không lưu.

## 7. Gói sử dụng

Tất cả con số là **[Giả định]**.

| | Miễn phí | Trọn vẹn | Làm hộ |
|---|---|---|---|
| Giá, trả một lần | 0đ | 179.000đ | 379.000đ |
| Mẫu | Song Hỷ | Tất cả | Tất cả |
| Số thiệp | 1 | 2 | 5 |
| Ảnh cưới mỗi thiệp | 10 | 50 | 50 |
| Khách có link riêng mỗi thiệp | 50 | 1.000 | 1.000, Wedora nhập hộ |
| Dòng "Tạo bằng Wedora" | Có | Tắt được | Tắt được |
| Thời hạn sau ngày cưới cuối | 6 tháng | 24 tháng | 24 tháng |
| Hỗ trợ | Hướng dẫn sẵn | Zalo | Wedora dựng thiệp, sửa 2 lần |

Bảng trên là mặc định trong `lib/plans.ts`. Tên, giá, giới hạn và quyền lợi đang dùng do quản trị đặt (`plan_settings`).

- **Đã làm (đăng ký gói):** trang **Gói của bạn** (`/nang-cap`): chọn gói, đăng nhập, nhận mã QR có sẵn số tiền và nội dung chuyển khoản, bấm **Tôi đã chuyển khoản**, chờ quản trị kiểm tra rồi gói mở. Khi quản trị bật tự xác nhận tiền, trang tự đổi lúc gói mở, khách không cần bấm gì. Wedora chưa nhập tài khoản nhận tiền thì khách được mời nhắn Zalo kèm mã đơn. Mã QR vẽ ở máy chủ Wedora, không qua dịch vụ ngoài. Nút **Lưu ảnh QR** trên iPhone mở bảng của máy để chọn **Lưu hình ảnh** vào ứng dụng Ảnh (trang web không được tự ghi vào đó); máy khác thì tải ảnh về. Mỗi tài khoản chỉ có một đơn đang mở; giá của đơn giữ nguyên từ lúc đăng ký. Đã mua Trọn vẹn thì lên Làm hộ chỉ trả phần chênh lệch.
- **Gói dùng chung cho mọi thiệp của tài khoản**: mua một lần thì mọi thiệp trong mức của gói đều được hưởng, kể cả dòng "Tạo bằng Wedora" đã ẩn. Xoá một thiệp thì gói còn ở các thiệp khác; xoá thiệp cuối cùng là mất gói, và hộp xoá nói rõ điều này. Chưa xuất bản vẫn mua được.
- **Làm hộ:** khách gửi thông tin qua Zalo; quản trị dựng thiệp trong tài khoản của mình rồi bàn giao. Thiệp, ảnh, link và danh sách khách chuyển hẳn sang tài khoản khách.
- **Thu hồi gói** đưa mọi thiệp của tài khoản về gói trước đó và hiện lại dòng "Tạo bằng Wedora". Thiệp đã xuất bản vẫn mở, nhưng lần cập nhật sau phải theo gói mới; mẫu đang dùng thì vẫn giữ được.
- Tối đa 50 ảnh cưới vì bản nháp ghi cả ảnh mỗi lần lưu: đo trên máy giả lập yếu, 100 ảnh làm khựng khoảng 0,3 giây khi gõ.

- **Số thiệp:** theo gói, mặc định 1, 2 và 5; quản trị đổi ở trang Các gói (1 đến 20). Thiệp đã xuất bản mới tính, bản nháp trên máy không tính. Đủ số thiệp thì không tạo thêm được, được mời nâng gói, và không thiệp cũ nào bị ghi đè. Hạ số thiệp hay thu hồi gói không tắt thiệp đã có. Gói Làm hộ cho 5 thiệp nhưng Wedora dựng hộ một thiệp. Tài khoản quản trị Wedora tạo **không giới hạn**, để làm thiệp mẫu và làm hộ cặp đôi, và xuất bản được **mọi mẫu** mà không cần thanh toán; mọi quy định khác vẫn như tài khoản thường. Máy chủ quyết định theo `app_metadata`, và `open_wedding` trong cơ sở dữ liệu chặn việc tạo trùng. Mất quyền quản trị thì vẫn sửa được các thiệp đã có, chỉ không tạo thêm được.
- **Đã làm (nhiều thiệp):** trang **Quản lý thiệp** (`/quan-ly-thiep`) là bảng trên máy tính và danh sách trên điện thoại: tìm theo tên không cần dấu hoặc theo link, lọc theo trạng thái, sắp xếp, 20 thiệp mỗi trang, tạm ẩn và hiện lại ngay tại chỗ. Bản nháp trên máy là một nhóm riêng. Từ khoá tìm không đưa lên URL vì là tên người thật. Trình sửa mở một thiệp mỗi lúc; chuyển sang thiệp khác thì phần sửa dở được cất trên máy. Trang Khách mời chọn được thiệp cần xem.
- **Đã làm (xoá thiệp):** ở trang Tài khoản, mọi chủ thiệp xoá hẳn được thiệp của mình sau một bước hỏi lại nói rõ mất gì. Xoá cả nội dung, ảnh, đường link, câu trả lời của khách và phần sửa dở trên máy. Không hoàn tác được; đường link cũ trở lại thành link chưa ai dùng.
- **Đã làm (giới hạn khách có link riêng):** theo số khách của gói (mặc định 50 với gói miễn phí, 1.000 với gói trả phí); tài khoản quản trị 1.000.
- Hết hạn mức chỉ chặn **thêm mới**. Thiệp đã gửi không bao giờ bị tắt trước ngày cưới vì lý do gói.
- **Chưa làm (hết thời hạn lưu):** hiện chưa thiệp nào bị tắt theo thời hạn. Khi làm phải báo trước 30 ngày và 7 ngày, cho tải dữ liệu về.
- Mẫu trả phí được dùng thử trong trình sửa; chỉ cần trả tiền khi xuất bản.

### Studio, đại lý

Giá và số lượt là **[Giả định]**: 10 lượt 790.000đ, 30 lượt 1.990.000đ, 100 lượt 4.990.000đ. Quản trị đặt lại trước khi mở bán.

- **Đã làm (đăng ký):** trang `/studio`: đăng nhập Google, điền tên, số điện thoại, khu vực; quản trị duyệt rồi mới thấy giá và mua được. Bị từ chối thì sửa rồi gửi lại được; bị tạm dừng thì không.
- **Đã làm (lượt):** mua trước bằng mã QR như mua gói, SePay tự cộng lượt khi quản trị bật. Mỗi thiệp **mới** trừ một lượt lúc xuất bản thành công và có quyền như gói Trọn vẹn; sửa thiệp đã có không tốn lượt. Lượt không hết hạn, xoá thiệp không hoàn lượt, xoá tài khoản là mất số lượt còn lại. Hết lượt thì chỉ không tạo thêm được.
- Studio không mua gói thường. Thiệp có từ trước khi thành studio giữ gói cũ; muốn dùng mẫu hay số ảnh vượt gói đó thì trừ một lượt.
- **Đã làm (giao thiệp):** thiệp nằm trong tài khoản studio. Studio lấy link nhận thiệp, dùng một lần, hết hạn sau 30 ngày, huỷ được. Cặp đôi mở link, đăng nhập và bấm nhận thì thiệp, ảnh, đường link, danh sách khách chuyển hẳn sang họ; studio không còn xem hay sửa được, chỉ thấy số thiệp đã giao. Tài khoản cặp đôi có quyền như gói Trọn vẹn, kể cả số thiệp. Tài khoản studio khác không nhận được.
- Thu hồi đơn lượt chỉ làm được khi studio còn đủ số lượt của đơn đó. Trả tiền một gói cặp đôi tự mua không hạ quyền của thiệp studio đã làm.

## 8. Tình huống cần xử lý

| Tình huống | Cách xử lý |
|---|---|
| Đổi ngày hoặc địa điểm sau khi đã gửi | Link giữ nguyên, thiệp hiện dòng "Đã cập nhật"; nhắc cặp đôi báo khách đã xác nhận |
| Hoãn hoặc huỷ cưới | Tạm ẩn thiệp và thay bằng một lời nhắn ngắn do cặp đôi viết |
| Khách chuyển tiếp link riêng | Người khác xem được thiệp; cặp đôi tạo lại link mới cho khách đó được |
| Chỉ một bên tổ chức, hoặc hai bên làm chung | Mọi lễ để **Chung**; nhãn bên tự ẩn khi tất cả đều là Chung |
| Cha hoặc mẹ đã mất, hoặc gia đình không nêu tên | Bỏ trống được; tên hiển thị là chữ tự do nên thêm được cách ghi riêng |
| Hai cặp đôi muốn cùng đường link | Gợi ý thêm ngày cưới, ví dụ `minhanh-quochuy-1710` |

## 9. Đo lường

| Câu hỏi | Chỉ số | Mục tiêu [Giả định] |
|---|---|---|
| Có dễ tạo không? | Người bắt đầu sửa và xuất bản được | 30% |
| Có được dùng thật không? | Đám cưới đã xuất bản có từ 10 khách mở thiệp | 60% |
| Khách có trả lời không? | Khách có link riêng và đã xác nhận | 50% |
| Có dễ dùng không? | Thời gian trung vị từ lúc chọn mẫu đến lúc xem được thiệp của mình | Dưới 10 phút |
| Có trả tiền không? | Đám cưới đã xuất bản chuyển sang gói trả phí | 5% |

Thống kê không chứa tên, số điện thoại hay mã link của khách.

## 10. Cần kiểm chứng

| Giả định | Cách kiểm chứng | Nếu sai |
|---|---|---|
| Một thiệp chung cho hai bên là đủ | Hỏi 5–10 cặp đôi: có lễ nào không muốn một số khách nhìn thấy không | Thêm tuỳ chọn ẩn lễ theo khách |
| Wedora dễ dùng và đẹp hơn hẳn | Cho cùng người thử Wedora và ChungDoi, CineLove, Trao Thiệp | Tìm thêm điểm khác biệt trước khi mở bán |
| Cặp đôi chịu nhập danh sách khách | Cho dùng thử với 10 khách thật | Lấy link chung làm trọng tâm |
| 179.000đ và 379.000đ là mức hợp lý | Hỏi số tiền họ đã trả, không hỏi "bạn có sẵn sàng trả" | Đổi giá hoặc quyền lợi |
| Mười hai mẫu là đủ để bắt đầu | Xem người dùng thử có bỏ đi vì thiếu mẫu | Thêm mẫu trước khi mở bán |

Ngoài ra cần luật sư xác nhận về dữ liệu cá nhân và nơi đặt máy chủ trước khi mở rộng rãi.

## 11. Thứ tự phát hành

1. **Bản dùng thử:** kho mẫu, trình sửa, đổi mẫu; dữ liệu lưu trên máy người dùng.
2. **Gửi được thật:** đăng nhập, xuất bản, link chung.
3. **Đủ cho một đám cưới:** khách mời, link riêng, xác nhận tham dự, lời chúc, tổng quan.
4. **Mở bán:** mười mẫu hoàn chỉnh, thanh toán, quản trị, điều khoản và chính sách bảo mật.
