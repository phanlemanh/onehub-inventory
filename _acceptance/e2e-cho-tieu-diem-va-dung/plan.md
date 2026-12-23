# Kế hoạch: e2e-cho-tieu-diem-va-dung

1. **Lời chờ trong bốn tệp** — Files: `tests/e2e/sua-tren-o.spec.ts` (hàm `gridHasKeys`, gọi trước Space và ArrowDown
   sau Escape), `tests/e2e/bang-hang-mot-dong-cong-cu-buoc.ts` (hàm `openStatusListByKey`),
   `tests/e2e/bang-hang-mot-dong-cong-cu.spec.ts` (ca AC-9 dùng hàm ấy ở hai chỗ mở bằng phím),
   `tests/e2e-db/dong-hop-xoa.spec.ts` (hàm `toastSettled`, rồi `dungYen` trước phép đo tràn và axe). Verify: eslint,
   prettier, `chay.sh E4` và `E6` xanh. Phục vụ E1–E7. independent: false.
2. **Răng đo** — Files: `rang/cau.mjs`, `kiem-lop.mjs`, `kiem-bo.mjs`, `vung.mjs`, `doi-chieu.mjs`, `ket.mjs`,
   `chay.sh`. Verify: `chay.sh E2 E4 E6 E8` xanh, kèm `--thu` gọi tên đủ (16, 9, 3 lỗi cài); `DOI_CHIEU_LIST=1` liệt đúng
   số khổ của ba ca. Phục vụ E1–E8. independent: false.
3. **Thử phép đo trình duyệt trên máy phụ** — `chay.sh E1 E3 E5 E7` trên Mini M6, lane Postgres cho ca e2e-db: bản cũ
   đỏ đúng thông điệp ghim, bản sửa xanh, đường thường xanh ở mọi khổ. Phục vụ E1, E3, E5, E7. independent: false.
