---
schema_version: 1
slug: nap-tep-boi-canh-va-bo-sung
feature: Đầu chủ chốt một lần «Tệp này nói về đâu?» mà máy đã đoán sẵn, và thấy trường chuẩn tệp không có đã được máy bổ sung — ô trống điền kèm nguồn, ô sàn đã ghi chỉ đề xuất sửa
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build        # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Manh Phan
decided_at: 2026-12-22T01:30:23Z     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: NT-D
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng NT-D của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/nap-tep-1.md#eaee72a9c625b1c7d7a6336874d3d3108f8d5fca` — chưa có trang: mã BC1, mã BC2, mã BC3, mã BC4, mã BC5, mã BC6
Mốc: Đưa hàng vào: sàn đưa quỹ hàng vào sản phẩm, lên bản thử rồi bản chính thức để các sàn dùng chính thức — 25/12/2026.

Đầu chủ chốt một lần «Tệp này nói về đâu?» mà máy đã đoán sẵn, và thấy trường chuẩn tệp không có đã được máy bổ sung — ô trống điền kèm nguồn, ô sàn đã ghi chỉ đề xuất sửa

Vì sao: Chủ kho 09/12: «Nhiều thông tin thường bỏ qua nhưng lại rất quan trọng như: Dự án, Phân khu, Bối cảnh chung […] đối với AI thì thông tin này lại rất giá trị để chính xác hơn.»; «Tôi nghĩ nên giúp bổ sung thông tin.»; khi sàn không ghi dự án thì «hệ thống sẽ giúp đề xuất một trường theo chuẩn reso». Ba luật bổ sung: «Đúng ý». Nối tiếp luật 27/11 «tin rao giữ giá trị riêng, Danh bạ chỉ làm giàu» của hàng 3h

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Bước chọn tệp có khối «Tệp này nói về đâu?» (dự án, phân khu, loại hàng, đơn vị giá) máy đoán từ tên tệp, mã căn và danh mục, người chốt một lần, mọi dòng mang bối cảnh ấy; bối cảnh nhớ thành vùng làm việc của sàn (dữ liệu trong cấu hình sàn, khoá sàn, qua bộ kiểm cách ly) và lần sau đoán sẵn; dòng tiêu đề nhóm giữa bảng thành bối cảnh của các dòng dưới, không thành căn; tệp nhiều dự án nhận bối cảnh theo trang hay theo cột; trường chuẩn thiếu được bổ sung theo ba luật: ô trống máy điền kèm nguồn và xoá được, ô sàn đã ghi chỉ đề xuất (dấu cần người), chỉ từ bối cảnh đã chốt, danh mục hay chính tệp; mỗi ô một trong bốn dấu và một nhãn nguồn, nguồn dùng lại nguồn giá trị của tin ở 3h, không có dấu thứ năm» chưa?
- Kết quả nào là SỐNG: [đề xuất] Bước chọn tệp có khối «Tệp này nói về đâu?» (dự án, phân khu, loại hàng, đơn vị giá) máy đoán từ tên tệp, mã căn và danh mục, người chốt một lần, mọi dòng mang bối cảnh ấy; bối cảnh nhớ thành vùng làm việc của sàn (dữ liệu trong cấu hình sàn, khoá sàn, qua bộ kiểm cách ly) và lần sau đoán sẵn; dòng tiêu đề nhóm giữa bảng thành bối cảnh của các dòng dưới, không thành căn; tệp nhiều dự án nhận bối cảnh theo trang hay theo cột; trường chuẩn thiếu được bổ sung theo ba luật: ô trống máy điền kèm nguồn và xoá được, ô sàn đã ghi chỉ đề xuất (dấu cần người), chỉ từ bối cảnh đã chốt, danh mục hay chính tệp; mỗi ô một trong bốn dấu và một nhãn nguồn, nguồn dùng lại nguồn giá trị của tin ở 3h, không có dấu thứ năm
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Bước chọn tệp có khối «Tệp này nói về đâu?» (dự án, phân khu, loại hàng, đơn vị giá) máy đoán từ tên tệp, mã căn và danh mục, người chốt một lần, mọi dòng mang bối cảnh ấy; bối cảnh nhớ thành vùng làm việc của sàn (dữ liệu trong cấu hình sàn, khoá sàn, qua bộ kiểm cách ly) và lần sau đoán sẵn; dòng tiêu đề nhóm giữa bảng thành bối cảnh của các dòng dưới, không thành căn; tệp nhiều dự án nhận bối cảnh theo trang hay theo cột; trường chuẩn thiếu được bổ sung theo ba luật: ô trống máy điền kèm nguồn và xoá được, ô sàn đã ghi chỉ đề xuất (dấu cần người), chỉ từ bối cảnh đã chốt, danh mục hay chính tệp; mỗi ô một trong bốn dấu và một nhãn nguồn, nguồn dùng lại nguồn giá trị của tin ở 3h, không có dấu thứ năm» khi hết timebox
- Timebox: [đề xuất] 2026-12-25 (mốc Đưa hàng vào: sàn đưa quỹ hàng vào sản phẩm, lên bản thử rồi bản chính thức để các sàn dùng chính thức)

## Cổng Đáng

Máy hỏi trong phiên sắp mốc lộ trình của Mac Studio (`local_e0d5d6d8-9fad-4581-b85b-b7f235e21fe3`): «Anh cho ghi «build» cả 30 việc, hay chỉ 7 việc của hai mốc «Bản thử» và «Đưa hàng vào» trước?», kèm bảng 30 việc có NT-D. Chủ kho trả lời lúc 2026-12-22T01:30:23Z: «Build cả 30».
