# Chiều đỏ của E1–E4 (S3, 2026-12-10T02:45:37Z, HEAD c45f8ae9 + bản sửa chưa commit)

Mỗi dòng: chỗ phá trong bản sao của `xlsx-sinh.ts` → eval → mã thoát và thông điệp ghim vitest in.

- bỏ timeout → AC-1 → exit 1 · the child was not cut at its limit
- trả input qua stdin → AC-2 → exit 1 · the child read its part from a pipe
  (lần đầu đỏ vì EPIPE, không vì phép đo: lệnh con giả không đọc stdin; nay nó đọc hết stdin rồi mới trả lời, và nhận cả ống lẫn socket)
- bỏ bước xoá → AC-3 → exit 1 · temporary files left behind (done)
- đổi level 9 → 6 → AC-4 → exit 1 · the child wrote other bytes than fflate
