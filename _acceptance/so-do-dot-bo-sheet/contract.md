---
schema_version: 1
feature: Một lệnh đọc được số đo của đợt bỏ Sheet theo từng sàn
slug: so-do-dot-bo-sheet
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [cli, db]
status: draft
approved_by:
approved_at:
design_doc: _acceptance/so-do-dot-bo-sheet/design.md
---

# Acceptance Contract: so-do-dot-bo-sheet

## Context

Hàng 20 của lộ trình (mã R3, mốc «Ra mắt» 21/12/2026), lát đầu sau lượt cắt 17/12. Đợt 1 «Bỏ Sheet, gửi link» đo năm tín
hiệu theo từng sàn (`docs/tri-thuc/raw/2026-11-09-mvp-mo-dan/mvp-mo-dan.md`, bảng «Các đợt và ngưỡng»); hôm nay không lệnh
nào đọc chúng. Hàng này thêm `make so-do`: đọc ba tín hiệu có trong máy (link gửi và đã mở, căn đã xác nhận trong 14 ngày,
người có việc ≥ 3 ngày ở tuần hai), nói rõ hai tín hiệu đo ngoài máy, theo từng sàn, chỉ đọc. Định nghĩa từng số ở design
doc. Vùng: `tools/so-do/**`, `mk/so-do.mk`, `tests/db/so-do-dot-bo-sheet*.db.test.ts` (xin thêm), hồ sơ này.

Source input: hàng `20` của `docs/plan/lo-trinh.json`, câu bật «Lệnh in đúng số trên dữ liệu mẫu có đáp án, theo từng sàn;
số chỉ là tổng hợp, không có tên hay số điện thoại; lệnh chỉ đọc, không ghi gì vào cơ sở dữ liệu».

## Criteria

**AC-1** — Đúng số theo từng sàn trên dữ liệu mẫu có đáp án
- Given hai sàn mẫu dựng từ đầu với số link, lần mở, căn đang bán, lần xác nhận, thành viên và việc theo ngày đã ghi sẵn đáp án
- When chạy `make so-do` trên cơ sở dữ liệu ấy với một kỳ cố định
- Then mỗi sàn có đúng một khối, và ba số của khối (link đã gửi / đã mở; căn đang bán / đã xác nhận trong 14 ngày; người có việc ≥ 3 ngày ở tuần hai / thành viên) bằng đáp án, kể cả tỉ lệ phần trăm

**AC-2** — Số của sàn này không lẫn việc của sàn khác
- Given cơ sở dữ liệu của AC-1 và số của sàn A đã đọc
- When thêm link, lần mở, lần xác nhận và việc vào sàn B rồi chạy lại lệnh
- Then số của sàn A không đổi và số của sàn B đổi đúng phần vừa thêm

**AC-3** — Đầu ra chỉ là số tổng hợp
- Given dữ liệu mẫu có tên người, email, số điện thoại chủ nhà, mã căn và tên người nhận link
- When chạy lệnh, cả dạng chữ lẫn dạng `JSON=1`
- Then đầu ra chỉ có tên sàn, ngày của kỳ, nhãn số và số; không chuỗi nào trong các tên, email, số điện thoại, mã căn ấy xuất hiện

**AC-4** — Lệnh chỉ đọc
- Given cơ sở dữ liệu của AC-1
- When chạy lệnh
- Then số dòng và băm nội dung của mọi bảng ngoài lược đồ hệ thống trước và sau bằng nhau, và một câu ghi chạy trong giao dịch của lệnh bị Postgres từ chối vì giao dịch chỉ đọc

**AC-5** — Kỳ đo theo ngày giờ Việt Nam
- Given việc nằm sát hai đầu kỳ (23:30 giờ Việt Nam ngày cuối kỳ, 00:30 giờ Việt Nam ngày sau kỳ) và kỳ để trống
- When chạy lệnh với `TU`, `DEN` và chạy không có chúng
- Then việc 23:30 được tính, việc 00:30 hôm sau không; «tuần hai» là 7 ngày cuối của kỳ; kỳ để trống là 14 ngày kết thúc hôm nay giờ Việt Nam; `TU` sau `DEN` hay ngày sai khuôn thì lệnh dừng với một dòng nói lỗi, không nối cơ sở dữ liệu

**AC-6** — Số không có và mẫu số 0 nói thật
- Given một sàn không có link, căn hay việc nào trong kỳ
- When chạy lệnh
- Then khối của sàn ấy in 0 cho số đếm và «—» cho tỉ lệ (không «0 %», không «NaN»); hai dòng «Sheet không sửa» và «Khách hỏi → gửi» in «đo ngoài máy», không in số

**AC-7** — Một lệnh, không lộ chuỗi nối
- Given không có `DB` và không có `MIGRATE_DATABASE_URL`, hoặc chuỗi nối trỏ tới cơ sở dữ liệu không nối được
- When chạy `make so-do`
- Then lệnh thoát khác 0 với một dòng nói cách dùng hay không nối được; không dòng nào in chuỗi nối, mật khẩu hay tên máy chủ

## Coverage

Bỏ quét hình thái bằng kỹ năng — dòng `descope` «bỏ coverage-scan» trong sổ; không gian liệt kê tay dưới đây.

| Trục | Giá trị | AC |
| --- | --- | --- |
| Số đo của đợt 1 | link/đã mở · căn xác nhận 14 ngày · người có việc ≥ 3 ngày · Sheet không sửa · hỏi → gửi | AC-1, AC-6 |
| Sàn | một sàn · nhiều sàn · sàn rỗng | AC-1, AC-2, AC-6 |
| Kỳ | có `TU`/`DEN` · để trống · sát đầu kỳ · sai khuôn | AC-5 |
| Đầu ra | chữ · JSON | AC-1, AC-3 |
| Dữ liệu riêng | tên · email · số điện thoại · mã căn · tên người nhận | AC-3 |
| Ghi | đếm dòng · băm · câu ghi bị từ chối | AC-4 |
| Nối | thiếu chuỗi · không nối được | AC-7 |

## Đường đo

| Ngưỡng ở `opportunity.md` | Số từ đâu | AC bảo đảm |
| --- | --- | --- |
| Lệnh in đúng số trên dữ liệu mẫu có đáp án, theo từng sàn | bài `tests/db/so-do-dot-bo-sheet.db.test.ts` so đầu ra với đáp án | AC-1, AC-2 |
| Số chỉ là tổng hợp, không có tên hay số điện thoại | cùng bài, quét đầu ra theo danh sách chuỗi riêng của dữ liệu mẫu | AC-3 |
| Lệnh chỉ đọc, không ghi gì vào cơ sở dữ liệu | cùng bài, băm bảng trước/sau và câu ghi bị từ chối | AC-4 |

## Out of scope

- Trang `/ops`, cờ theo sàn, lưu bản số theo kỳ, vai vận hành riêng ở cơ sở dữ liệu (mã L9).
- Core Web Vitals của người dùng thật (hàng 20a `cwv-nguoi-dung-that`).
- Chấm đạt/không đạt theo ngưỡng: ngưỡng của đợt chưa ký; lệnh chỉ in số.
- Trạng thái căn trong quá khứ: mẫu số «căn đang bán» là lúc chạy lệnh.

## Notes

- Hỏi-1 (chạm SP-1) ở sổ quyết định: lệnh đọc bằng quyền chủ cơ sở dữ liệu trong giao dịch chỉ đọc, ngoài cửa chung.
