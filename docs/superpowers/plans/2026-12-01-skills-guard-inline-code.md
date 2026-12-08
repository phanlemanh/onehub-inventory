# Kế hoạch: skills-guard-inline-code

Cổng Phạm vi qua làn máy ở hạng T2 (không câu hỏi chờ người, phản biện 0 P0), cửa phủ quyết mở. Hồ sơ:
`_acceptance/skills-guard-inline-code/`.

| Task                 | Tệp                                                                                    | Kiểm từng task                                                     | Phục vụ       | independent |
| -------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------- | ----------- |
| 1. Đọc mã nội dòng   | `tests/skills-leave-governance.test.ts`                                                | `npx vitest run` tệp ấy: 38 ca đạt; bỏ lượt 2 thì 7 ca nội dòng đỏ | E2–E6         | false       |
| 2. Phép đo của hồ sơ | `rang/lib.mjs`, `inline-shapes.mjs`, `unit-cases.mjs`, `change-set.mjs`, `two-way.mjs` | `node --test rang/two-way.mjs`: 5/5                                | E2, E3, E6–E8 | false       |
| 3. Nhật ký wiki      | `wiki/log/` (qua `make log`)                                                           | `make check` xanh                                                  | E1, E7        | false       |

Thứ tự 1 → 2 → 3: phép đo đọc bài kiểm đã sửa; nhật ký ghi sau cùng. Không task nào độc lập: chạy tuần tự trong phiên.
