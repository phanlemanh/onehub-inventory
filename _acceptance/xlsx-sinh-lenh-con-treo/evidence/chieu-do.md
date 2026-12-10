# Chiều đỏ của E1–E4 (S3, 2026-12-10T02:45:37Z, HEAD c45f8ae9 + bản sửa chưa commit)

Mỗi dòng: chỗ phá trong bản sao của `xlsx-sinh.ts` → eval → mã thoát và thông điệp ghim vitest in.

- bỏ timeout → AC-1 → exit 1 · the child was not cut at its limit
- trả input qua stdin → AC-2 → exit 1 · the child read its part from a pipe
  (lần đầu đỏ vì EPIPE, không vì phép đo: lệnh con giả không đọc stdin; nay nó đọc hết stdin rồi mới trả lời, và nhận cả ống lẫn socket)
- bỏ bước xoá → AC-3 → exit 1 · temporary files left behind (done)
- đổi level 9 → 6 → AC-4 → exit 1 · the child wrote other bytes than fflate

Chạy lại sau hai nhát sửa tệp tạm (2026-12-10, sau b74afc13 và f2494bb7): tệp tạm nay là một tệp đặt thẳng trong thư mục
tạm của hệ điều hành, không thư mục riêng, và chỗ phá E3 là dòng `rmSync(part, { force: true })`. Bốn dòng trên ra đúng mã
thoát và thông điệp ấy; `rang/bam.mts` vẫn in «AC-4 ok».
