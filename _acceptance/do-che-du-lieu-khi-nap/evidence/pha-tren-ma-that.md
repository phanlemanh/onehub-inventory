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
