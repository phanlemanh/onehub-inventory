# Bản phạm vi đợt nap-tep-1: chuẩn hoá ngay lúc nạp tệp, và thấp tầng

Lấy từ phiên thảo luận «chuẩn hoá ngay lúc nạp tệp» ngày 09/12/2026: lời chủ kho ở
`docs/tri-thuc/raw/2026-12-09-nap-tep/loi-chu-kho.md`, giải pháp đã chốt tóm ở trang đợt `wiki/dot/nap-tep-1.md` của gốc tri
thức. Chỉ gồm việc phát triển. Mã theo nhóm: `HD` hình dạng tệp, `GH` ghép cột, `GT` giá trị, `BC` bối cảnh và bổ sung, `AI`
AI đề xuất, `ON` khái niệm mới, `TT` thấp tầng, `DS` để sau.

Ba việc đã ghi «không làm» trong giải pháp nên không vào bản này: đọc qua đường dẫn Google Sheet (đã chốt từ hàng 11), AI tự
điền dữ kiện của căn mà không có nguồn kiểm được, và ghi thẳng không qua xem trước.

<!-- <<<PHAM-VI-MA -->

```
dot: nap-tep-1
dang: chuoi
nguon: wiki/dot/nap-tep-1.md#eaee72a9c625b1c7d7a6336874d3d3108f8d5fca

- `HD1` — đọc mọi trang tính, chọn sẵn trang nhiều căn nhất, hiện tên và số dòng mỗi trang để đổi; trang cùng tiêu đề thì đề xuất gộp
- `HD2` — tìm dòng tiêu đề trong mười dòng đầu, người đổi bằng cách bấm dòng khác ở bản xem nhanh; chữ của ô gộp ở tiêu đề phủ các cột bên dưới
- `HD3` — ô lỗi công thức thành ô trống mang dấu «giữ nguyên — ô lỗi trong tệp», không chặn
- `HD4` — màu tô, chữ gạch ngang và dòng ẩn là dữ liệu: gom dòng theo màu, hỏi một lần nghĩa của mỗi màu, nhớ vào mẫu nhập
- `GH1` — ghép cột hỏi theo chuẩn (lối C): sản phẩm cần biết gì, lấy từ cột nào, kèm giá trị ví dụ; cột còn lại gói trong một dòng
- `GH2` — đoán nghĩa cột theo giá trị: giá, phân khu, ngày, chọn một, có hay không
- `GH3` — cột hỏng tên lấy tên ở trang khác cùng dạng
- `GH4` — cột lõi không có tự thành trường riêng, kiểu do máy đoán, trong rào 20 trường và 30 lựa chọn; phần dư giữ chữ gốc và nói rõ
- `GH5` — một thứ nằm ở nhiều cột (toà, tầng, căn) được ghép lại thành mã căn
- `GH6` — lần sau sàn đổi vài cột: mẫu nhập khớp một phần thì chỉ hỏi cột mới
- `GT1` — gộp biến thể viết (hoa thường, dấu cách thừa, chữ thừa) trước khi hỏi
- `GT2` — hỏi theo nhóm giá trị, một lần cho cả cột, ghi vào từ điển của sàn
- `GT3` — ô nhiều nghĩa: tách phần chuẩn, phần còn lại vào ghi chú của tin; tín hiệu bán đề xuất đổi trạng thái tin với dấu «cần người»
- `GT4` — đơn vị giá: hiểu là tỷ khi phần lớn trong 1–100; giá lệch xa và ô bị Excel đổi thành ngày mang dấu «cần người», không tự chia
- `GT5` — ngày và số viết kiểu Việt: ngày trước tháng, dấu phẩy thập phân
- `GT6` — số điện thoại, địa chỉ lọt vào ô khác: máy dò theo dạng giá trị, gắn dấu «cần người»
- `GT7` — mã căn trùng trong tệp: một căn, hai tin, dấu «cần người» ở xem trước
- `BC1` — khối «Tệp này nói về đâu?»: dự án, phân khu, loại hàng, đơn vị giá do máy đoán, người chốt một lần, mọi dòng mang bối cảnh ấy
- `BC2` — bối cảnh nhớ thành vùng làm việc của sàn trong cấu hình sàn; lần nhập sau đoán sẵn
- `BC3` — dòng tiêu đề nhóm giữa bảng là bối cảnh cho các dòng bên dưới, không phải căn
- `BC4` — nhiều dự án trong một tệp: bối cảnh theo trang hay theo cột
- `BC5` — trường chuẩn tệp không có thì máy bổ sung theo ba luật: ô trống điền kèm nguồn, ô sàn đã ghi chỉ đề xuất, chỉ từ nguồn kiểm được
- `BC6` — mỗi ô một dấu trong bốn dấu đã có và một nhãn nguồn, dùng lại nguồn giá trị của tin, không thêm dấu thứ năm
- `AI1` — AI đề xuất nghĩa cột, nhóm và nghĩa giá trị viết tắt, kiểu trường riêng và cách tách ô nhiều nghĩa khi ba tầng đoán trước không ra
- `AI2` — năm điều kiện của AI: chỉ gửi tên cột và ví dụ đã che dữ liệu người, một lần gọi mỗi tệp, chỉ đề xuất, hỏng thì màn vẫn chạy, chữ trong tệp là dữ liệu; không thêm bước xin đồng ý
- `AI3` — bộ tệp thử bẩn có đáp án, giả theo dạng tệp thật đầu tiên, và bộ kiểm rò rỉ dữ liệu người
- `ON1` — khái niệm của lần nhập vào ontology: vùng làm việc của sàn, bối cảnh lần nhập, nguồn bổ sung
- `ON2` — khái niệm thấp tầng vào lõi sau khi đối chiếu RESO: số tầng, hoàn thiện, vị trí lô, loại hình thấp tầng, ngày nhận hàng
- `ON3` — không mượn tên RESO sai nghĩa: giá gốc hợp đồng không là OriginalListPrice, hoàn thiện không là Furnished
- `TT1` — danh mục có dãy và căn thấp tầng, mã căn dạng dãy-số không có tầng
- `TT2` — Bảng hàng lọc theo phân khu và dãy của thấp tầng
- `TT3` — căn chờ khớp thấp tầng khớp vào danh mục khi danh mục có căn ấy
- `DS1` — nhập lại để cập nhật căn đã có (giá đổi, đã bán)
- `DS2` — cột người phụ trách ghép vào thành viên của sàn
- `DS3` — một dòng ghi nhiều căn
- `DS4` — nhiều bảng trong một trang tính
- `DS5` — tệp .xls cũ
- `DS6` — tải các dòng cần người về bảng tính sửa rồi nạp lại
- `DS7` — bảng không có dòng tiêu đề
```

<!-- PHAM-VI-MA>>> -->

## Sửa đổi

Mỗi dòng một lần đổi phạm vi sau khi bản này chốt; không sửa dòng cũ, chỉ thêm.

- 2026-12-17 — không đổi phạm vi, chỉ đổi chỗ đứng của mã: chủ kho nhận bảng cắt lại mốc «Ra mắt 21/12» («Đồng ý cách
  cắt»). `GT4`–`GT7` ở hàng NT-C, `GT1` và `GT2` ở hàng mới NT-C2, `GT3` ở hàng mới NT-C3. `AI2` chỉ còn ở hàng NT-E: hàng
  NT-K nay mang mã riêng `GA1`–`GA4` của đợt `phat-sinh-1612` (`docs/plan/pham-vi-phat-sinh-1612.md`).
- 2026-12-22 — `AI1` rời hàng NT-J sang mục chờ NTH9: chủ kho ở Cổng Phạm vi của NT-J chọn «Hỏi-1: chỉ từ điển», nên NT-J
  chỉ làm từ điển 46 từ ở ba cột. Phần AI mở lại khi có ít nhất ba tệp thật của ba sàn, sau mốc 25/12.
