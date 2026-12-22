# Chiều đỏ trên mã thật

Hồ sơ dựng chiều đỏ bằng công tắc trong bài kiểm (Hỏi-1). Dãy A thử thêm trên mã thật, ở `541a1960d`, sửa tạm rồi khôi
phục. Lệnh: `npx vitest run tests/nhap-tep-gia-tri-nhom-toc-do.test.ts --coverage.enabled=false`.

| Phá | Kết quả |
|---|---|
| Không phá | 6 đạt |
| `holdsPersonalData` (`src/modules/imports/split-cell.ts`) thôi gọi `redactCell` | 4 đỏ: «redaction never ran», «personal cell grouped» |
| `redactCell` (`src/modules/imports/redact.ts`) trả nguyên chữ, vẫn được gọi | 2 đỏ: «personal cell grouped» |
| `src/modules/imports/send-rule.ts` thôi gọi `redactCell` | 6 đạt: đường gửi cho AI, không thuộc bước đọc tệp; canh bằng `tests/nap-tep-ai-ro-ri.test.ts` |

Tệp bài kiểm này cũng đạt 6/6 trên mã của #414 (`03f39349c`), nhánh sửa chính `holdsPersonalData`.

## Hai dòng của bảng «Điều kiện của PASS» (đo ngày 23/12)

- «Đối chứng trên code cũ: 5 lệnh không đo được»: code cũ chưa có bộ đo của hàng. Đo thay: lấy tệp bài kiểm của `main`
  (`548172936`) chạy trên mã có `holdsPersonalData` thôi gọi `redactCell`: 3 ca đạt, 0 đỏ. Bài cũ xanh dù luật che không
  chạy lần nào; bài mới đỏ 4 ca trên cùng mã phá.
- «Có thể xanh rỗng sau khi gộp» (E1–E5): chỉ E5 dùng điểm rẽ nhánh. Danh sách tệp đổi rỗng thì `rang/vung.mjs` in «DO vung:
  không tệp nào đổi» và thoát 1, nên không xanh rỗng. E1–E4 không đọc điểm rẽ nhánh.
