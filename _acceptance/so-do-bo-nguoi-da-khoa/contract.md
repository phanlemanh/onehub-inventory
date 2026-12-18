---
schema_version: 1
feature: Lệnh số đo đợt bỏ Sheet không đếm người đã nghỉ và bị khoá vào mẫu số thành viên, để tỉ lệ người có việc ở sàn từng khoá người không bị kéo thấp
slug: so-do-bo-nguoi-da-khoa
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [cli]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-18
design_doc: _acceptance/so-do-bo-nguoi-da-khoa/design.md
---

# Acceptance Contract: so-do-bo-nguoi-da-khoa

## Context

Hàng 20b của lộ trình (nhóm `ra-mat`), tách từ Cổng Bằng chứng của hàng 20 ngày 17/12 (Ngoài-1, Ngoài-3: «mở hợp đồng
mới»). `make so-do` (`tools/so-do/so-do.mjs`) đếm cả người đã bị khoá vào mẫu số «thành viên» của tỉ lệ «Người có việc
≥ 3 ngày ở tuần hai». Hàng này áp định nghĩa thành viên của phần còn lại của kho (dòng `company_members` chưa khoá,
migration 038), xét lúc hết kỳ, cho cả mẫu số lẫn tử số. Vùng: `tools/so-do/**`, `tests/db/so-do-bo-nguoi-da-khoa*.db.test.ts`,
hồ sơ này; bài của hàng 20 chạy lại, không sửa. Không chạm luật sản phẩm mới: quyền đọc giữ như Hỏi-1 của hàng 20. Một câu chờ chủ kho: Hỏi-1 của hàng này (sổ quyết định) — người bị khoá sau khi kỳ hết có tính cho kỳ ấy không.

Source input: hàng `20b` của `docs/plan/lo-trinh.json`, câu bật «Mẫu số thành viên của lệnh không gồm người đã bị khoá,
theo đúng định nghĩa thành viên đang dùng ở phần khác của kho; một ca kiểm trên dữ liệu mẫu có một người bị khoá cho
đáp án khác khi bỏ điều kiện lọc; các ca kiểm hiện có của hàng 20 vẫn xanh; lệnh vẫn chỉ đọc và chỉ in số tổng hợp».

## Criteria

**AC-1** — Người đã khoá không vào mẫu số, cũng không vào tử số, và chỉ ở sàn đã khoá họ
- Given sàn A có năm thành viên, hai người có việc 3 ngày ở tuần hai, và một trong hai người ấy bị Quản trị sàn khoá bằng chính chức năng khoá của sản phẩm; người ấy cũng là thành viên chưa khoá của sàn B và có việc 3 ngày ở tuần hai tại sàn B
- When chạy `make so-do` với kỳ kết thúc hôm nay
- Then dòng «Người có việc ≥ 3 ngày ở tuần hai» của sàn A là `1 / 4 (25 %)`, khác đáp án đếm thẳng từ dữ liệu khi bỏ điều kiện lọc (`2 / 5`); sàn B đếm người ấy vào cả tử số lẫn mẫu số (`1 / 3`); mẫu số của mỗi sàn bằng số dòng thành viên chưa khoá của sàn ấy; mở khoá người ấy ở sàn A (bằng chức năng mở khoá của sản phẩm) thì sàn A in `2 / 5 (40 %)`, khoá lại thì in lại `1 / 4 (25 %)`

**AC-2** — Kỳ đã qua: người khoá trong kỳ bị bỏ; người khoá sau kỳ theo Hỏi-1
- Given sàn E có hai thành viên từ trước kỳ, một người có việc 3 ngày trong tuần hai của một kỳ đã qua và bị khoá TRƯỚC khi kỳ ấy hết; sàn D có hai thành viên từ trước kỳ, một người có việc 3 ngày trong tuần hai của kỳ ấy và bị khoá SAU khi kỳ ấy hết
- When chạy lệnh với `DEN` là ngày cuối của kỳ đã qua, rồi chạy với kỳ kết thúc hôm nay
- Then sàn E ở kỳ đã qua in `0 / 1 (0 %)`, khác đáp án khi bỏ lọc (`1 / 2`); sàn D ở kỳ đã qua in `1 / 2 (50 %)` theo lối A của Hỏi-1 (`0 / 1 (0 %)` nếu chủ kho chọn lối B); sàn D ở kỳ hôm nay in `0 / 1 (0 %)`

