# Chiều đỏ chỉ trình duyệt mới thấy

Mỗi cách phá dưới đây chạy một lần, trên cây chép ở máy trình duyệt, có `node_modules` thật (`cp -cR`, vì Turbopack bỏ qua đường nối): sửa
đúng chỗ ghi ở cột hai, chạy bài, trả tệp về như cũ. Không cách nào nằm trong nhánh. Các nhóm `khung-that`, `goi-that` của `chay.sh` chỉ
chạy lại bài, không phá. Câu trong ngoặc kép là câu máy in ra. «Chờ chạy» là lời hứa, chưa phải số đo: `chay.sh vua` đỏ khi còn một ô như thế.

Bản đã đo: `src/` của `062778b0d` (không đổi từ `b875892aa`), cộng các bài trình duyệt của `897a38760`.

| Phép | Phá gì, ở đâu | Bài phải đỏ | Câu đỏ thấy được | Chạy lúc nào, trên bản nào |
| --- | --- | --- | --- | --- |
| E2 | `call-mode-rules.ts`, `sheetCall`: gửi thay đổi giá thay vì cuộc gọi | `hom-nay-cuoc-goi`, ca «Active: every outcome» ở 360 | «owner_calls: 0 dòng, Active PriceLowered từ Hôm nay», cần 1, có 0. Ở 1440 ca ấy xanh: khung dựng cuộc gọi bằng `buildCall`, xem dòng dưới | 28/12 06:54 |
| E2 | `call-mode-rules.ts`, `buildCall`: gửi thay đổi giá thay vì cuộc gọi | ca ấy ở 1440 | chờ chạy | chờ chạy |
| E7 | `bottom-sheet.tsx`: bỏ trần cao `max-h-dvh` | `hom-nay-dung-khung-chung`, AC-7 ở 667×375, 844×390 và chữ 200 % | «lower: the sheet stands from -45 to 375», «from -30 to 390». Ca chữ 200 % đỏ vì hết 30 giây, không phải vì câu đo. Ca 360×640 xanh | 28/12 06:56 |
| E7 | `record-pin.ts`: trả mốc 800 cho bề rộng vùng | `hom-nay-dung-khung-chung`, AC-8 ở Bảng hàng: vùng 656, 688, 700, 799 và hai ca cột thứ hai | «locator('[data-slot="call-mode"]') … element(s) not found», 6 trong 11 ca. Bốn ca Hôm nay xanh: Hôm nay không hỏi mốc này | 28/12 06:57 |
| E7 | `call-result.tsx`: bỏ trống `ANSWERS_WRAP`, chữ dài không xuống dòng | `hom-nay-dung-khung-chung`, AC-8, tám ca khung 320 | «words, or a key's letter, out of their button», ví dụ chữ «K» của «Không nghe máy». Ca chữ 200 % xanh, xem dòng dưới | 28/12 06:58 |
| E7 | `call-result.tsx`: `PAIRS` luôn hai cột **và** `ANSWERS_WRAP` bỏ trống | `hom-nay-dung-khung-chung`, AC-7, ca chữ 200 % | chờ chạy | chờ chạy |
