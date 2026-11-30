---
type: note
title: Chẩn đoán E4 đỏ ở vòng 2
---

# Chẩn đoán E4 đỏ ở vòng 2 (30/11)

- Lượt chấm vòng 2 (workflow `wf_f875155d-aee`, bản `d9d498d1`): `chay.sh E4` thoát 1 lúc ~04:45:30Z.
  Ca `[1440] ve-tay-giu-sau-doi-muc` báo `Error: Connection terminated unexpectedly` (node_modules/pg/lib/client.js:204),
  kèm «1 error was not a part of any test». 5 đạt · 1 hỏng · 13 bỏ qua · 5 không chạy, 3,7 phút.
- Postgres dãy v (`onehub-inventory-db-v`, cổng 5570), nhật ký 04:38–05:00Z:
  - 04:41:54–04:42:06: các dòng `permission denied` và `violates row-level security policy` trên
    `company_fee_schedule_versions` — đúng các ca phá thử của E2/E7/E9-db (chiều đỏ có chủ đích), không phải sự cố.
  - 04:43–04:46: KHÔNG có dòng nào (không FATAL, không «terminating connection», không khởi động lại).
  - 04:52:44 và 04:58:18: mỗi lần sáu dòng `terminating connection due to administrator command`, kèm
    `checkpoint starting: immediate force wait` — chữ ký của `drop database … with (force)` ở teardown các lượt khác,
    SAU lúc E4 đã đỏ.
- Container: khởi động lúc 02:23:07Z, `RestartCount=0`, `OOMKilled=false`; `max_connections=100`; 6 kết nối lúc đọc.
  Số kết nối đúng lúc đỏ: không đọc được (máy không ghi lịch sử `pg_stat_activity`, `log_connections=off`).
- `do-dang-chay/s4.json` của lượt: `duoi_tai: null` (máy không ghi là nghẹt).
- Còn sót bốn cơ sở dữ liệu `dang_nhap_e2e_<pid>` (35786, 41192, 72761, 75003): teardown của các lượt ấy không chạy.
- Lúc đỏ, cùng lúc có `make check`, `npm run build`, `make e2e` và ba lượt Playwright của hồ sơ (E4, E4-ui, E6-ui).
- Suy luận: phía máy chủ không cắt kết nối → chỗ đứt nằm ở đường nối tới cổng 5570 hoặc phía khách; chưa chứng.
  Phép tách: chạy RIÊNG `chay.sh E4` dưới khoá s4 (G-3011-42 duyệt; chẩn đoán, không tính một vòng chấm).