**AC-3** — Ca kiểm của hàng 20 vẫn xanh
- Given bài kiểm của hàng 20 (`tests/db/so-do-dot-bo-sheet.db.test.ts`, `tools/so-do/so-do.test.ts`) không sửa dòng nào
- When chạy hai bài ấy trên mã sau thay đổi
- Then mọi ca của hai bài xanh

**AC-4** — Lệnh vẫn chỉ đọc và chỉ in số tổng hợp
- Given cơ sở dữ liệu của AC-1, có người đã khoá
- When chạy lệnh dạng chữ và dạng `JSON=1`
- Then số dòng và băm nội dung mọi bảng ngoài lược đồ hệ thống trước và sau bằng nhau; đầu ra không chứa tên hay email nào của người trong dữ liệu mẫu, kể cả người đã khoá

## Coverage

Bỏ quét hình thái bằng kỹ năng — dòng `descope` «bỏ coverage-scan» trong sổ; không gian liệt kê tay dưới đây.

| Trục | Giá trị | AC |
| --- | --- | --- |
| Trạng thái người | chưa khoá · khoá trước khi hết kỳ (kỳ hôm nay, kỳ đã qua) · khoá sau khi hết kỳ · khoá rồi mở | AC-1, AC-2 |
| Người nhiều sàn | khoá ở một sàn, còn làm ở sàn kia | AC-1 |
| Vế của tỉ lệ | mẫu số · tử số | AC-1 |
| Kỳ | kết thúc hôm nay · đã qua | AC-1, AC-2 |
| Đường ghi dấu khoá | chức năng khoá và mở khoá của sản phẩm | AC-1, AC-2 |
| Bất biến của hàng 20 | số các sàn không có người khoá · chỉ đọc · chỉ số tổng hợp | AC-3, AC-4 |

## Đường đo

- Mẫu số không gồm người đã khoá · số từ bài `tests/db/so-do-bo-nguoi-da-khoa.db.test.ts`, so đầu ra với đáp án và với đáp án khi bỏ lọc · AC-1, AC-2
- Ca kiểm của hàng 20 vẫn xanh · hai bài của hàng 20 chạy nguyên · AC-3
- Lệnh vẫn chỉ đọc và chỉ in số tổng hợp · băm bảng trước/sau và quét chuỗi riêng trong bài mới · AC-4

## Out of scope

- Lịch sử khoá và mở khoá: lệnh đọc dấu khoá hiện tại; người bị khoá trong kỳ rồi được mở khoá đọc là thành viên của kỳ ấy (dòng `descope` trong sổ).
- Hai mục Known limits của hàng 20 (Ngoài-2 `JSON=0`, Ngoài-4, Ngoài-5): giữ như đã ký.
- Số đo khác của lệnh (căn đã xác nhận, ba dòng không số): không đổi.

## Notes

- Cổng Đáng: chủ kho quyết «Làm 20b ngay» trong chat với giám sát đợt macbook ngày 18/12/2026; chữ `build` trong `opportunity.md` do chủ kho tự ghi ở Cổng Phạm vi.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-18:
  - Ngoài-1: Người bị khoá đúng khoảnh khắc kỳ kết thúc vẫn tính là thành viên của kỳ ấy; chỉ ca kiểm sàn F giữ biên này.
  - Ngoài-2: Tỉ lệ kỳ hôm nay của sàn có người bị khoá trong kỳ chỉ được kiểm ở một sàn mẫu (sàn E).
