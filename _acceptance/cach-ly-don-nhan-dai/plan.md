# Kế hoạch: cach-ly-don-nhan-dai

Hạng T2, nên không có Gate 1.5. Hai task chạy tuần tự. Task 2 cần tên hàm và chuỗi của task 1, nên hai task không độc
lập.

## Task 1 — tệp bài tự dọn và chỉ dọn của mình

- Files: `tests/db/cach-ly-hai-luot.db.test.ts`
- Việc:
  - Thêm `untagged`, `isOwn`, `ownNames`, `dropOwn`; `run()` ghi lại pid của mỗi lượt không nhãn.
  - `afterAll` gọi `dropOwn()`.
  - Nhãn dài của `ten-co-so-nhap` bước 3 và của `nhan-vua-dai` mang dấu `OWN`, dọn trong `finally`.
  - Thêm ca thuần `ten-cua-minh` (ma trận 11 tên).
- Verify: `make lint`, `make typecheck`; ca `ten-cua-minh` chạy được.
- Phục vụ: E1, E2, E3, E4.
- independent: false

## Task 2 — phép đo của hồ sơ

- Files: `_acceptance/cach-ly-don-nhan-dai/rang/chay.sh`, `_acceptance/cach-ly-don-nhan-dai/rang/cong-cu.mjs`
- Việc:
  - Mỗi eval dựng một Postgres dùng-rồi-bỏ.
  - Bản phá tệp bài: `nhan-khong-dau`, `don-rong`, `khong-don`, `dau-khong-chan`.
  - Bộ chạy hỏng: bỏ trần 63, bỏ hai bẫy dọn.
  - Mỗi lần thay phải gặp đúng một chỗ.
- Verify: `bash chay.sh E1`…`E4` thoát 0, chạy trên Mac mini qua khe phụ.
- Phục vụ: E1–E4.
- independent: false
