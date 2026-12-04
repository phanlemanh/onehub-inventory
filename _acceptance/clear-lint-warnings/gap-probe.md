---
slug: clear-lint-warnings
at: 2026-12-04T01:20:00Z
verdict: findings
p0: 2
p1: 2
p2: 1
---

# Phản biện context sạch

Một tác tử mới, chỉ đọc, xem tài liệu thiết kế, hợp đồng, evals, sổ quyết định và các phép đo dưới `rang/`. Nó không
chạy lệnh nào. Cột «Xử lý» ghi việc hồ sơ đã làm sau phản biện, trước Cổng 1.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | design | Dòng sổ về câu kiểm no-op ở `sheet.spec.ts:208` ghi căn cứ một-lối. Nhưng lối «sửa `checkCopied` cho chấp nhận dòng tiêu đề `#`» chưa được loại. E5 đưa sẵn tiền đề trong câu hỏi | Cổng 1 duyệt việc đảo nghĩa một câu kiểm như thể máy đã quyết. Nếu ý định gốc là chấp nhận dòng tiêu đề, vòng này chôn lỗi ấy | Đưa lối chết thật, hoặc chuyển thành câu hỏi. Thêm tệp nguồn vào `inputs` của E5 và bỏ tiền đề | Đã sửa. Dòng mới `supersedes` dòng cũ, căn cứ một-lối có lối chết: AC-2 đã ký của `bang-hang-dung-tay-nhu-sheet` đòi chữ chép «không dòng tiêu đề, không cột số dòng», và eval của vòng ấy đòi chuỗi có thêm dòng tiêu đề phải ra đúng thông điệp lỗi. E5 nay đọc hợp đồng và eval ấy cùng `sheet.spec.ts`, và câu hỏi không còn tiền đề viết sẵn |
| P0 | design | Quy ước tên mở đầu `_` là luật mới cho cả `src/`, chủ kho chưa chọn. Tiêu đề hợp đồng lại hứa «không nới luật cho mã sản phẩm» | Cổng 1 duyệt một lựa chọn chính sách như thể chỉ có một lối | Câu hỏi cho người, hoặc xử riêng từng chỗ | Thành câu hỏi cho người (dòng `chi-nguoi` mới `supersedes` dòng cũ), trình ở Cổng 1. Đo ngày 04/12: chỉ `ignoreRestSiblings` đã đủ cho `_from`; `_page` cần quy ước hoặc một dòng tắt luật. Tiêu đề hợp đồng bỏ lời hứa ấy |
| P1 | evals | Ma trận E2 chỉ có một ô «ngoài `rang/` vẫn báo», cho một luật. Không ô nào chặn glob rộng kiểu `**/rang/**` | Khối cấu hình tắt luật cho cả `_acceptance/**` mà E2 vẫn xanh | Thêm ba ô, mỗi ô có bản phá | Đã sửa. Ma trận có 14 ô; thêm ba bản phá `--break=expr-wide`, `anon-wide` và `rang-anywhere`, mỗi bản đỏ với thông điệp ghim trong `evals.yaml` |
| P1 | evals | Chiều đỏ của E4 chèn thẳng tên tệp (`--extra`), không đi qua git | Phép liệt kê bằng git sai mà E4 vẫn xanh | Bản phá là thay đổi thật trong một worktree tạm | Đã sửa. Hai ca đỏ trong một git worktree tạm ở HEAD (commit và chưa commit), probe chạy với `--root`. Bản phá mới bắt được ngay một lỗi thật: probe cắt bỏ khoảng trắng đầu của kết quả `git status`, nên mất chữ đầu của đường đầu tiên và bỏ sót tệp chưa commit. Đã sửa bằng `--porcelain -z`; `two-way.mjs` qua 16/16 |
| P2 | contract | AC-4 đọc theo chữ là cả diff, nhưng E4 chỉ đo trong `_acceptance/` | Người ký thấy AC trái với diff | Viết lại câu Then, ghim gốc chung `origin/main` | Đã sửa. Câu When nay nói rõ chỉ xét `_acceptance/` và gốc chung với `origin/main` |
