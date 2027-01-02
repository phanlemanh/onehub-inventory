# Mẫu hành vi

Câu trả lời đóng cho các việc lặp lại, để không phải đoán mỗi lần dựng. Mỗi mục có nguồn trong `decisions.yaml`.

- **Phản hồi theo độ trễ:** Dưới 1 giây không chỉ báo; 1–10 giây có chỉ báo; trên 10 giây có tiến độ và nút huỷ
- **Lưu:** Đảo được thì làm ngay và cho hoàn tác; không đảo được hoặc ra ngoài sàn thì xác nhận
- **Gửi ra ngoài:** Người luôn là người bấm gửi
- **Sửa dữ liệu:** Kiểu `money`, `count`, `text`, `select`, `boolean`, `date` sửa trên ô; còn lại mở hồ sơ cạnh bảng. Ô chỉ mở sửa khi bảng quyền cho vai thao tác và dòng không khoá, từ 768 px; Enter, F2, gõ hay bấm đúp vào sửa; rê lên ô sửa được thì hiện bút chì ở mép phải ô, có chữ gợi ý (máy không rê được: bút trên ô đang chọn — chữ gợi ý và bút trên ô đang chọn là máy chọn, chờ chủ kho veto, VP11 2026-11-28); ô nhập nằm trong ô, một dòng ngay dưới ô đọc lại giá, báo chưa hiểu, hỏi lại khi giá đổi quá 20%; nấc cần thêm thông tin hỏi trong hộp giữa màn; Enter ghi, Tab ghi rồi sang ô kế, bấm ra ngoài ghi như Enter (giá trị chưa hiểu thì khung ở lại; riêng Bảng hàng, ô đang mở mà chưa gõ gì thì bấm ra ngoài đóng ô và không ghi, Enter và Tab giữ như cũ — hàng 3i, chủ kho đồng ý 2026-12-25 ở Cổng Bằng chứng của `bang-hang-du-cot`, Ngoài-1), Esc huỷ (hàng 4; Enter vào sửa, bút chì và bấm ra ngoài là ghi: chủ kho 2026-11-27 «Duyệt cả ba lối A», Cổng Phạm vi VP11 2026-11-28 Hỏi-1)
- **Canh cột:** `money`, `area`, `length`, `count` canh phải; còn lại canh trái
- **Bề rộng cột:** `max(độ dài nhãn, độ dài mẫu của kiểu) × 1ch + đệm hai bên`; cột `text`, `person` thay độ dài mẫu bằng chuỗi dài nhất vùng đang giữ, không quá độ dài đọc của kiểu, hay độ dài đọc riêng mà cột khai (cột «Đầu chủ» của Bảng hàng: 24 thay vì 20), cộng 1ch dư. Cột có nhãn riêng cho từng giá trị thì đo, lọc, sắp và nhóm theo nhãn, ô lọc của nó chỉ hiện số giá trị đã chọn (hàng BH-6). Bảng khai tên thì người dùng kéo được mép phải đầu cột (chuột, bút, ngón tay): khi kéo có vạch dọc ở chỗ mép sẽ dừng, thả ra cột mới đổi, các cột bên trái mép đứng yên; bàn phím đứng ở mép, mũi tên đổi 16 px, Home và End tới mức hẹp nhất, rộng nhất; bấm đúp hay Enter ở mép trả cột ấy về mặc định, «Trả bề rộng cột về mặc định» trong «Hiển thị» trả mọi cột và chỉ hiện khi có cột đã kéo. Số đã kéo nhớ trên máy theo tên bảng, không vào góc nhìn. Cột đã kéo thì không lần kéo cột khác nào làm nó đổi: mép của cột đứng yên dừng trước khi lấn vào cột đứng yên đã kéo, chỗ dư chỉ vào cột cuộn chưa kéo, không có thì để trống sau cột cuối; bảng đang tràn thì không có chỗ dư và không cột nào khác đổi. Cột ghim bên phải dính lề phải khi các cột lấp đầy bảng nên mép kéo là mép trái; các cột không lấp đầy bảng thì nó đứng liền sau các cột khác và mép kéo là mép phải. Hẹp nhất là đủ ô lọc của cột, riêng cột đầu đủ cả nhãn và nút sắp xếp; rộng nhất 640 px; mỗi cột đứng yên không quá 35 % và mọi cột đứng yên không quá 80 % bề ngang bảng, bảng hẹp lại thì giữ mức mà không quên số đã kéo, kể cả khi lúc hẹp người dùng kéo hay trả cột khác: cột bị giữ đứng yên như đang thấy, bảng rộng trở lại thì về số đã kéo. Cột tự rộng hơn một mức thì không bị mức ấy làm hẹp đi. Bảng không khai tên và điện thoại không có mép kéo (hàng BH-5; chủ kho 2026-12-19, Cổng Phạm vi Hỏi-1, Hỏi-2)
- **Mật độ bảng:** Tổng bề rộng tối thiểu vượt vùng nội dung thì dày (`h-8`, `text-sm`), không thì thường (`h-12`, `text-base`)
- **Mở hồ sơ cạnh bảng:** Có địa chỉ riêng; Esc đóng và trả tiêu điểm về dòng cũ; trên điện thoại mở toàn màn; từ 768 px là ngăn nổi bên phải rộng khoảng hai phần năm, từ ngay dưới thanh trên App Shell tới đáy, sát mép phải, nổi trên nội dung (nền lớp nổi, viền trái, bóng), không khoá bảng (quyết định 0024; chủ kho 2026-11-27 «Chốt cả bốn», thay cách hàng 3a đặt ngăn dưới thanh công cụ của vùng); khi ngăn nổi, thanh công cụ của vùng dừng cách ngăn 16 px; khi ngăn mở cạnh lưới, nổi hay ghim, nút của thanh công cụ chỉ còn hình, có tên đọc và chữ gợi ý (ghim: chủ kho 2026-11-27, Cổng Phạm vi khung-luoi-va-ngan-chi-tiet, Hỏi-7), trừ nút trạng thái của Bảng hàng: giữ chữ để biết bảng đang lọc gì, cắt gọn khi hẹp và vẫn đứng trên một dòng — hàng BH-4 — và phần loại hình khi còn chỗ — hàng BHH2); đầu hồ sơ một dòng ở mọi khổ — tên bên trái, góc phải trên Chép đường dẫn, Ghim, Trước, Sau, Đóng, chỉ hình, có tên đọc và chữ gợi ý (chủ kho 2026-11-27 «Chốt một dòng», thay hai dòng của hàng 3e); lưới cao khít màn, đáy cách vùng làm việc 16 px, cột thứ hai không làm trang cuộn thừa (chủ kho 2026-11-27); nút Ghim (khi vùng làm việc từ 800 px) biến ngăn thành cột cạnh bảng, bảng nhường chỗ, vạch chia kéo được 320 px tới ba phần năm, ghim và độ rộng nhớ bằng cookie (hàng 3a, quyết định 0031)
- **Thân hồ sơ căn:** Mỗi điều nói một lần: đầu hồ sơ có mã căn · toà; thân mở bằng trạng thái bên trái, giá bên phải ở mọi khổ, rồi «dự án · loại hình»; thuộc tính căn chỉ ở mục căn. Đủ thông tin thì một dòng có dấu tích; thiếu thì giữ thanh và số, tên phần thiếu bấm được (nhảy tới dòng ấy, mở «Sửa» của mục chứa nó), giá trị thiếu ghi «Chưa có» với chấm cảnh báo trước nhãn. Quá 14 ngày chưa xác nhận với chủ nhà thì thêm dòng cảnh báo. Cột nhãn cố định (96 px trên điện thoại, 112 px từ 768 px); lần chào đang xem ghi «đang xem», lần khác là đường dẫn có mũi tên; lòng hồ sơ dưới 376 px thì mỗi lần hai dòng đều nhau, giá · ngày không cắt, ngày viết dd/mm/yy (hàng 3h; chủ kho 2026-11-27 «Duyệt cả bốn nhóm»; mốc 376 px của lòng hồ sơ ở hàng 1024, chủ kho 2026-12-16, lối a của Hỏi-1, thay mốc 414 px của màn hình ở VP10-3, chủ kho h-103)
- **Chia trang:** Không chia trang: lưới cuộn liền một mạch (bảng cuộn ảo ReUI), tiêu đề đứng yên khi cuộn dọc, cột số dòng và hai cột đầu đứng yên khi cuộn ngang, bảng chỉ có hai cột dữ liệu thì chỉ cột đầu đứng yên để cột thứ hai còn nhường và nhận chỗ khi kéo (hàng BH-7); vùng hẹp có cột «…» thì chỉ cột số dòng và cột đầu đứng yên, và cột số dòng, cột đầu cùng «…» chiếm không quá 70 % bề ngang (cột đầu không hẹp hơn tiêu đề và nút sắp xếp của nó, chữ dài cắt bằng «…»), để cột trượt dưới chúng còn chỗ đọc (hàng 13a, giám sát G-0712-60); chân bảng ghi số dòng (chốt ở Bảng hàng, «đọc như Sheet»)
- **Tiêu điểm:** Hàng và cột dính không che ô đang chọn
- **Đăng nhập:** Dán được mã, cho trình quản lý mật khẩu điền
- **Kênh thông báo:** Lỗi của một ô hay trường báo tại chỗ; kết quả thao tác báo bằng toast, đảo được thì có hoàn tác; sự cố của cả màn báo bằng băng trên màn
- **Giao diện:** Có sáng và tối, mặc định theo thiết bị, người dùng đổi được; cả hai phải đạt kiểm tương phản
- **Điều hướng điện thoại:** Dưới 768 px thanh bên vào ngăn mở từ nút trình đơn ở thanh trên, ngăn có nút × «Đóng»; thanh dưới khít đáy màn giữ Hôm nay, Bảng hàng, Đã gửi khi vai mở chúng, rồi Tài khoản, mỗi mục cao 44 px, ẩn khi hồ sơ hay luồng phủ cả màn và hiện lại khi đóng (decision:navigation-in-frame, decision:way-back); Lưới thành danh sách thẻ (mục «Danh sách thẻ điện thoại»)
- **Ô không sửa được:** Không có quyền thì hiện như chữ thường; tạm khoá thì nói lý do khi rê, khi bấm hay chạm (câu hiện cạnh ô, bấm vẫn chọn ô; bấm chỗ khác, gõ phím hay cuộn thì tắt; hàng 3i, AC-6) và cho trình đọc màn hình, không vẽ ổ khoá vì khoá do trạng thái của dòng, mà dòng đã hiện trạng thái (chủ kho 2026-11-27 «Duyệt cả ba lối A»); riêng ô Tầng khoá theo loại hình (hàng 3i)
- **Hành động nguy hiểm:** Câu xác nhận nói rõ việc sẽ xảy ra, nút mang đúng động từ đó
- **Phím trong lưới:** Bấm ô là chọn ô; mũi tên, Tab, Home, End, Ctrl+Home/End, PageUp/Down đi ô, Shift mở rộng vùng, Esc bỏ vùng; Enter trên ô sửa được mở sửa, trên ô khác mở hồ sơ của dòng, màn không có hồ sơ thì đi xuống; phím cách mở hồ sơ của dòng ở mọi ô, đang sửa thì gõ dấu cách (như Airtable; chủ kho 2026-11-27 «Duyệt cả ba lối A», Cổng Phạm vi VP11 2026-11-28 Hỏi-1, thay luật của hàng 2a và 4); F2 hay gõ mở sửa ô sửa được, đóng khung thì tiêu điểm về ô vừa sửa (hàng 4). Đứng ở nút hay ô nhập của đầu cột, hay ở danh sách lọc nó mở ra, thì phím thuộc về nút hay ô ấy, không chạm ô đang chọn và không mở hồ sơ (hàng BH-6)
- **Phím trong danh sách của ô:** Danh sách ghi ngay khi chọn (trạng thái, điều kiện phí, chọn một, có hay không, cách viết khác, ngăn trạng thái ở điện thoại): gõ hay dán chữ không chọn gì; mũi tên và Tab đi từng dòng; Enter chọn dòng đang đứng, nhưng sau khi gõ thì phải đi một lần trước đã; phím cách chỉ chọn dòng đã đi tới và chỉ khi chưa gõ chữ nào; chuột luôn chọn, rê hay lăn không kéo bàn phím theo; Esc hay bấm ra ngoài thì đóng, không ghi (hàng `go-chu-khong-chon-nham`, chủ kho duyệt phạm vi 2026-12-26)
- **Phím trạng thái Gọi của hồ sơ căn:** Vào Gọi thì tiêu điểm ở nhóm kết quả; H, G, B, K chọn một trong bốn kết quả khi không gõ chữ, bấm lại kết quả đang chọn là bỏ chọn; căn Đang bán có thêm hàng thứ hai, phím 4–6, căn ở trạng thái khác có một hàng kết quả, phím số từ 1, cả hai chỉ khi tiêu điểm ở nhóm kết quả (hàng DT-2 `ghi-cuoc-goi-moi-trang-thai`, chủ kho duyệt kế hoạch 2026-12-19); sau «Đã cọc / bán», 1–3 chọn một trong ba lối khi tiêu điểm còn trong nhóm kết quả; tab «Còn thiếu»: 1–9 chọn lựa chọn của dòng đang đứng, Delete hay Backspace bỏ; Alt+1 «Bao phí», Alt+2 «Không bao phí»; Ctrl+Enter (Cmd+Enter) lưu; Esc rời Gọi, đã gõ thì hỏi «Bỏ thay đổi?» với «Bỏ thay đổi» và «Ở lại»; rời thì tiêu điểm về nút đã mở Gọi. Phím chữ và số không chạy khi đang gõ trong ô (hàng 14a `ghi-cuoc-goi`; chủ kho «Chọn A», «Chọn B» 2026-12-11; phím H G B K của hàng 14)
- **Chỗ lưu và phím lưu của Chủ nhà, Liên hệ:** Phần Chủ nhà mỗi lúc một việc, ghi mới hay sửa; «Thôi» và «Lưu» của cả hai việc ở đầu phần, và lúc ấy không có «Ghi chủ nhà». Enter trong ô, hay Ctrl+Enter (Cmd+Enter), là «Lưu»; Esc là «Thôi», đã gõ thì hỏi «Bỏ thay đổi?»; hai phím ấy không lưu lần sửa căn đang mở và không đóng hồ sơ. Liên hệ mới có đúng một nút ở đáy, «Lưu liên hệ», như Căn mới; Ctrl+Enter (Cmd+Enter) lưu Liên hệ ở cả lúc thêm và lúc sửa (hàng NQ-F `mot-cho-luu-lien-he-va-chu-nha`, chủ kho «Duyệt cả hai» 2026-12-31). Giữ Enter trên một nút của phần Chủ nhà thì chỉ tính một lần: nút nhận tiêu điểm sau đó chờ tới khi phím được thả (hàng NQ-R `giu-phim-chi-tinh-mot-lan`, chủ kho «Duyệt như khuyên» 2027-01-02)
- **Chép vùng:** Ctrl+C (Cmd+C) chép chữ đang hiện của vùng ô, tách tab, không tiêu đề, không cột số dòng
- **Lọc từng cột:** Hàng ô lọc luôn hiện dưới mỗi tiêu đề theo kiểu cột (hàng 2e, không nút bật tắt): chữ chứa không dấu, giá trị chọn nhiều, số theo luật (`<=5`, `2-5`, hoặc, và; giá theo tỷ với tin bán, theo triệu với tin thuê, tính cả hai đầu), ngày theo số ngày đã qua; các ô cộng dồn; luật sai báo ở ô, không lọc. Bộ lọc đang bật hiện ở dải «Đang lọc:» dưới thanh công cụ, mỗi bộ lọc một chip «<Tên cột>: <lời>» bỏ được, «Xoá tất cả» ở cuối; tiêu đề cột đang lọc có dấu phễu nhỏ màu chính; «Xoá tất cả» (và «Xoá lọc» của khung không khớp) xoá ô lọc và trạng thái, giữ nơi đang chọn ở cột thứ hai, góc nhìn, sắp xếp, nhóm, cột ẩn (cột do thẻ loại hình ẩn thì hiện lại); trên Bảng hàng mọi bộ lọc vào đường dẫn tại chỗ (`status=`, `place=`, `filter=<trường>:<giá trị>`), trừ khi đang mở góc nhìn đã lưu, và lọc cột kiểu người không bao giờ vào đường dẫn (hàng VP11-3)
- **Sắp xếp:** Bấm tiêu đề mở menu Tăng dần, Giảm dần, Ghim; một cột một lúc; ô trống luôn cuối; trạng thái theo thứ tự trạng thái
- **Dòng công cụ của bảng:** «Mọi bảng có một kiểu: việc chính của màn đứng ở đầu màn bên phải; trên dòng công cụ của bảng, bên trái là thứ lọc dòng
  (trống khi bảng không có), bên phải là cách xem, luôn theo thứ tự Góc nhìn, Hiển thị, Toàn màn hình. Ẩn hiện cột và nhóm
  dòng chỉ nằm trong «Hiển thị».» (hàng BH-7; chủ kho 2026-12-19)
