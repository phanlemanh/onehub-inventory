---
approved_by: phanlemanh@gmail.com
approved_at: 2026-12-31T10:10:43Z
---

# Kế hoạch viết mã: cột lạ chờ bấm giữ

KÍN. Chủ kho duyệt cùng lúc với phạm vi: «Đồng ý cả sáu dòng» (17:10:43 ngày 31/12). Bảng dưới là bảng ở phụ lục thẻ đã duyệt.

| Bước | Tệp | Bài đo |
|---|---|---|
| 1. Cột chờ ở máy chủ; gom chỗ ghi chữ của ô; từ chối đợt sau của lần nạp mã cũ | `mark.ts`, `table.ts`, `held-columns.ts`, `cell-out.ts`, `store.ts` | AC-1, 4, 5, 9: bài thường và Postgres |
| 2. Lựa chọn không lấy từ ô có dữ liệu người | `guess.ts` | AC-11 |
| 3. Gợi ý AI theo cột chờ | `suggest.ts`, `suggestion.ts` | AC-8 |
| 4. Khối trên màn, các nút, lối hỏi lại | `ui/held-columns-block.tsx`, `ui/column-mapping.tsx`, `ui/import-wizard.tsx`, `ui/copy.ts` | AC-2, 3, 4, 10 trên màn |
| 5. Nhớ câu trả lời, trường trùng tên | `mark.ts`, `store.ts` | AC-6, 10 ở Postgres |
| 6. Luật và wiki | `ontology/entities/ImportRun.yaml`, `wiki/entities/import-run.md` | AC-12 |
| 7. 87 tệp mẫu | bài đo | AC-7 |

**Bài cũ.** Bài viết trước hàng này gửi tệp rồi đo trường riêng, nên thêm bước bấm giữ (`tests/cot-cho.ts`, `tests/cot-cho-man.ts`, `tests/db/cot-cho-cua.ts`, `tests/e2e-db/giu-cot.ts`). Lời hứa đổi theo câu 4 và câu 5 của thẻ thì bài đổi theo; ngoài đó không bỏ điều khẳng định nào.

**Dừng và hỏi lại anh** nếu phải sửa một bài đã ký cho nhẹ đi, phải chạm bảng dữ liệu, hoặc phải đổi lời báo đã duyệt.
