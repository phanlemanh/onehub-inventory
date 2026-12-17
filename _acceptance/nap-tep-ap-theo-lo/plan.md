# nap-tep-ap-theo-lo — kế hoạch

Mã của bản sửa đã viết trước khi mở hồ sơ (G-1412-1); hồ sơ đo nó. Không còn task mã nào.

| Task | Files | Verify | Phục vụ | independent |
|---|---|---|---|---|
| T1 — câu tra căn chờ gộp theo lô, luật khớp dùng chung (a410b24a, e1357cf0) | `src/modules/company-config/{server,store}.ts`, `src/modules/imports/store.ts` | `bash _acceptance/nap-tep-ap-theo-lo/rang/chay.sh theo-lo` | E1, E2, E5 | false |
| T2 — ghi trường riêng mới một câu ở lô cuối (a410b24a) | `src/modules/imports/store.ts` | `… chay.sh theo-lo` | E1 | false |
| T3 — bài giống hệt trước (tệp mẫu ghi trên 9f331403), bài hai sàn có nạp tệp tới Áp, căn chờ đã ngừng; bài 1.000 dòng thêm trường mới thứ hai, mốc lô 1 | `tests/db/nap-tep-ap-giong-truoc.db.test.ts`, `tests/db/nap-tep-ap-theo-lo.db.test.ts`, `tests/fixtures/nhap-excel/ap-giong-truoc.json` | `… chay.sh giong-truoc`, `… chay.sh hai-san`, `… chay.sh tra-tung-ma` | E1–E4, E6 | false |
| T4 — dòng wiki/log (a410b24a) | `wiki/log/2026-12-14-02-*` | `make ontology` trong bộ kiểm của lượt chấm | — | true |

Đã chạy ở máy dãy trước lượt chấm: E1–E4, E6 cả hai chiều (design.md); E5 xanh trên mã mới, chiều đỏ chạy ở lượt máy s4;
`make test` xanh.