- **Nhóm dòng:** Màn khai trường được nhóm (hôm nay chỉ Bảng hàng, theo Toà). Bật tắt là ô tích đầu tiên của menu «Hiển
  thị», tích xong menu vẫn mở; dòng nhóm có nút gập, tên, số dòng; số dòng đếm liền qua nhóm. Dòng có ô nhóm trống vào nhóm màn đặt tên (Bảng hàng, hàng DT-9: phân khu, không có thì dự án; tên đứng cùng số dòng ở cột kế, ô nhóm ghi «—»), không đặt được thì «Chưa ghi», cuối cùng. Điện thoại có dạng thẻ giữ
  nút nhóm của hàng công cụ, vì ở đó không có «Hiển thị». (hàng BH-7; chủ kho 2026-12-19, «Thống nhất hết về một nguyên tắc và nằm bên phải»)
- **Ẩn hiện cột:** Mọi bảng: ô tích của từng cột, trừ cột đầu, nằm dưới nhãn «Hiện cột» trong menu «Hiển thị», ở bên phải
  dòng công cụ, ngay trước «Toàn màn hình»; bảng có góc nhìn thì «Hiển thị» đứng sát «Góc nhìn» trong một nhóm viền chung.
  Nút có đủ chữ ở mọi khổ, kể cả điện thoại; chỉ còn biểu tượng khi hồ sơ mở bên cạnh, hay khi đứng chung nhóm với góc
  nhìn ở khổ hẹp; tên đọc được vẫn là «Hiển thị». Bảng kéo được cột có thêm dòng «Trả bề rộng cột về mặc định» ngay sau ô nhóm khi có cột đã kéo (hàng BH-5) (hàng BH-7; chủ kho 2026-12-19, «Thống nhất hết về một nguyên tắc và nằm bên phải»)
