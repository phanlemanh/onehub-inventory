---
schema_version: 1
feature: "Đầu chủ đưa căn mình giữ lên «Đang bán» và thấy nút «Ghi cuộc gọi» ngay ở chân hồ sơ, không phải tải lại trang"
slug: ghi-cuoc-goi-hien-ngay
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: []
status: machine-cleared
veto_state: mo
veto_opened_at: 2026-12-18T01:40:15Z
approved_by:
approved_at:
design_doc: docs/superpowers/specs/2026-12-18-ghi-cuoc-goi-hien-ngay-design.md
---

# Acceptance Contract: ghi-cuoc-goi-hien-ngay

## Context

Hàng DT-1 của lộ trình (đợt dùng thử 15/12, issue #325). Đầu chủ mở hồ sơ căn mình giữ, bấm «Đưa lên Đang bán». Căn lưu
thành «Đang bán», lưới và nhãn trạng thái đổi theo, nhưng nút «Ghi cuộc gọi» ở chân hồ sơ chỉ hiện sau khi tải lại trang.

Đọc trên `main` b131ec888: hàng 18b đã cho nút ở chân hồ sơ đọc căn như lưới vừa lưu (`CallFooter` bọc căn bằng
`useAsLastSaved`, `src/modules/listings/ui/listing-record.tsx`; hàm ở `listing-details-edit.tsx`). Nút xét «Đang bán»
(`callFooterShown`, `record-parts/call-footer.tsx`) trên căn đã qua lớp ấy, nên theo mã thì ca căn có sẵn đã hết. Chưa
có bài kiểm nào cho đúng tình huống: các bài hiện có đều mở căn đã «Đang bán» sẵn
(`docs/tri-thuc/wiki/dot/dung-thu-1512.md`, mục #325).

Ca căn vừa tạo bằng «Thêm căn» chưa rõ. Khối footer chỉ vẽ nút khi trang có phiên bản của căn (`callable`) và người giữ
là người đang xem; căn vừa tạo có thể chưa có trong dữ liệu trang đọc lúc mở.

Hàng này viết bài kiểm cho cả hai ca TRƯỚC khi sửa. Ca nào đã xanh trên `main` thì giữ bài kiểm làm lưới, không sửa mã
cho ca ấy. Cả hai ca đều xanh trên `main` thì hàng chỉ giữ bài kiểm; #325 đóng sau phiên nghiệm thu trên bản dùng thử.

## Criteria

- AC-1 (cross-layer): Given đầu chủ mở hồ sơ một căn mình giữ, căn đủ điều kiện mà chưa «Đang bán», When bấm «Đưa lên Đang bán» và máy chủ lưu xong, Then nút «Ghi cuộc gọi» hiện ở chân hồ sơ ngay trong lần mở ấy, không tải lại trang, ở cả bốn khổ 360, 414, 1024, 1440; và một ListAgent không giữ căn mở hồ sơ căn ấy sau đó thì không thấy nút gọi (luật hiện của hàng 14 giữ nguyên).
- AC-2 (cross-layer): Given đầu chủ vừa đưa căn lên «Đang bán» như AC-1 hoặc AC-3, chưa tải lại trang, When ghi kết quả «Giữ giá» từ nút ấy, Then máy chủ nhận đúng một lần ghi mang phiên bản máy chủ vừa trả sau khi đưa lên «Đang bán», phiên bản của căn tăng một và không có thông báo xung đột, ở cả bốn khổ; và ở 1440, ghi tiếp «Không nghe máy» thì thêm đúng một dòng cuộc gọi cho căn, lần ghi mang phiên bản đang có.
- AC-3 (cross-layer): Given đầu chủ vừa tạo một căn bằng «Thêm căn» và đang ở hồ sơ của căn ấy, When đưa căn lên «Đang bán», Then nhãn trạng thái đổi thành «Đang bán» và nút «Ghi cuộc gọi» hiện ngay, không tải lại trang.

## Vai × Màn

Hợp đồng không khai màn sản phẩm (`screens: []`): vòng sửa chỗ hồ sơ căn đọc căn như lần lưu cuối, không dựng màn mới và
không đổi ai vào màn nào. Trên Bảng hàng (`inventory`), hồ sơ căn mở bằng `/inventory?record=<căn>`: ListAgent giữ căn mở
được và thấy nút «Ghi cuộc gọi» ngay sau khi đưa căn lên «Đang bán»; ListAgent không giữ căn mở được và không có nút gọi,
như hàng 14, không đổi.

## Đường đo

- Ngưỡng SỐNG của ô cơ hội («có bài kiểm cho đúng tình huống của issue … cùng bài kiểm ấy cho căn vừa tạo bằng «Thêm
  căn»»): số từ bài e2e-db `tests/e2e-db/ghi-cuoc-goi-hien-ngay.spec.ts`, AC-1, AC-2, AC-3 bảo đảm.

## Coverage

- Trục 1 — ca vào «Đang bán»: căn có sẵn chưa «Đang bán» (AC-1, AC-2) · căn vừa tạo bằng «Thêm căn» (AC-2, AC-3). Đủ:
  mỗi ca một bài e2e-db, chạy cả bốn khổ, cả nút lẫn lần ghi.
- Trục 3 — ai mở hồ sơ: người giữ căn thấy nút · ListAgent không giữ căn không thấy (AC-1). Đủ: một ô mỗi ca ở 360 và
  1440, có đối chứng dương là người giữ trong cùng lượt.
- Trục 2 — thứ chân hồ sơ đọc: trạng thái (AC-1, AC-3) · phiên bản (AC-2). Đủ: một bài vitest đổi bản đang lưu so với
  bản tải lúc mở và đọc nút cùng phiên bản lần ghi mang.
- Bỏ quét hình thái: bài toán một chiều, hai ca đã nêu trong issue (sổ `descope`).

## Out of scope

- Các nút khác của hồ sơ đọc bản tải lúc mở trang (lời chào, «Hỏi đầu chủ»): issue chỉ nêu nút gọi; thấy lệch thì ghi
  thành hàng riêng.
- Đổi chữ, vị trí hay luật hiện của nút gọi (hàng 14, 14a giữ nguyên).
- Tái hiện issue trên dữ liệu thật của sàn dùng thử: thuộc phiên nghiệm thu sau khi giao (hồ sơ có ô cơ hội), không
  thuộc lượt chấm; bài kiểm dùng dữ liệu mẫu «[Tên]». Vì thế #325 chỉ đóng sau phiên nghiệm thu.

## Notes

- Thẻ Cổng Bằng chứng: mục đầu tiên là dòng sổ `d-20261218T015816Z-11` — AC-2 đổi sang «Giữ giá» theo quyết định của giám sát (uỷ quyền luật 31), vì ở 360/414/1024 «Không nghe máy» trên bảng kết quả không ghi gì (Hỏi-3 hàng 14).
- Bài kiểm viết trước khi sửa. Ca nào xanh trên `main` thì ghi một dòng sổ, giữ bài làm lưới, không sửa mã cho ca ấy.
- Chỗ sửa chọn sau khi bài kiểm đỏ chỉ ra gốc. Gốc nằm ngoài hai tệp vùng (dữ liệu trang dựng lúc mở, luồng «Thêm
  căn») thì xin giám sát nới vùng trước khi sửa; không vá tạm ở chân hồ sơ.
- Vùng: `src/modules/listings/ui/listing-record.tsx`, `src/modules/listings/ui/record-parts/call-footer.tsx`,
  `tests/ghi-cuoc-goi-hien-ngay*`, `tests/e2e-db/ghi-cuoc-goi-hien-ngay*` (giám sát duyệt thêm 18/12) và hồ sơ.
- Hàng 18d (dãy U) cũng khai `listing-record.tsx`; DT-1 đi trước, 18d gộp `main` sau.
- Ngoài-1 (máy định tuyến 2026-12-18, đề xuất S4 known-limits): Phép đo kiểm tra việc bài kiểm đỏ đúng lý do có thể báo đạt dù một ô đỏ vì lý do khác. Người dùng không thấy gì khác đi: nút gọi vẫn hoạt động như đã kiểm. — `_acceptance/ghi-cuoc-goi-hien-ngay/rang/hai-chieu.mjs`
- Ngoài-3 (máy định tuyến 2026-12-18, đề xuất S4 known-limits): Phép đo có thể cho một ô đạt nhờ thông báo lỗi của ô bên cạnh. Hành vi nút gọi với người dùng không đổi. — `_acceptance/ghi-cuoc-goi-hien-ngay/rang/hai-chieu.mjs`
- Ngoài-4 (máy định tuyến 2026-12-18, đề xuất S4 known-limits): Phép đo có thể báo đạt dù không ô trình duyệt nào chạy nếu bài kiểm hỏng khi nạp. Người dùng không thấy ngay, nhưng lưới kiểm có thể rỗng mà không ai biết. — `_acceptance/ghi-cuoc-goi-hien-ngay/rang/hai-chieu.mjs`
- Ngoài-5 (máy định tuyến 2026-12-18, đề xuất S4 known-limits): Một phép đo chỉ dùng khi hàng có sửa mã hiện không thể báo lỗi. Nhánh này không sửa mã nên người dùng không bị ảnh hưởng. — `_acceptance/ghi-cuoc-goi-hien-ngay/rang/hai-chieu.mjs`
- Ngoài-6 (máy định tuyến 2026-12-18, đề xuất S4 known-limits): Phép đo đối chiếu câu thông báo theo cả bài kiểm chứ không theo từng ô, nên có thể báo đạt khi một ô sai lý do. Người dùng không thấy khác biệt. — `_acceptance/ghi-cuoc-goi-hien-ngay/rang/hai-chieu.mjs`
- Ngoài-7 (máy định tuyến 2026-12-18, đề xuất S4 known-limits): Không có bước nào đếm đủ số ô kiểm so với bảng đã hứa, nên một nhóm ô biến mất vẫn có thể báo đạt. Người dùng không thấy ngay. — `_acceptance/ghi-cuoc-goi-hien-ngay/rang/hai-chieu.mjs`
- Ngoài-8 (máy định tuyến 2026-12-18, đề xuất S4 known-limits): Một phép đo chỉ có tác dụng khi sửa mã nhưng không thể báo lỗi. Hiện không ảnh hưởng người dùng. — `_acceptance/ghi-cuoc-goi-hien-ngay/rang/hai-chieu.mjs`
