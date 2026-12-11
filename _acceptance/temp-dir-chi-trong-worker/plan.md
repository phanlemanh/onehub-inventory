# temp-dir-chi-trong-worker — kế hoạch

Mã của hàng đã viết trước khi mở hồ sơ (việc phụ C-14, PR #277); hồ sơ đo nó. Không còn task mã nào.

| Task | Files | Verify | Phục vụ | independent |
|---|---|---|---|---|
| T1 — phép xét worker thay biến VITEST (1d2dd3da) | `tests/support/temp-dir.ts` | `node _acceptance/temp-dir-chi-trong-worker/rang/cham.mjs E1` | E1, E2, E3 | false |
| T2 — bài kiểm lệnh con, ca canh, đối chứng dương (1d2dd3da, c181221b) | `tests/temp-dir-ngoai-vitest.test.ts` | `node _acceptance/temp-dir-chi-trong-worker/rang/cham.mjs E1` | E1 | false |
| T3 — dòng wiki/log (a4a1ffba) | `wiki/log/2026-12-10-03-*` | `make ontology` trong bộ kiểm của lượt chấm | — | true |

Đã chạy ở Studio trước lượt chấm: E1, E2, E3 cả hai chiều thoát 0; tsc, eslint, prettier sạch trên tệp đổi.