- **Toàn màn hình:** Từ 768px: nút «Toàn màn hình» đưa cả trang vào toàn màn, App Shell và đầu màn ẩn, lưới dày; Esc thoát
- **Danh sách thẻ điện thoại:** Dưới 768 px thân vùng Lưới của màn có khai thẻ (Bảng hàng) là danh sách thẻ dùng trọn bề ngang, không khung; từ 768 là bảng. Một hàng công cụ dính dưới thanh trên: số dòng; Lọc (kèm số ô đang lọc), Nhóm theo …, «…» chứa việc của vùng. Ngăn Lọc mở từ đáy: «Sắp theo» trước, rồi ô lọc của từng cột; lọc đang chạy hiện thành chip bỏ được từng cái. Chạm thẻ mở hồ sơ toàn màn; đóng hay lùi giữ chỗ đang cuộn và trả tiêu điểm về thẻ. Không sửa trên thẻ; «…» của từng dòng (khuôn 9e) đứng cuối thẻ (hàng 2b)
- **Lọc nhanh trên dòng công cụ** (thay tên «Lối tắt trạng thái»): Bảng nào lọc nhanh theo một trường thì dùng cùng một
  nút ở đầu dòng, bên trái: nút ghi tên trường, hay giá trị đang lọc trên nền nhạt; danh sách có dòng «Mọi …» rồi từng giá
  trị kèm số dòng. Hôm nay chỉ Bảng hàng khai, theo trạng thái; phần còn lại của dòng cũ (địa chỉ, dải «Đang lọc», điện
  thoại) giữ nguyên chữ và ghi là của trường trạng thái. (hàng BH-7; chủ kho 2026-12-19, «Thống nhất hết về một nguyên tắc và nằm bên phải»)
  Riêng loại hình của Bảng hàng: đủ chỗ thì nút ấy bày thành bốn thẻ, đứng trước nút trạng thái; hẹp thì về đúng nút trên;
  hẹp nữa thì nhường chỗ cho nút trạng thái, loại đang chọn hiện thành chip. Lọc từ hai loại ở chỗ hẹp thì chữ «Nhiều loại
  hình» cắt gọn, tên từng loại đọc ở chip của dải. (hàng BHH2)
