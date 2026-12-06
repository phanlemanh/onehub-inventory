# Kế hoạch thi công — cua-ghi-theo-cot (hàng 9f)

Chạy tuần tự trong phiên chính; T2 và T3 cần mã sinh của T1. Cơ sở dữ liệu tạm: dãy `cot`, cổng 5601.

| Người dùng thấy gì khác | Đụng đâu | Phục vụ tiêu chí |
|---|---|---|
| Bảng quyền nhận dòng quyền sửa một cột, viết sai kiểu thì báo đỏ | `tools/ontology_actions.py`, `ontology/actions.yaml`, `src/generated/ontology.ts`, `src/modules/identity/permission-table.test.ts` | AC-1 (khuôn cửa cột) |
| Việc đổi căn và hai dấu «đang mở» có dòng dưới thao tác sửa tin | `ontology/actions.yaml`, `src/modules/identity/permission-table.test.ts` | AC-2 (ba cửa dưới sửa tin) |
| Bài kiểm thấy quyền theo cột và đỏ khi có cột không ghi | `tests/db/bang-quyen.db.test.ts` | AC-3 (cột ngoài bảng thì đỏ) |
| Đổi căn được đo với từng vai ở cơ sở dữ liệu | `tests/db/bang-quyen.db.test.ts` | AC-4 (vai × cửa cột) |
| Đổi căn qua API theo đúng ô của từng vai | `tests/db/bang-quyen-api.db.test.ts` | AC-4 (vai × cửa cột) |
| Người sàn khác không đổi được căn của tin sàn này | `tests/db/bang-quyen.db.test.ts`, `tests/db/bang-quyen-api.db.test.ts` | AC-5 (cách ly sàn) |
| Sổ wiki ghi việc này | `wiki/log/`, trang wiki của bảng quyền nếu có | — |

## Task 1 — Khuôn và ba cửa cột (independent: false)

- Files: `tools/ontology_actions.py` (biểu thức cửa cơ sở dữ liệu nhận `table <bảng> <select|insert|update> (<cột>)`),
  `ontology/actions.yaml` (chú thích đầu tệp + ba cửa dưới `updateListing`), `src/generated/ontology.ts` (`make gen`),
  `src/modules/identity/permission-table.test.ts` (ca khuôn dương select/insert, ba ca âm delete/hai cột/references,
  ca `cua-cot-sua-tin` + cặp phá bỏ cửa upi, cặp phá mã sinh thiếu cột).
- Verify: `make ontology && bash _acceptance/cua-ghi-theo-cot/rang/chay.sh unit`; lượt phá thử: mỗi ca âm đỏ với thông
  điệp ghim.
- Phục vụ E1, E2.

## Task 2 — Bài quét và đo cửa cột ở cơ sở dữ liệu (independent: false)

- Files: `tests/db/bang-quyen.db.test.ts` — `apiRolePrivileges` thêm quyền theo cột (Postgres `has_column_privilege`
  trên `pg_attribute`, trừ bảng có quyền ấy trên cả bảng); `observe` thêm ba cửa cột; `DB_CELLS` 244; ca phá cột thừa,
  khai-không-có, luật hở; ca `cot-san-khac` (Y thêm vai ListAgent ở B, đối chứng dương trên tin B) + cặp phá nới luật đọc
  và luật sửa theo sàn, in số dòng đổi được. Fixture có thể thêm vào `tests/db/bang-quyen-world.ts`.
- Verify: `bash _acceptance/cua-ghi-theo-cot/rang/chay.sh db`.
- Phục vụ E3, E4, E5.

## Task 3 — Đổi căn qua API (independent: false)

- Files: `tests/db/bang-quyen-api.db.test.ts` — ca `api-doi-can` trên một tin thật của sàn A (QT 403 thân forbidden,
  upi giữ nguyên; ĐC, ĐK, TN 2xx và upi đổi sang căn đích), cặp phá bản sao bảng QT = company; Y: 2xx trên tin B, 404 trên
  tin A và upi giữ nguyên.
- Verify: `bash _acceptance/cua-ghi-theo-cot/rang/chay.sh db`.
- Phục vụ E4, E5.

## Task 4 — Wiki và kiểm cuối (independent: false)

- Files: `wiki/log/…` (`make log`), trang wiki mô tả bảng quyền nếu có mục về cửa.
- Verify: `make check`.
