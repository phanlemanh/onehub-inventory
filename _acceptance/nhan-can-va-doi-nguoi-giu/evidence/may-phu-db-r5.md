# Vòng 5 — DB làn ntg trên Mini M6 (khe phu)

Kiểm lúc 2026-12-20 11:51Z, từ Studio qua `ssh mini`, kho `/Users/manhpl/dev/onehub-inventory`.

- `make db-up DB_LANE=ntg DB_PORT=5640`: báo trùng tên — container `onehub-inventory-db-ntg` đã chạy sẵn trên mini.
- `docker ps`: `onehub-inventory-db-ntg Up 9 hours 127.0.0.1:5640->5432/tcp` (cùng các DB làn a5u, m6b, m6c, a, l, m6 của dãy khác).
- Tải mini lúc kiểm: load averages 9.98 12.33 10.53 (lần thử NT-C2 của dãy A đang chạy).
- `git cat-file -e d7b5a71c4^{commit}` trên mini: không có. Không cần cho vòng này: theo s4-args (khối máy phụ), chỉ bộ suite
  (`make check`, `npm run build`, `DATABASE_URL= make e2e`) đi máy phụ; lệnh eval, gồm E15 với `GOC_18D=d7b5a71c4`, chạy ở Studio,
  nơi có commit ấy.