- **Lọc nhanh theo loại hình** (Bảng hàng): Bốn thẻ Tất cả, Căn hộ, Nhà phố, Biệt thự là cùng một trạng thái với ô lọc cột
  Loại hình; địa chỉ dùng chữ lọc của cột ấy. Mỗi thẻ ghi số căn ở nơi đang mở dưới các ô lọc khác, thẻ 0 vẫn chọn được. Danh
  sách của nút có «Mọi loại hình» rồi từng loại, có Đất. Thẻ bớt cột Loại hình và cột mà bộ trường của loại ấy không có;
  không thêm cột; cột người dùng tự ẩn giữ ở mọi thẻ; mục «Tất cả hàng» và tải lại trang đưa về ban đầu. Góc nhìn đã lưu
  thắng bộ cột của thẻ. Đang sửa một ô trên bảng mà ô ấy còn hỏi thì bấm thẻ chưa đổi bảng. Điện thoại: một nút trước nút
  trạng thái, vùng chạm 44 px. (hàng BHH2, chủ kho duyệt ở Cổng Phạm vi 2026-12-25)
- **Lọc nhanh theo trạng thái** (Bảng hàng): Cột thứ hai mở Bảng hàng đã lọc `?status=<trạng thái>`; một thứ tự trạng thái cho mọi nơi (thứ tự nhãn). Trên Bảng hàng trạng thái là một nút ở đầu dòng công cụ (thay dải bảy nút của hàng IA-3): nút ghi «Trạng thái», tên trạng thái đang lọc (nền nhạt), hay «Nhiều trạng thái» khi ô lọc cột tích từ hai; danh sách có «Mọi trạng thái» rồi sáu trạng thái theo thứ tự nhãn, mỗi dòng ghi số căn ở nơi đang mở dưới các ô lọc khác, dòng số 0 vẫn chọn được. Chọn một dòng chỉ đổi ô lọc cột Trạng thái và `status=`, giữ nơi, ô lọc khác, cách sắp, góc nhìn; tiêu điểm về lại nút. Một trạng thái do nút nói thì rời dải «Đang lọc»; từ hai trạng thái thì chip vẫn ở dải. Điện thoại: nút đứng chỗ dải cũ, vùng chạm 44 px (hàng BH-4, chủ kho 2026-12-16 «Gọn một nút»)
- **Theo địa lý:** Cột thứ hai của Bảng hàng có mỗi dự án một nhóm (hàng 2d): «Tất cả», phân khu lồng toà, toà; không số. Bấm một nơi chỉ thay lọc Dự án, Toà (danh sách tên khớp trọn: «Park 1» không lấy «Park 10»; chữ gõ tay vẫn chứa chữ), giữ lọc khác; phân khu có căn không toà thì lọc Dự án, Phân khu thay cho Toà (hàng DT-9), còn chữ gõ tay ở cột Phân khu không làm sáng nơi nào; địa chỉ ghi `?place=<nơi>` khi lọc Dự án, Toà lọc ra đúng tập dòng của một nơi, và nơi ấy sáng; giữa hai mục cùng khớp địa chỉ, mục sau sáng
- **Chữ mở trong ô:** Trong Lưới, chữ là đường mở (mã căn) mở hồ sơ bằng một cú bấm; phần còn lại của ô chỉ chọn ô như Sheet; Enter trên ô mã căn đang chọn cũng mở, phím cách mở từ mọi ô (chủ kho 2026-11-27 «Duyệt cả ba lối A», Cổng Phạm vi VP11 2026-11-28 Hỏi-1); chữ mở không là chỗ dừng Tab; đóng hồ sơ thì tiêu điểm về chữ mở, ô của nó là ô đang chọn và phím mũi tên chạy tiếp (phân xử D-1211-19); mã căn là một liên kết thật tới chính trang đang xem cộng căn ấy: bấm thường mở hồ sơ tại chỗ, ⌘/Ctrl-bấm hay bấm giữa mở thẻ mới; ô số thứ tự không có nút mở hồ sơ ở lưới nào — mở bằng chữ mở và phím cách (chủ kho 2026-12-08 15:23 «Bỏ nút «Mở hồ sơ»», 15:26 «Đồng ý», thay nút của hàng VP11-2 Hỏi-2)
- **Hồ sơ đi theo dòng chọn:** Trong Lưới, khi hồ sơ đang mở, chọn một ô của dòng khác (bấm, mũi tên, Home/End, PageUp/Down) thì hồ sơ chuyển sang dòng ấy và địa chỉ đổi tại chỗ, nên Lùi đóng hồ sơ; dòng nhóm, ô khác trên chính dòng đang mở, Tab (đi dọc dòng) và vùng Shift (ô gốc đứng yên) giữ hồ sơ ở lại; đang gõ dở thì hỏi «Bỏ thay đổi?», «Ở lại» trả ô chọn về dòng đang mở; dòng đang mở giữ số thứ tự, tô nền secondary (xanh nhạt, khác nền muted của dòng đã chọn; dòng vừa mở vừa chọn giữ nền dòng mở) với vạch màu chính dày 4 px ở mép trái (chủ kho 2026-12-08 15:32 «Làm dấu rõ hơn»), «Sau» và «Trước» đưa dòng tô và ô chọn theo, cuộn dòng vào vùng nhìn. Chuyển động: hồ sơ mở mờ dần và trượt 8 px từ phải trong 200 ms theo đường cong ReUI, đóng mờ đi trong 150 ms, đổi căn thì khung đứng yên, thân hiện dần 150 ms dịch 8 px theo hướng đi; người tắt chuyển động chỉ thấy mờ; điện thoại chỉ mờ (hàng VP11-2, chủ kho 2026-12-04 «Chọn ô (lối A)» và chuyển động lối A)
- **Chọn dòng cho một việc:** Chỉ lưới mà màn quanh nó xin mới có ô chọn dòng (Bảng hàng, cho «Gửi cho khách», với vai được tạo lần gửi); lưới khác không có. Từ 768 px ô chọn ở cột #: chưa dòng nào chọn thì cột là số thứ tự, rê chuột lên dòng thì số nhường chỗ cho ô chọn, có dòng đã chọn thì mọi dòng hiện ô thay cho số và đầu cột hiện ô thay cho «#» — ô và số không bao giờ cùng hiện, cùng canh giữa một chỗ, cột chỉ rộng vừa số hoặc ô và giữ một bề rộng (chủ kho 08/12, 15:23 «canh giữa thay vị trí của số»); ô ở đầu cột chọn hay bỏ mọi dòng đang hiện, dòng bị lọc ẩn giữ dấu chọn; Shift+bấm chọn một dải dòng đang hiện tính từ dòng chọn trước; Shift+Space chọn dòng của ô đang chọn, Space vẫn mở hồ sơ; bấm ô dữ liệu vẫn chỉ chọn ô; ô chọn không là điểm dừng Tab, tên đọc «Chọn căn <mã>»; dòng đã chọn tô nền muted. Dưới 768 px ô ảnh ở góc trái trên của thẻ là ô chọn, bấm phần còn lại của thẻ vẫn mở hồ sơ. Có dòng chọn thì dải chọn đếm số dòng hiện dưới thanh công cụ; điện thoại có thanh lệnh ngay trên thanh điều hướng của App Shell (hàng 16 gui-link, chủ kho chọn lối C2 ngày 2026-12-08)
- **Bộ nút theo quyền:** Mỗi nút thao tác đi qua `PermittedAction` và hiện theo bảng quyền; không quyền thì không có nút; chỗ đặt và thứ tự ở mục «Bộ nút theo quyền» dưới đây

