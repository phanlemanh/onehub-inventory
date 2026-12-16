---
loai: dot
ma: [GN1, GN2, VG1, VG2, VG3, VG4, VG5, VG6, VG7, KN1, KN2, KN3, KN4, KN5, DA1, DA2, DA3, DA4, TC1, TC2, TC3, TC4, TC5, TC6, TC7, LO1, LO2, LO3, DD1, DD2, DD3, DC1, DC2, DC3, DC4, NN1, NN2, NN3]
nguon: [raw/2026-12-17-dung-thu-15-12/issue-325.md, raw/2026-12-17-dung-thu-15-12/issue-326.md, raw/2026-12-17-dung-thu-15-12/issue-327.md]
cap_nhat: 2026-12-17
---
# Đợt dung-thu-1512: ba issue từ buổi dùng thử 15/12

Ngày 15/12/2026 chủ kho dùng thử bản chạy thử và nêu ba chuyện; phiên lúc ấy ghi thành issue #325, #326 và #327. Sáng 17/12 chủ kho gõ: «Kiểm tra và gom issue có báo từ macbook pro để cắt hàng».

Trong ba issue, điều chủ kho nêu là các vấn đề. Cách làm đi kèm là đề xuất của máy, chưa có lời chốt nào. Mỗi mục «Chờ chủ kho chốt» của issue thành câu hỏi ở Cổng 1 của đúng hàng.

## #325: nút «Ghi cuộc gọi» không hiện ngay (GN)

Đưa căn lên «Đang bán» xong thì nút ở chân hồ sơ không hiện cho tới khi tải lại trang. Trên nhánh chính 34b988261, hàng 18b đã cho chân hồ sơ đọc bản vừa lưu (`useAsLastSaved` ở `src/modules/listings/ui/listing-record.tsx`), nên theo mã thì ca chính đã hết. Chưa có bài kiểm nào cho đúng tình huống: các bài hiện có đều mở căn đã «Đang bán» sẵn. Ca căn vừa tạo bằng «Thêm căn» chưa rõ. Hàng DT-1 viết bài kiểm trước.

## #326: vòng gọi chủ nhà bị đứt (VG)

Hôm nay chỉ ghi được cuộc gọi ở căn «Đang bán», và Hôm nay chỉ nhắc căn «Đang bán» giữ giá lâu. Đọc mã cho thấy điều kiện «Đang bán» nằm ở ba chỗ: nút (`callFooterShown` ở `src/modules/listings/ui/record-parts/call-footer.tsx`), cửa máy chủ (`src/modules/listings/listings-http.ts`) và câu luật `keeper-only` của `ontology/entities/OwnerCall.yaml`. Câu luật ấy nói cơ sở dữ liệu cũng kiểm điều kiện này; thật ra không. Migration 034 chỉ khoá danh sách sáu kết quả, vai và người giữ căn, nên thêm kết quả mới cần migration mới, còn mở cho mọi trạng thái thì không.

Hàng DT-2 mở ghi cuộc gọi ở mọi trạng thái với bộ kết quả hợp lệ theo từng trạng thái. Hàng DT-3 thêm hai lời nhắc ở Hôm nay. Tin chào chưa có mốc «vào trạng thái này từ lúc nào»; mốc ấy phải đọc từ sổ việc của căn hoặc thêm mới.

## #327: thêm căn theo vị trí (KN, DA, TC, LO, DD)

Gốc chung: màn «Thêm căn» coi căn là một chuỗi mã gõ tự do, không phải một vị trí trong cây dự án, phân khu, toà hay dãy, căn. Vì thế căn tạo tay luôn thiếu dự án, và mọi loại hình dùng chung một bộ trường.

Thứ tự: khái niệm trước (DT-4), rồi dự án chờ khớp (DT-5), luồng thêm căn (DT-6), bộ trường theo loại hình (DT-7), đất và đường của thấp tầng (DT-8). Issue viết «đưa khái niệm vào mô hình trước khi NT-G chốt phạm vi»; việc ấy không còn làm được vì NT-G đã duyệt Cổng 1 và sắp chấm. NT-G giữ nguyên phạm vi, và danh mục thấp tầng phải nạp bổ sung sau.

## Mỗi khái niệm một chỗ

- Khái niệm tên đường nằm ở DT-4 (KN3), không lặp ở đợt bo-cuc-bang-hang. Nguồn dữ liệu tên đường và cột Đường của Bảng hàng ở mục chờ BHH1 của đợt ấy.
- Khái niệm bộ trường theo loại hình nằm ở DT-4 (KN5). Áp vào màn thêm căn và hồ sơ ở DT-7. Cột Loại hình, Tầng, Hướng ở hàng 3i. Thẻ loại hình trên Bảng hàng ở mục chờ BHH2.

## Mục chờ

- DTH1: địa chỉ là một tên gọi của căn (DC). Chờ chủ kho chốt trang khách hiện địa chỉ tới mức nào, vì số nhà chạm bất biến SP-3.
- DTH2: nhà phố lẻ và đất nền ngoài dự án (NN1, NN2). Issue ghi không làm ở MVP.
- DTH3: đất nền trong dự án (NN3). Issue xếp sau.
