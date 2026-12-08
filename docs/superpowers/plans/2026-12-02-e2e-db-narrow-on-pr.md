# Kế hoạch — e2e-db-narrow-on-pr

Hồ sơ: `_acceptance/e2e-db-narrow-on-pr/` · Thiết kế: `docs/superpowers/specs/2026-12-02-e2e-db-narrow-on-pr-design.md`

Điều kiện mở: Cổng Phạm vi đã duyệt, Hỏi-1 = có (máy áp bản vá). Lượt chấm chỉ chạy khi phiên điều phối báo máy rảnh.

| Người dùng thấy gì khác                                        | Đụng đâu                                        | Phục vụ tiêu chí                                                                              |
| -------------------------------------------------------------- | ----------------------------------------------- | --------------------------------------------------------------------------------------------- |
| PR chỉ đổi tệp ngoài đầu vào thôi chờ bộ kiểm có cơ sở dữ liệu | `.github/workflows/ci.yml` (áp `ci-yml.patch`)  | AC-1 (danh sách riêng), AC-4 (main vẫn chạy), AC-5 (trần 90), AC-6 (chỉ ba chỗ)               |
| Bài ghim giữ danh sách khớp với những gì bộ kiểm đọc           | `tests/ci-yml-patch.test.ts`                    | AC-1, AC-2 (bảng từng loại tệp), AC-3 (tệp bộ kiểm đọc), AC-4, AC-5, AC-8 (bài cũ giữ nguyên) |
| Có số đo trên bốn PR hôm nay                                   | `_acceptance/e2e-db-narrow-on-pr/rang/` (đã có) | AC-3, AC-6, AC-7 (bốn PR), AC-8                                                               |

## Task 1 — đưa nhánh lên main sau khi PR 164 và 165 đã gộp

- Files: không (git).
- Verify: `git merge-base --is-ancestor <merge của 164> HEAD` và cùng cho 165; `git apply --check _acceptance/e2e-db-narrow-on-pr/ci-yml.patch`.
- Bản vá không áp sạch sau 164 (dòng `KIT_TAG` nằm ngoài ba khúc đổi) → dựng lại bằng `rang/patched.py`, kiểm bằng `rang/same.py`.
- independent: false (đi trước mọi task).

## Task 2 — áp bản vá vào ci.yml

- Files: `.github/workflows/ci.yml`.
- Verify: `git apply _acceptance/e2e-db-narrow-on-pr/ci-yml.patch`; `python3 _acceptance/e2e-db-narrow-on-pr/rang/same.py` xanh và `--pha` đỏ đúng thông điệp.
- Phục vụ: E6.
- independent: false (Task 3 đọc tệp đã vá).

## Task 3 — bài ghim

- Files: `tests/ci-yml-patch.test.ts`.
- Việc: thêm describe «(AC-1)» … «(AC-5)» theo bản nháp; bài trần cũ: thôi buộc trần của `ci.yml` bằng bản vá ci-co-postgres (bản vá vẫn 60), thêm assert trần 90 ở describe «(AC-5)»; ma trận AC-2 tính một lần trong `beforeAll`.
- Verify: `npx vitest run tests/ci-yml-patch.test.ts`; mỗi bài phá đỏ đúng thông điệp ghim; `python3 _acceptance/e2e-db-narrow-on-pr/rang/bai-cu.py` xanh, `--pha` đỏ.
- Phục vụ: E1, E2, E3b, E4, E5, E8, E8b.
- independent: false.

## Task 4 — lệnh đo của hồ sơ trên cây đã vá

- Files: không (chạy).
- Verify: `rang/doc-that.py`, `rang/e7.py` xanh; cờ `--pha` của mỗi lệnh đỏ đúng thông điệp.
- Phục vụ: E3, E7.
- independent: false.

## Task 5 — kiểm của kho

- Verify: `make test`, `make check` (lượt chấm chạy thêm `make build`, `make e2e` theo `feature_loop.suite_keys`, khi máy rảnh).
- Wiki: `make log m="e2e-db skips pull requests that change only files make ci-db does not read; ceiling 90 minutes — PR <số>"`.