## Bộ nút theo quyền

Hàng 9e, lựa chọn của chủ kho ở Cổng Phạm vi (2026-11-12). Bảng quyền `ontology/actions.yaml` là nguồn duy nhất: nút hiện
khi vai của phiên có ô cho thao tác của nút (`actionVisibility` cạnh `allowedScope`), màn không so tên vai.

| Nút                                              | Chỗ                       | Máy tính                             | Điện thoại                                        |
| ------------------------------------------------ | ------------------------- | ------------------------------------ | ------------------------------------------------- |
| Thêm thứ chính của màn (thêm căn, thêm liên hệ)  | Đầu màn, cạnh tiêu đề (C) | Một nút chính, chữ «Thêm <danh từ>»  | Cùng chỗ, cùng chữ                                |
| Nút của vùng (việc trên cả vùng)                 | Đầu vùng, bên phải        | Nút phụ trong thanh công cụ của vùng | Cùng chỗ; thanh công cụ xuống dòng khi chật       |
| Thao tác trên một dòng                           | Theo luật «…» dưới đây    | Cột cuối của lưới, ghim bên phải     | Cột cuối của lưới, ghim nên luôn thấy ở mép phải  |
| Đi lại và việc của cả bản ghi trong hồ sơ        | Đầu hồ sơ, góc phải trên  | Trước, Sau, Đóng và «…»; chỉ hình    | Như máy tính, trong hồ sơ toàn màn; vùng bấm 44px |
| Sửa một mục của hồ sơ                            | Đầu mục nó sửa, bên phải  | «Sửa», mỗi mục sửa được một nút      | Cùng chỗ; vùng bấm 44px                           |
| Bước kế với một người (hỏi người giữ căn)        | Đáy hồ sơ, dính (D)       | Đúng một nút, rộng hết hồ sơ         | Cùng chỗ, nút cỡ lớn                              |
| Việc trên một mục của hồ sơ (báo sai thuộc tính) | Đầu mục, bên phải         | Nút phụ không viền                   | Cùng chỗ; vùng bấm 44px                           |

- Toàn màn hình (từ 768px): đầu màn ẩn, nên nút thêm của đầu màn hiện ở thanh công cụ của vùng — một nút, hai chỗ theo
  chế độ, không bao giờ hai nút cùng lúc (giám sát phân xử V-1211-6, chủ kho phê ở Cổng Bằng chứng).
- Đầu hồ sơ một dòng ở mọi khổ (chủ kho 2026-11-27, «Chốt một dòng», trả lời «Chốt đầu chi tiết căn một dòng, nút
  Trước/Sau/Đóng ở góc phải trên?»; thay «Có, mọi khổ» hai dòng của hàng 3e, 2026-11-13): tên bản ghi bên trái, cắt «…» khi
  dài; góc phải trên, cùng dòng: việc của bản ghi, «Chép đường dẫn», «Ghim» (từ 800 px), «Trước», «Sau», «Đóng» ở mép phải.
  Mọi nút ấy chỉ là biểu tượng, có tên cho trình đọc màn hình và cùng chữ ấy làm gợi ý khi rê; vừa 320 px.
- **Chuẩn nút dùng chung** (chủ kho 2026-11-27, «Duyệt cả ba câu»):
  1. «Sửa» đặt ở đầu mục nó sửa, mỗi mục sửa được một nút; đầu hồ sơ chỉ giữ đi lại (Trước, Sau, Đóng) và «…» cho việc của cả
     bản ghi. Thay luật «đầu hồ sơ có nút chính Sửa» của hàng 9e.
  2. Việc bị chặn vì trạng thái (căn đã bán) thì thay nút bằng một dòng chữ nhạt có ổ khoá nói lý do («Căn đã bán, không
     sửa»); không nút mờ, không biến mất im lặng.
  3. Trên điện thoại (dưới 768 px), nút ở đầu hồ sơ, đầu mục và đáy hồ sơ có vùng bấm ít nhất 44 px; máy tính giữ 28 px.
     Câu 1 và 2 trong ngăn chi tiết căn dựng ở hàng 3h; câu 3 là phần khung dùng chung (`RecordPanel`, `SectionHeader`).
