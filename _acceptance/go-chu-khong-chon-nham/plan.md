# Kế hoạch — go-chu-khong-chon-nham

Thiết kế: `docs/superpowers/specs/2026-12-26-go-chu-khong-chon-nham-design.md`. Hạng T2, làm tuần tự trong phiên chính.
Nhánh cắt từ nhánh chính `1c612e7fe`; lúc duyệt phạm vi, nhánh còn cắt từ NQ-B.

## Task 1 — Bài đỏ trước (đã viết)

- Files: `tests/go-chu-khong-chon-nham.test.tsx`, `tests/e2e/go-chu-khong-chon-nham.spec.ts`, `tests/e2e-db/go-chu-khong-chon-nham.spec.ts`.
- Bài đơn vị chạy mười một ca cho từng loại trong sáu loại danh sách; ca dán và ca phím ra nhiều ký tự đỏ ở cả sáu trước khi sửa.
- Phục vụ: E1, E3, E4.

## Task 2 — Một luật phím cho cả sáu danh sách (đã viết)

- Files: `src/components/candidate/cell-editor.tsx` (`useChoiceKeys`), `src/modules/listings/ui/listing-cell-edit.tsx`,
  `src/modules/listings/ui/record-parts/quick-edit.tsx`, `src/modules/company-config/ui/layer-cell-edit.tsx`.
- Verify: bài Task 1 xanh; `node tools/typecheck_own.mjs`; eslint và prettier trên các tệp đã đổi.
- Phục vụ: AC-1 tới AC-7.

## Task 3 — Chiều đỏ

- File: `_acceptance/go-chu-khong-chon-nham/rang/pha.mjs`, 26 phép phá, mỗi phép đỏ đúng ca và đúng lời đã ghi.
- Verify: `bash _acceptance/go-chu-khong-chon-nham/rang/chay.sh pha` thoát 0 trên Mini M6.
- Phục vụ: E2.

## Task 4 — Bộ kiểm cũ và cả kho

- Verify trên Mini M6: `chay.sh don-vi`, `trinh-duyet`, `co-so-du-lieu`, `bai-cu`, rồi `make check`.
- Phục vụ: E1, E3, E4, E5.

## Task 5 — Ghi luật vào trang hành vi

- File: `design/behaviors.md`, mục «Phím trong lưới»: phím khi danh sách của một ô đang mở. Hỏi giám sát ai đang giữ tệp trước khi sửa.
- Verify: `make check`.

## Task 6 — Trước vòng chấm

- Nhánh chính mới hơn thì gộp trước; chạy khô ở `status: implemented`; chạy nguyên văn các câu lệnh chấm trong một cây sạch.
- Thử tay với bộ gõ tiếng Việt: ghi vào giới hạn nếu chưa làm được.
