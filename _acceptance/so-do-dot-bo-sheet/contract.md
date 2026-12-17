---
schema_version: 1
feature: Một lệnh đọc được số đo của đợt bỏ Sheet theo từng sàn
slug: so-do-dot-bo-sheet
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [cli]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-17
design_doc: _acceptance/so-do-dot-bo-sheet/design.md
---

# Acceptance Contract: so-do-dot-bo-sheet

## Context

Hàng 20 của lộ trình (mã R3, mốc «Ra mắt» 21/12/2026), lát đầu sau lượt cắt 17/12. Đợt 1 «Bỏ Sheet, gửi link» đo năm tín
hiệu theo từng sàn (`docs/tri-thuc/raw/2026-11-09-mvp-mo-dan/mvp-mo-dan.md`, bảng «Các đợt và ngưỡng»); hôm nay không lệnh
nào đọc chúng. Hàng này thêm `make so-do`: đọc hai tín hiệu có trong máy (căn đã xác nhận trong 14 ngày,
người có việc ≥ 3 ngày ở tuần hai), nói rõ ba tín hiệu chưa đọc được trong máy, theo từng sàn, chỉ đọc. Định nghĩa từng số ở design
doc. Vùng: `tools/so-do/**`, `mk/so-do.mk`, `tests/db/so-do-dot-bo-sheet*.db.test.ts` (giám sát thêm vùng, G-1712-4), hồ sơ này.

Source input: hàng `20` của `docs/plan/lo-trinh.json`, câu bật «Lệnh in đúng số trên dữ liệu mẫu có đáp án, theo từng sàn;
số chỉ là tổng hợp, không có tên hay số điện thoại; lệnh chỉ đọc, không ghi gì vào cơ sở dữ liệu».

## Criteria

**AC-1** — Đúng số theo từng sàn trên dữ liệu mẫu có đáp án
- Given hai sàn mẫu dựng từ đầu với số căn đang bán, lần xác nhận, thành viên và việc theo ngày đã ghi sẵn đáp án; mỗi nguồn (xác nhận căn, việc trên căn, cuộc gọi chủ nhà) có ít nhất một dòng do chính đường ghi thật của sản phẩm tạo ra
- When chạy `make so-do` trên cơ sở dữ liệu ấy với một kỳ cố định
- Then mỗi sàn có đúng một khối, và hai số của khối (căn đang bán / đã xác nhận trong 14 ngày; người có việc ≥ 3 ngày ở tuần hai / thành viên) bằng đáp án, kể cả tỉ lệ phần trăm

**AC-2** — Số của sàn này không lẫn việc của sàn khác
- Given cơ sở dữ liệu của AC-1 và số của sàn A đã đọc
- When thêm lần xác nhận, việc trên căn và cuộc gọi chủ nhà vào sàn B — một phần việc do một người là thành viên của cả A và B làm — rồi chạy lại lệnh
- Then số của sàn A không đổi (kể cả số người có việc của A) và số của sàn B đổi đúng phần vừa thêm

**AC-3** — Đầu ra chỉ là số tổng hợp
- Given dữ liệu mẫu có tên người, email, số điện thoại chủ nhà, mã căn và tên người nhận link
- When chạy lệnh, cả dạng chữ lẫn dạng `JSON=1`
- Then đầu ra chỉ có tên sàn, ngày của kỳ, nhãn số, số và các dòng ghi chú cố định của lệnh; không chuỗi nào trong các tên, email, số điện thoại, mã căn ấy xuất hiện

**AC-4** — Lệnh chỉ đọc
- Given cơ sở dữ liệu của AC-1
- When chạy lệnh
- Then số dòng và băm nội dung của mọi bảng ngoài lược đồ hệ thống trước và sau bằng nhau, và một câu ghi đưa vào chính giao dịch mà lệnh mở (qua hàm lệnh dùng để mở nó) bị Postgres từ chối vì giao dịch chỉ đọc

**AC-5** — Kỳ đo theo ngày giờ Việt Nam
- Given việc nằm sát hai đầu kỳ (23:30 giờ Việt Nam ngày cuối kỳ, 00:30 giờ Việt Nam ngày sau kỳ) và kỳ để trống
- When chạy lệnh với `TU`, `DEN` và chạy không có chúng
- Then việc 23:30 được tính, việc 00:30 hôm sau không; «tuần hai» là 7 ngày cuối của kỳ; kỳ để trống là 14 ngày kết thúc hôm nay giờ Việt Nam; `DEN` trước hôm nay thì dưới dòng căn đã xác nhận có một dòng ghi chú «mẫu số là căn đang bán hôm nay», `DEN` là hôm nay thì không; `TU` sau `DEN` hay ngày sai khuôn thì lệnh dừng với một dòng nói lỗi, không nối cơ sở dữ liệu