- **Luật «…»** (chủ kho 2026-11-27, «Duyệt luật đã sửa»; thay R1 «một nút «…»» của hàng 9e):
  1. Đếm theo tập việc có thể có của chỗ ấy (mọi vai, mọi trạng thái), không đếm theo từng dòng: mọi dòng cùng một hình.
  2. Một hoặc hai việc thường thì hiện thẳng. Từ ba việc, hoặc có việc xoá, thì cả chỗ ấy dùng «…»; việc xoá đứng cuối, chữ
     đỏ, qua hộp xác nhận.
  3. «…» luôn hiện, không chỉ khi rê chuột; tên đọc «Việc với <tên bản ghi>» (ví dụ «Việc với căn 0905»).
     Hệ quả: «Đổi vai» của Thành viên hiện thẳng; hàng công cụ điện thoại của Bảng hàng hiện thẳng «Lưu góc nhìn» thay «…».
- **Mười luật nút** (chủ kho 2026-11-27, Cổng Phạm vi VP10 lát 1, «duyệt», nhận cả mười khuyến nghị; nguyên văn từng câu
  trong «…» chép từ sổ `_acceptance/khung-luoi-va-ngan-chi-tiet/decisions.jsonl` dòng `d-20261127T090502Z-29`):
  1. «mỗi khung nhìn một nút chính, ngăn là khung nhìn riêng». Trong ngăn hồ sơ, nút chính là nút đáy; nút đầu phần là nút
     viền.
  2. «"động từ đúng việc + danh từ", giữ "Mời người"» — chữ của nút thêm.
  3. «nút thêm cuối hàng đầu trang trên điện thoại» (dựng ở lát 3).
  4. «ghi năm chỗ ngoài mô hình vào bản đồ chỗ đặt, thanh chọn nhiều dòng sau MVP»: chân hộp thoại, thông báo có nút,
     trạng thái trống và lỗi, tiêu đề cột, thanh trên.
  5. «nút tắt và đổi chữ "Đang lưu…"» khi đang lưu (đã dựng ở lát 3 cho mọi nút lưu, hàng VP10-3; nút khe của hồ sơ căn đã theo).
  6. «tiêu điểm vào tên căn, chưa phím tắt Trước/Sau» — mở ngăn hồ sơ căn thì tiêu điểm vào tên căn.
  7. «chỉ hình cả khi ngăn ghim, dựng ở lát 1» — nút của thanh công cụ khi ngăn ghim (đã dựng ở lát 1).
  8. «chặn bỏ ghim cột Căn» (sổ ghi «lát 2»; giám sát dời sang lát 3, G-2911-44: đã dựng ở lát 3, hàng VP10-3).
  9. «hai nút lưu xuống hàng riêng» trên điện thoại (sổ ghi «lát 2»; giám sát dời sang lát 3, G-2911-44: đã dựng ở lát 3, hàng VP10-3).
     Hai nút ở hàng ấy cùng họ với hàng công cụ: chữ cùng cỡ, có biểu tượng, nút phụ không khung không nền, nút chính màu
     chính; hiện cao 36 px, vùng bấm 44 px tràn quanh nút (chủ kho 2026-12-13, «Lối 1 gọn, nút 36»).
  10. «nhận nút đóng ở góc vào kho, làm tay» — nút đóng ở góc của hộp thoại và ngăn đáy, đọc «Đóng» (đã dựng ở lát 1).
- **Khung Lưới và thẻ điện thoại** D1, D2, D4 (chủ kho 2026-11-27, phiên BH, «Duyệt cả bốn nhóm»; dựng ở hàng VP10-3, áp
  cho mọi màn Lưới): D1 «một lớp khung thay vì hai», không tiêu đề khung nhìn thấy (trình đọc màn hình vẫn có), «60 dòng»
  chỉ ở chân bảng trên máy tính (thẻ loại hình ghi số căn của từng loại, hàng BHH2), thanh công cụ trái «Nhóm theo Toà», «Cột» (đã thay 2026-12-19, hàng BH-7: bên phải, trong «Hiển thị»), phải nút góc nhìn rồi toàn màn hình chỉ hình có
  chữ gợi ý, lưới cao thêm; D2 thanh cuộn ngang có «rãnh riêng 12px» dưới dòng cuối, mép phải mờ dần khi còn cột; D4 thẻ
  điện thoại bỏ ô xám cho tới khi có ảnh, trạng thái cạnh mã căn, dòng 2 «toà · dự án» hết bề ngang, «vừa 320»; giá ở
  cuối dòng 1 (Hỏi-4) và ô chọn 44 px góc trái trên khi chọn dòng (Hỏi-1), Cổng Phạm vi 2026-12-12.
- **Nút đầu phần trên điện thoại** (chủ kho 2026-11-29, Cổng Phạm vi VP10 lát 2, «duyệt», lối X): dưới 768 px, đầu phần
  có từ hai nút thì mọi nút xuống một hàng dưới tên phần, mỗi nút 44 px; một nút thì giữ cạnh tên. Đếm số nút, không xét
  chữ có vừa hay không.
- **Khuôn hồ sơ căn** (chủ kho 2026-11-29, Cổng Phạm vi VP10 lát 2, «duyệt»): thứ tự mười phần, chỗ của từng hàng và
  luật nút của hồ sơ căn ở `design/patterns/ho-so-can.md`; quyết định 0061.
- Thanh dính đáy hồ sơ (D, hàng 3e, giám sát G-1311-38): chỗ đặt thứ năm, ngoài vùng cuộn của thân, chứa đúng MỘT nút — bước
  kế với một con người («Hỏi đầu chủ» cho người không giữ căn; «Ghi cuộc gọi» của người giữ căn là hàng 14). Không phải thanh
  công cụ. Không có nút thì không có thanh. Căn chưa ai giữ, đã bán hay ngừng hẳn thì chỗ nút là một dòng chữ nhạt nói vì sao
  («Căn chưa có đầu chủ giữ», «Căn đã bán, không hỏi đầu chủ»), không nút mờ (hàng 3h, C2 «Theo luật mới»; câu 2 của chuẩn nút
  dùng chung).
- Hàng 18d (chủ kho duyệt cùng hợp đồng `nhan-can-va-doi-nguoi-giu`, 18/12): căn đang mở chưa ai giữ, với người có
  `claimListing` (Đầu chủ), chỗ nút ở đáy hồ sơ là nút chính «Nhận căn» thay dòng chữ nhạt; bấm là nhận, không hộp xác nhận
  (Trưởng nhóm đổi lại được), lúc gửi nút tắt và đọc «Đang lưu…». Vai khác giữ dòng chữ nhạt. «Đổi người giữ…» là mục của
  «…» đầu hồ sơ, trước «Xoá căn»; hộp của nó luôn bấm được nút gửi (luật `submit-not-disabled`), chọn đúng người đang giữ thì
  hộp nói một dòng dưới ô chọn.
- Nút gửi tin cho người khác chỉ soạn tin rồi mở bảng chia sẻ của máy (`src/lib/share`); máy không có thì chép và báo; không
  lời gọi mạng nào (SP-3).
