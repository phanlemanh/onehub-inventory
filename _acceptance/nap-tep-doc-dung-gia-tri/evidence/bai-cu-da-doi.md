# Bài cũ đã đổi kỳ vọng

Hợp đồng đã duyệt đổi ba cách cư xử cũ. Bài cũ nào đứng trên cách cũ thì đổi kỳ vọng, không bỏ bài nào, không nới bài nào.

| Bài | Trước | Nay | Tiêu chí |
| --- | --- | --- | --- |
| `tests/fixtures/nhap-excel/dap-an.json`, một ô mã căn lặp | `block:duplicate-unit` | `ask:duplicate-unit` | AC-6: mã trùng không chặn tệp |
| `tests/db/nhap-excel.db.test.ts`, hai chỗ và tên một ca | mã lặp chặn tệp, không áp được | mã lặp hỏi, dòng đầu thành tin, dòng sau nằm trong bản ghi | AC-6 |
