# Quét lớp: bài *.db.test.ts có ngưỡng thời gian tuyệt đối trên máy CI dùng chung (main 3aab92c6a, 21/12)

Cách quét: grep `performance.now|Date.now|process.hrtime|console.time` trong tests/db/*.db.test.ts, rồi đọc từng phép so.

## Ngưỡng tuyệt đối theo đồng hồ tường (đúng lớp lỗi)

| Tệp:dòng | Đo gì | Ngưỡng | Trạng thái CI |
|---|---|---|---|
| tests/db/nhac-coc-tam-ngung-gia.db.test.ts:128 | trung vị 5 lần readToday, 300 căn Pending/Hold, 5.000 việc + 126k dòng lịch sử chung | < 300 ms | ĐỎ trên #390 (529 ms) và trên main 50788619899 |
| tests/db/ten-du-an-can-cho.db.test.ts:385 | một lần readInventory, 5.000 căn chờ | < 1500 ms | xanh |
| tests/db/bang-hang-that.db.test.ts:418 | một lần readInventory, 5.000 căn | < 1500 ms | xanh |
| tests/db/bang-hang-that.db.test.ts:473 | một lần readInventory 5.000 căn có mã riêng (throw) | < 1500 ms | xanh |
| tests/db/hoan-tac-lan-nhap-lon.db.test.ts:581 | hoàn tác lần nhập 1.600 căn chờ | ≤ 15 s | xanh |

## Ngưỡng tương đối (không thuộc lớp: so hai lần đo trên cùng máy)

- tests/db/khoa-ban-giao.db.test.ts:645 — Execution Time của EXPLAIN ANALYZE sau ≤ 2× trước.
- tests/db/nap-tep-ap-theo-lo.db.test.ts:202 — lô sau < một nửa lô 1.
- tests/db/hoan-tac-lan-nhap-lon.db.test.ts — tỉ lệ trung vị 1600/400.

## Không phải đo tốc độ (loại)

- Hạn và độ tươi theo Date.now: moi-nguoi:344, khoa-ban-giao:68, lich-su-muc-thue-phi:439, dang-nhap:531.
- Đồng hồ chờ hay hết giờ: cach-ly-hai-luot:112/143. Ngày giả: anh-can:454, dong-hop-xoa:47, xoa-du-lieu-khong-sot:67.