- Trong mọi «…»: việc thường trước, việc xoá sau cùng, tách bằng một vạch, chữ đỏ. Vai đang xem không có việc nào ở chỗ ấy
  thì không có «…».
- Chữ trên nút là động từ thường kèm danh từ (H1): «Sửa», «Xoá căn», «Xoá liên hệ», «Gộp với liên hệ khác…», «Xoá tên và số
  theo yêu cầu». «Xoá» là gỡ khỏi danh sách và giữ dấu vết ai xoá, lúc nào (quyết định 0016, sửa ngày 2026-11-12).
- Việc xoá luôn qua hộp xác nhận ngắn (X1) của `useChange`: tiêu đề hỏi đúng việc, một câu nói việc sẽ xảy ra, tiêu điểm đầu ở
  nút huỷ, Esc là huỷ, nút xác nhận mang đúng động từ và danh từ; huỷ không gửi gì. Nút xác nhận giữ kiểu
  mặc định: cờ `danger` của `useChange` có sẵn nhưng chưa nơi nào bật (hàng 13a, giám sát G-0712-43). Chữ của nút đỏ và của
  mục đỏ trong «…» nay đạt 4,5:1 (sổ `red-control-words`, màu chờ chủ kho xem ở Cổng Bằng chứng của hàng NQ-A); bật cờ hay
  không là quyết định riêng của chủ kho.
- Ngoại lệ: «Xoá ảnh» của phần «Hình ảnh» làm ngay kèm «Hoàn tác», byte giữ 30 ngày (Hỏi-8 hàng 15).
- Phạm vi «của tôi» trên bản ghi của người khác: ẩn nút (O1). Vai không có ô: không thấy nút. Không có nút mờ.
- Máy chủ trả 403 cho một việc người đã bấm (bảng quyền hay vai vừa đổi): câu riêng «Không đủ quyền làm việc này. Tải lại
  trang để thấy đúng các nút.», khác câu lỗi chung; đóng hộp thì trang làm mới để bộ nút theo bảng quyền mới.
- Mục thanh bên của một màn khai `action` của thao tác mở màn ấy; mục hiện khi và chỉ khi bảng quyền cho thao tác đó.
- Bộ kiểm `tests/bo-nut-kiem.test.ts` (trong `make check`) đỏ khi một nút gửi yêu cầu ghi mà không đứng trong
  `PermittedAction` đúng thao tác, khi khai tên thao tác không có trong bảng, hay khi `src/app` viết cứng tên vai.
- Bảng vai × màn tới cấp nút sinh từ bảng quyền: `design/role-screen-buttons.md`, ngoài git, `make test` sinh lại trước bài kiểm.

## Trường

Mười luật cho mọi ô nhập trong ngăn hồ sơ và trong hộp, để tạo mới, sửa và đọc cùng một khuôn (VP10-4; chủ kho «Nhận» bản
rà khuôn bản nháp và mười luật ngày 2026-11-29, T5 bản sửa, G-2911-112; mở rộng sang trạng thái sửa ngày 2026-12-04, lối
A). Trong ngăn, một dòng nhãn–giá trị là `RecordField` (`src/components/candidate/record-field.tsx`), chỗ duy nhất của T1–T3,
T8, T9. Mỗi luật có một ca đo trên màn đã vẽ — bản nháp ở trang thử, trạng thái sửa ở bản thật — ở 360, 414, 1024 và 1440,
đỏ khi phá luật trên bản sao; tên ca là tên bài trong `tests/e2e/khuon-tao-moi.spec.ts` hay `tests/e2e/sua-ca-ho-so.spec.ts`.

- **T1 — Nhãn theo khung.** Trong ngăn hồ sơ (đọc, nháp, sửa) nhãn đứng bên trái ô, trong một cột cố định thẳng cột nhãn
  của hồ sơ đọc: 96 px dưới 768 px, 112 px từ 768 px. Trong hộp thoại nhãn đứng trên ô. Ca đo: «T1 · nhãn trái thẳng cột»
- **T2 — Bề rộng.** Ô nhập rộng bằng cột giá trị, tức phần còn lại của dòng sau cột nhãn; không ô nào ngắn theo độ dài của
  giá trị mẫu. Ca đo: «T2 · ô rộng bằng cột giá trị»
- **T3 — Chiều cao.** Mọi ô của một khung cao bằng nhau: 36 px từ 768 px, 44 px dưới 768 px; ô chữ, ô chọn và ô có gợi ý
  cùng một chiều cao. Ca đo: «T3 · ô cao bằng nhau»
- **T4 — Trường chỉ đọc.** Trường người không đổi được (Toà, Loại căn, dự án của căn danh mục) hiện như chữ đọc của hồ sơ, không có
  ô nhập, không ô mờ. Ca đo: «T4 · trường chỉ đọc là chữ»
- **T5 — Ô có gợi ý.** Ô có gợi ý trông như mọi ô nhập; danh sách gợi ý là lớp nổi bám ngay dưới ô, ngoài thân ngăn, không
  đẩy dòng dưới xuống; gợi ý theo nhóm có tiêu đề nhóm («Có phải căn này?»). Khối duy nhất: Autocomplete của ReUI
  (`src/components/reui/autocomplete.tsx`, sổ `design/intake/o-co-goi-y.yaml`). Ca đo: «T5 · gợi ý là lớp nổi bám ô»
- **T6 — Thứ tự.** Các dòng có ô theo đúng thứ tự dòng của khuôn hồ sơ đọc (`design/patterns/ho-so-can.md`); sửa hay nháp
  không đổi chỗ một dòng. Ca đo: «T6 · thứ tự như hồ sơ đọc»
- **T7 — Không bắt buộc.** Trường được để trống ghi «Không bắt buộc» bằng một dòng mô tả dưới ô; không đánh dấu sao cho trường
  bắt buộc hay không. Ca đo: «T7 · không bắt buộc không sao»
- **T8 — Lỗi.** Lỗi của một ô đứng ngay dưới ô ấy, thẳng mép trái của cột giá trị; lỗi của cả lần lưu (mất mạng, phiên hết
  hạn) là một dòng ngay trên nút đáy. Chữ đã gõ giữ nguyên. Ca đo: «T8 · lỗi ngay dưới ô»
- **T9 — Khổ 360.** Ở 360 px nhãn vẫn bên trái ô trong cột 96 px, không xuống trên ô. Ca đo: «T9 · 360 giữ nhãn trái»
- **T10 — Số.** Số viết theo vi-VN, phẩy thập phân, ở cả chữ đọc lẫn giá trị trong ô: «110,4 m²», «4,65 tỷ». Ca đo:
  «T10 · số theo vi-VN»

## Một khối, một kiểu

