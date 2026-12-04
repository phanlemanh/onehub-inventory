# Kế hoạch: clear-lint-warnings

Mã của vòng đã có trên nhánh `chore/lint-warnings` trước khi mở hồ sơ (commit `3ead55c3`, `852612f0`, `6bbd8549`):
vòng dựng hồ sơ nghiệm thu mà cổng trước-gộp đòi. Kế hoạch ghi lại các phần việc ấy để S4 chấm.

| Người dùng thấy gì khác                                    | Đụng đâu                                                                                                                                   | Phục vụ tiêu chí                                            |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------- |
| Lint của kho về 0 cảnh báo, không ai thấy gì khác trên màn | `src/app/(app)/account-menu.tsx`, `src/modules/company-config/ui/layer-screen.tsx`, `src/modules/imports/ui/import-wizard.tsx`, `tests/**` | AC-1 (hết cảnh báo), AC-3 (không gãy), AC-7 (màn giữ khuôn) |
| Câu kiểm chép ô trong bài trình duyệt kiểm đúng ý          | `tests/e2e/sheet.spec.ts`                                                                                                                  | AC-5 (câu kiểm đúng ý)                                      |
| Hai cách tắt cảnh báo chỉ tắt đúng chỗ chúng nêu           | `eslint.config.js`                                                                                                                         | AC-2 (phạm vi tắt luật)                                     |
| Bằng chứng của vòng cũ còn nguyên                          | `_acceptance/*/rang/**` của vòng khác: không đổi                                                                                           | AC-4 (không chạm vòng cũ)                                   |
| Phép đo của vòng biết đỏ                                   | `_acceptance/clear-lint-warnings/rang/`                                                                                                    | AC-6 (phép đo hai chiều)                                    |

## Task 1 — bỏ mã chết và sửa câu kiểm (đã xong)

- Files: ba tệp `src/` và ba tệp `tests/` ở bảng trên.
- Verify: `node _acceptance/clear-lint-warnings/rang/lint-zero.mjs`, `make check`, `npm run build`.
- Phục vụ E1, E3, E3b, E5, E7, E8. `independent: false`.

## Task 2 — hai quy ước trong cấu hình lint (đã xong, chủ kho dán khối của script đối chứng)

- Files: `eslint.config.js`.
- Verify: `node _acceptance/clear-lint-warnings/rang/scope-matrix.mjs`.
- Phục vụ E2. `independent: false`.

## Task 3 — phép đo của hồ sơ (đã xong)

- Files: `_acceptance/clear-lint-warnings/rang/*.mjs`.
- Verify: `node --test _acceptance/clear-lint-warnings/rang/two-way.mjs` (16 ca, mỗi bản phá đỏ với thông điệp ghim).
- Phục vụ E4, E6. `independent: false`.