**AC-6** — Số không có và mẫu số 0 nói thật
- Given một sàn không có căn hay việc nào trong kỳ
- When chạy lệnh
- Then khối của sàn ấy in 0 cho số đếm và «—» cho tỉ lệ (không «0 %», không «NaN»); hai dòng «Sheet không sửa» và «Khách hỏi → gửi» in «đo ngoài máy», và dòng «Link gửi và đã mở» in «chưa ghi trong máy — chờ ZL-8»; ba dòng ấy không in số

**AC-7** — Một lệnh, không lộ chuỗi nối
- Given không có `DB` và không có `MIGRATE_DATABASE_URL`; chuỗi nối trỏ tới cơ sở dữ liệu không nối được; hoặc `MIGRATE_DATABASE_URL` đúng, mang mật khẩu và tên máy nhận diện
- When chạy `make so-do`
- Then hai ca đầu thoát khác 0 với một dòng nói cách dùng hay không nối được, ca thứ ba thoát 0 và in số; ở cả ba ca, stdout lẫn stderr của `make` không chứa chuỗi nối, mật khẩu hay tên máy chủ

## Coverage

Bỏ quét hình thái bằng kỹ năng — dòng `descope` «bỏ coverage-scan» trong sổ; không gian liệt kê tay dưới đây.

| Trục | Giá trị | AC |
| --- | --- | --- |
| Số đo của đợt 1 | link/đã mở (chưa ghi, chờ ZL-8) · căn xác nhận 14 ngày · người có việc ≥ 3 ngày · Sheet không sửa · hỏi → gửi | AC-1, AC-6 |
| Sàn | một sàn · nhiều sàn · sàn rỗng | AC-1, AC-2, AC-6 |
| Kỳ | có `TU`/`DEN` · để trống · sát đầu kỳ · sai khuôn | AC-5 |
| Đầu ra | chữ · JSON | AC-1, AC-3 |
| Dữ liệu riêng | tên · email · số điện thoại · mã căn · tên người nhận | AC-3 |
| Ghi | đếm dòng · băm · câu ghi bị từ chối | AC-4 |
| Nối | thiếu chuỗi · không nối được | AC-7 |

## Đường đo

- Lệnh in đúng số trên dữ liệu mẫu có đáp án, theo từng sàn · số từ bài `tests/db/so-do-dot-bo-sheet.db.test.ts` so đầu ra với đáp án · AC-1, AC-2
- Số chỉ là tổng hợp, không có tên hay số điện thoại · số từ cùng bài, quét đầu ra theo danh sách chuỗi riêng của dữ liệu mẫu · AC-3
- Lệnh chỉ đọc, không ghi gì vào cơ sở dữ liệu · số từ cùng bài, băm bảng trước/sau và câu ghi bị từ chối · AC-4

## Out of scope

- Trang `/ops`, cờ theo sàn, lưu bản số theo kỳ, vai vận hành riêng ở cơ sở dữ liệu (mã L9).
- Core Web Vitals của người dùng thật (hàng 20a `cwv-nguoi-dung-that`).
- Chấm đạt/không đạt theo ngưỡng: ngưỡng của đợt chưa ký; lệnh chỉ in số.
- Trạng thái căn trong quá khứ: mẫu số «căn đang bán» là lúc chạy lệnh.

## Notes

- Known limits — chọn ở Cổng Bằng chứng 2026-12-17:
  - Ngoài-2: Gõ JSON=0 hoặc JSON=false vẫn ra dạng JSON; muốn dạng chữ thì bỏ cờ JSON đi.
  - Ngoài-4: Bài kiểm chưa chứng minh riêng rằng việc trên căn và cuộc gọi chủ nhà ghi thật đều được tính, nên một nguồn bị bỏ sót sau này có thể không bị bắt.
  - Ngoài-5: Bài kiểm chưa đủ nhạy để bắt việc của người thuộc hai sàn bị tính lẫn sang sàn kia.
- Hỏi-1 (chạm SP-1) ở sổ quyết định: lệnh đọc bằng quyền chủ cơ sở dữ liệu trong giao dịch chỉ đọc, ngoài cửa chung.
