# Bản phạm vi đợt dung-thu-1512: ba issue từ buổi dùng thử 15/12

Lấy từ ba issue #325, #326 và #327 của kho, ghi từ buổi chủ kho dùng thử ngày 15/12/2026; nội dung chép ở
`docs/tri-thuc/raw/2026-12-17-dung-thu-15-12/`, tóm ở trang đợt `wiki/dot/dung-thu-1512.md` của gốc tri thức. Chủ kho gõ sáng
17/12: «Kiểm tra và gom issue có báo từ macbook pro để cắt hàng».

Chỉ gồm việc phát triển. Mã theo nhóm: `GN` nút ghi cuộc gọi, `VG` vòng gọi chủ nhà, `MH` khái niệm của mô hình, `DA` dự án chờ khớp, `TC`
thêm căn, `LO` bộ trường theo loại hình, `DD` đất và đường, `DC` địa chỉ, `NN` ngoài phạm vi hiện nay. Cách làm trong issue là
đề xuất của máy, chưa phải lời chốt; mã ghi «hỏi ở Cổng 1» là điều issue để chờ chủ kho.

<!-- <<<PHAM-VI-MA -->

```
dot: dung-thu-1512
dang: chuoi
nguon: wiki/dot/dung-thu-1512.md#859d506e254f439774a61676481ba9d6ca1fbf88

- `GN1` — (#325) đưa căn lên «Đang bán» thì nút «Ghi cuộc gọi» hiện ngay, không phải tải lại trang
- `GN2` — (#325) căn vừa tạo bằng «Thêm căn» cũng vậy: nhãn trạng thái và nút đổi ngay
- `VG1` — (#326) ghi được cuộc gọi ở cả sáu trạng thái; «Đã nói chuyện» và «Không nghe máy» chỉ ghi, không đổi căn
- `VG2` — (#326) kết quả làm đổi căn chỉ có ở trạng thái hợp với nó, và máy chủ cũng từ chối kết quả không hợp
- `VG3` — (#326) lối về «Đang bán» qua cuộc gọi: đã bổ sung thông tin, cọc bể bán lại, chủ bán lại (tên hiển thị: hỏi ở Cổng 1)
- `VG4` — (#326) kết quả «Chủ tạm ngừng» ở căn Đang bán và căn chưa đủ để rao; «Vẫn ngừng» ở căn Tạm ngừng
- `VG5` — (#326) chủ muốn bán lại ở căn Đã bán hay Ngừng hẳn (tự mở lần chào mới hay chỉ ghi lại: hỏi ở Cổng 1)
- `VG6` — (#326) Hôm nay nhắc căn Đã cọc quá N ngày (N: hỏi ở Cổng 1)
- `VG7` — (#326) Hôm nay nhắc căn Tạm ngừng quá N ngày (N: hỏi ở Cổng 1)
- `MH1` — (#327 mục 2) khái niệm dự án chờ khớp của sàn
- `MH2` — (#327 mục 4) khái niệm đất của căn: diện tích đất, diện tích xây dựng, mặt tiền, chiều sâu, hình dạng lô
- `MH3` — (#327 mục 4 và 5) khái niệm đường của dãy và căn: tên đường, loại đường, độ rộng, số mặt thoáng
- `MH4` — (#327 mục 5) khái niệm địa chỉ là một tên gọi của căn, không phải khoá
- `MH5` — (#327 mục 3) bộ trường theo loại hình khai một lần trong mô hình (bộ trường của từng loại: hỏi ở Cổng 1)
- `DA1` — (#327 mục 2) chọn dự án trong danh mục, chưa có thì dùng chữ vừa gõ thành dự án chờ khớp của sàn
- `DA2` — (#327 mục 2) hỏi «Có phải dự án này?» với dự án gần giống; một dự án chỉ có một cách viết trong sàn
- `DA3` — (#327 mục 2) khớp dự án một lần thì mọi căn gắn với nó chuyển theo
- `DA4` — (#327 mục 2) chữ của sàn được giữ làm tên gọi riêng, lần nạp tệp sau tự nhận ra
- `TC1` — (#327 mục 1) một ô tìm «Căn» gõ được mã, tên dự án, tên toà; gợi ý chia nhóm
- `TC2` — (#327 mục 1) chọn xong hiện dòng vị trí dự án, toà hay dãy, căn, kèm nhãn trong danh mục hay chờ khớp
- `TC3` — (#327 mục 1) tạo căn tay theo thứ tự dự án, toà hay dãy, số căn
- `TC4` — (#327 mục 1) bỏ chữ «Mã căn» khỏi màn thêm căn
- `TC5` — (#327 mục 1) vị trí của căn đã khớp thì khoá và nói lý do, kèm gắn sang căn khác và báo sai thông tin
- `TC6` — (#327 mục 1) căn đang có tin của người khác thì nói rõ ai giữ, kèm «Hỏi đầu chủ»
- `TC7` — (#327 mục 1) dán nhiều dòng: dòng chưa ra căn thì hỏi một lần cho cả mẻ về dự án và loại hình
- `LO1` — (#327 mục 3) màn Thêm căn hiện đúng bộ trường của loại hình
- `LO2` — (#327 mục 3) hồ sơ căn hiện đúng bộ trường của loại hình
- `LO3` — (#327 mục 3) máy điền loại hình khi dự án hay dãy đã biết
- `DD1` — (#327 mục 4) nhập và xem diện tích đất, diện tích xây dựng của căn thấp tầng
- `DD2` — (#327 mục 4) nhập và xem mặt tiền, chiều sâu, hình dạng lô
- `DD3` — (#327 mục 4) loại đường, độ rộng, số mặt thoáng: dãy giữ giá trị chung, căn chỉ ghi khi khác
- `DC1` — (#327 mục 5) tìm căn bằng địa chỉ ra đúng căn
- `DC2` — (#327 mục 5) máy suy địa chỉ từ dự án và dãy, người chỉ gõ số nhà
- `DC3` — (#327 mục 5) nạp tệp hiểu cả địa chỉ hai cấp và địa chỉ cũ còn quận, huyện
- `DC4` — (#327 mục 5) trang khách hiện địa chỉ tới mức nào (hỏi chủ kho)
- `NN1` — (#327 quét trường hợp) nhà phố lẻ ngoài dự án
- `NN2` — (#327 quét trường hợp) đất nền ngoài dự án
- `NN3` — (#327 quét trường hợp) đất nền trong dự án
```

<!-- PHAM-VI-MA>>> -->