Khối dùng chung trông và chạy như nhau ở mọi màn (hàng NQ-B, `one-block-one-look` trong `decisions.yaml`). Màn cần khác thì
khai một dòng kèm lý do; chỗ lệch chưa sửa là một dòng nợ mang mã hàng sẽ trả. Cả hai nằm ở
`tests/mot-khoi-mot-kieu/declared.ts`; lệch mà không khai thì bộ kiểm đỏ, gọi tên tệp.

- **Đã gõ thì hỏi trước khi bỏ:** đóng, quay lại hay mở thứ khác đè lên một ô đã gõ thì hỏi «Bỏ thay đổi?»; bản nháp căn hỏi
  «Bỏ bản nháp này?». Mới bấm chọn, chưa gõ chữ thì đóng luôn; cuộc gọi đang lưu, hay vừa bị từ chối vì vai, cũng vậy. Lời
  nhắn cho khách đã sửa mà mới chép hay gửi riêng từng căn thì đóng vẫn hỏi.
- **Nút chỉ khoá khi đang bận:** thiếu dữ liệu thì nút vẫn bấm được và nói thiếu gì; khoá vì lý do khác phải khai.
- **Ngày:** ngày cho người đọc viết bằng hàm chung `formatDate`, màn không tự ghép ngày, tháng.
- **Nút đầu màn:** cao 28 px, chỉ có chữ, không biểu tượng.
- **Lời đáp về muộn:** một lần lưu trả lời sau khi người dùng đã rời chỗ ấy thì chỉ đóng, xoá hay ghi lỗi trong ô đã gửi
  nó; ô mở sau giữ nguyên chữ và con trỏ, kết quả vẫn báo bằng toast. Dựng ở `src/components/candidate/late-answer.ts`; bài
  giữ là `owner.test.tsx`, `price.test.tsx` và `page.test.tsx` trong `tests/mot-khoi-mot-kieu/`. Phép quét ô gõ chữ không
  thấy loại lỗi này: ô mới có lưu qua mạng phải có bài riêng.
- **Rời hộp lúc đang lưu mà lần lưu không thành:** lời báo nêu tên thứ vừa lưu, có nút «Mở lại», đứng tới khi bấm, gạt hay rời
  màn. Bấm thì đúng hộp ấy mở ra với mọi thứ lúc bấm lưu, kèm câu lỗi; đang gõ chỗ khác thì hỏi «Bỏ thay đổi?» trước. Không có
  nút khi mở lại cũng không lưu được: thiếu quyền, hết phiên, bản ghi không còn. Chữ chỉ nằm trong bộ nhớ của màn đang mở.
  Dựng ở `src/components/candidate/way-back.ts`.
- **Hộp xác nhận chờ 0,6 giây:** nút làm việc không lấy lại được, kể cả ở hộp xác nhận chung của `useChange`, chỉ nhận cú bấm
  sau khi hộp đã hiện 0,6 giây; «Thôi» nhận ngay, hộp nhập thường nhận «Lưu» ngay. Dựng ở
  `src/components/candidate/own-press.ts`.
- **Hộp «Đã bán», «Đã cho thuê» tránh chỗ vừa chạm:** mở bằng chạm hay chuột thì nút «Đổi trạng thái» không đứng dưới chỗ vừa chạm;
  hộp dời xuống trước, hết chỗ mới dời lên, luôn trọn trong màn. Mở bằng phím thì ở giữa màn. Dựng ở
  `src/components/candidate/away-from-press.ts`.
- **Hộp mới phải khai:** mỗi `FormDialog` khai `box`: giữ chữ khi lưu hỏng (`typed`), nhận câu trả lời (`answer`), hoặc miễn kèm
  lý do. Quên khai thì `tests/hop-hoi/canh.test.ts` đỏ, gọi tên tệp.
- **Chỗ của lời báo có nút «Mở lại»:** trên thanh dưới và chân hồ sơ, tối đa hai cái, dấu × chạm được 44 × 44; hộp mở thì ẩn,
  đóng thì hiện lại. Dựng ở `src/components/templates/notice-regions.tsx`.

Chưa có máy giữ: so mọi thiết lập của khối chung giữa các màn, và kê «Màn cùng khối» khi một hàng chạm khối chung (hàng NQ-D).

## Dựng ở đâu

Mỗi hành vi trên chỉ có một chỗ dựng; màn chỉ khai mình cần gì. Tệp màn (`src/app/**`, `src/modules/*/ui/**`) không nhập thẳng khung hồ sơ, hộp thoại, khung chờ, khối trạng thái, vòng xoay hay toast — `tests/behavior-guard.test.ts` đỏ nếu có.

| Việc                            | Thành phần dùng chung                               | Màn khai                                              |
| ------------------------------- | --------------------------------------------------- | ----------------------------------------------------- |
| Mở hồ sơ cạnh bảng              | `DataRegion` với `record` (khung `RecordPanel`)     | cách dựng tên và nội dung của một dòng                |
| Mở hồ sơ cạnh danh sách khung   | `ListRecord` (cùng khung `RecordPanel`)             | thứ tự các dòng, cách dựng tên và nội dung một dòng   |
| Phản hồi theo độ trễ khi tải    | `DataRegion` với `status="loading"`                 | `onCancel` khi huỷ được                               |
| Lỗi, một phần hỏng              | `DataRegion` với `status="error"` hay `"partial"`   | `onRetry` khi tải lại được; không có thì không có nút |
| Nút làm việc của vùng           | `DataRegion` với `action={{ node, allowed }}`       | người xem có quyền làm việc ấy không                  |
| Sửa dữ liệu                     | `DataRegion` với `editable`, luật `editModeFor`     | vùng có sửa được không                                |
| Sửa trên ô                      | `DataRegion` với `cellEdit` (khung `CellEditor`)    | thao tác của bảng quyền, các trường, trình sửa của ô  |
| Ghi qua cổng và hoàn tác        | `runDoorChange` (`use-change`)                      | lần ghi, lần hoàn tác, câu khi hỏng                   |
| Lưu và hoàn tác                 | `useChange`                                         | động từ, việc sẽ xảy ra, đảo được, ra ngoài sàn       |
| Nút thao tác theo quyền         | `PermittedAction` (cửa `ui` của mô-đun danh tính)   | tên thao tác của bảng quyền, bản ghi có phải của mình |
| Việc trên một dòng              | `DataRegion` với `rowActions` (`RowActions`)        | các việc của dòng, dòng có phải của mình              |
| Việc trong hồ sơ                | `RecordActions` trong `actions` của hồ sơ           | nút chính và các việc còn lại                         |
| Một dòng nhãn–giá trị của hồ sơ | `RecordField` (luật T1–T3, T8, T9 của mục «Trường») | nhãn, dạng (đọc, nháp, sửa), ô, lỗi, không bắt buộc   |
