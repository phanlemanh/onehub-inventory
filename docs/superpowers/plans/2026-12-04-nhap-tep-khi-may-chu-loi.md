# Kế hoạch — hàng 11a nhap-tep-khi-may-chu-loi

Hồ sơ: `_acceptance/nhap-tep-khi-may-chu-loi/` (Cổng Phạm vi duyệt 04/12/2026, lối A). Thiết kế:
`docs/superpowers/specs/2026-12-04-nhap-tep-khi-may-chu-loi-design.md`. Bậc T2: không có Cổng 1.5.

Phần mã đã dựng trong bản nháp trình Cổng Phạm vi (bản bấm được cho hai ảnh lối A, lối B); kế hoạch ghi các việc và
việc nào khép AC nào.

| #   | Việc                                                                                                      | Tệp                                        | AC            |
| --- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------ | ------------- |
| 1   | Bài đỏ trước: tám ca jsdom, chạy trên mã cũ cho nhật ký đỏ                                                | `tests/nhap-tep-khi-may-chu-loi.test.tsx`  | AC-1 … AC-6   |
| 2   | Trạng thái danh sách: đang tải · đã có · mất mạng · máy chủ lỗi; chỉ 200 có thân là danh sách mới «đã có» | `src/modules/imports/ui/import-wizard.tsx` | AC-1, AC-2    |
| 3   | Câu lỗi tại chỗ ô chọn (role=alert) + «Thử lại»; nút tắt khi đang tải lại                                 | `import-wizard.tsx`, `copy.ts`             | AC-1, AC-2, 4 |
| 4   | «Áp» khi danh sách hỏng: không ghi, con trỏ tới «Thử lại»                                                 | `import-wizard.tsx`                        | AC-5          |
| 5   | Bài trình duyệt trên Postgres của dãy: Trưởng nhóm thật, 500 → mất mạng → thật, áp và đọc căn trong CSDL  | `tests/e2e-db/nhap-excel.spec.ts`          | AC-1, 2, 3, 5 |
| 6   | Chữ lối A theo lời chủ kho ở Cổng Phạm vi                                                                 | `src/modules/imports/ui/copy.ts`           | AC-1, AC-2    |
| 7   | Chụp ảnh bằng chứng một lần trên commit được chấm (`rang/chay.sh anh`)                                    | `_acceptance/…/evidence/`                  | E3            |

Kiểm trước khi chấm: `make check` xanh; E1 xanh; E2 xanh ở 1024 và 1440.
