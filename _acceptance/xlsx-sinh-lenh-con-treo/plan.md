# Kế hoạch — xlsx-sinh-lenh-con-treo

Thiết kế: `_acceptance/xlsx-sinh-lenh-con-treo/design.md`. Hạng T2, làm tuần tự trong phiên chính.

## Task 1 — Bài kiểm đỏ trước (`tests/xlsx-sinh-gioi-han.test.ts`)

- Files: `tests/xlsx-sinh-gioi-han.test.ts`
- Bốn ca `AC-1` … `AC-4` gọi `deflateInChild` (chưa có) với lệnh con giả và `tmpRoot` riêng, như design.md.
- Verify: `npx vitest run tests/xlsx-sinh-gioi-han.test.ts --coverage.enabled=false` đỏ vì `deflateInChild` chưa có.
- Phục vụ: E1, E2, E3, E4. `independent: false`.

## Task 2 — Sửa `tests/fixtures/nhap-excel/xlsx-sinh.ts`

- Files: `tests/fixtures/nhap-excel/xlsx-sinh.ts`
- `CHILD_LIMIT_MS`, `ChildDeflateTimeout`, `deflateInChild(raw, { limitMs, script, tmpRoot })`: tệp tạm trong
  thư mục tạm của hệ điều hành, một tệp cho mỗi lần nén, không tạo thư mục (bài canh `tests/temp-dir-guard.test.ts` cấm `mkdtemp` ngoài `tempDir()`, và `tempDir()` không nạp được dưới Playwright), stdin `ignore`, `timeout` + `killSignal: "SIGKILL"`, xoá ở `finally`; `deflated` gọi nó cho phần ≥ 1 MiB.
- Verify: bài Task 1 xanh; `bash _acceptance/xlsx-sinh-lenh-con-treo/rang/chay.sh E4` in `AC-4 ok`;
  `npx tsc --noEmit -p tsconfig.json`; eslint và prettier trên hai tệp.
- Phục vụ: E1–E5. `independent: false`.

## Task 3 — Chứng chiều đỏ trên bản sao bị phá

- Giữ bản lành của `xlsx-sinh.ts` ở thư mục tạm của phiên, phá từng chỗ tại chỗ (bỏ `timeout` · trả `input:` · bỏ
  `rmSync` · đổi `level`), chạy đúng eval của chỗ ấy, chụp thông điệp đỏ, chép bản lành về; cuối task `git diff` của tệp
  phải bằng đúng bản đã sửa ở Task 2.
- Ghi kết quả vào `_acceptance/xlsx-sinh-lenh-con-treo/evidence/chieu-do.md`.
- Phục vụ: E1–E4 (luật một phép đo mới chỉ xong khi có cặp hai chiều).

## Task 4 — Bộ kiểm cũ

- `bash _acceptance/xlsx-sinh-lenh-con-treo/rang/chay.sh E5` xanh.
