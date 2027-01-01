# cach-ly-chia-ba — kế hoạch

| Task | Files | Verify | Phục vụ | independent |
|---|---|---|---|---|
| T1 — lấy đoạn tách ca từ `a50faa942` | `tests/db/cach-ly-ban-mau.db.test.ts` | `bash _acceptance/cach-ly-chia-ba/rang/chay.sh E1` | E1, E2, E4 | false |
| T2 — phép đo và ba lỗi cài vào bản chép | `_acceptance/cach-ly-chia-ba/rang/**` | `bash _acceptance/cach-ly-chia-ba/rang/chay.sh E3` | E1, E2, E3 | false |
| T3 — dòng nhật ký | `wiki/log/` | `make ontology` | — | true |
| T4 — bài hộp thư khách tự tính ngày theo năm hiện tại | `tests/e2e/khach-trang-thai.ts`, `tests/e2e/khach.spec.ts` | `bash _acceptance/cach-ly-chia-ba/rang/chay.sh E5` | E5 | true |
