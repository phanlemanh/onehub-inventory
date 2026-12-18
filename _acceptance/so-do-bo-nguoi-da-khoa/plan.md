# Kế hoạch: so-do-bo-nguoi-da-khoa (hàng 20b)

| Người dùng thấy gì khác | Đụng đâu | Phục vụ tiêu chí |
|---|---|---|
| Bài kiểm mới đỏ trên mã cũ (sàn có người khoá in sai), xanh trên mã mới | `tests/db/so-do-bo-nguoi-da-khoa.db.test.ts` | AC-1 (bỏ người khoá), AC-2 (kỳ đã qua), AC-4 (chỉ đọc) |
| Tỉ lệ người có việc thôi đếm người đã khoá ở cả hai vế | `tools/so-do/so-do.mjs` (câu đếm thành viên, phép nối của câu đếm người có việc) | AC-1, AC-2 |
| Bài của hàng 20 chạy nguyên, không sửa | `tests/db/so-do-dot-bo-sheet.db.test.ts`, `tools/so-do/so-do.test.ts` | AC-3 (số cũ giữ nguyên) |

Task 1 — đo đỏ trước: chạy `rang/chay.sh E1`, `E2` trên mã cũ, phải đỏ ở «so-do lech dap an» / «khoa trong ky phai bi bo». Phục vụ E1, E2. independent: false.
Task 2 — sửa hai câu đếm trong `tools/so-do/so-do.mjs`, cập nhật chú thích đầu tệp. Verify: `rang/chay.sh E1..E4`. Phục vụ E1–E4. independent: false.
Task 3 — `make test` trọn trước commit, một dòng wiki log. independent: false.
