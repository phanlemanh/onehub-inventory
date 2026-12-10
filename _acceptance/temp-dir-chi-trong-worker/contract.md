---
schema_version: 1
feature: Thư mục tạm của bài kiểm chỉ gắn bước dọn của vitest trong worker vitest thật, để tiến trình con mang biến VITEST không còn ném lỗi
slug: temp-dir-chi-trong-worker
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [tests]
status: signed-off
veto_state: mo
veto_opened_at: 2026-12-10
approved_by:
approved_at:
design_doc: _acceptance/temp-dir-chi-trong-worker/design.md
---

# Acceptance Contract: temp-dir-chi-trong-worker

## Context

`tests/support/temp-dir.ts` gắn `afterAll` của vitest mỗi khi có biến `VITEST`. Tiến trình con mở từ tệp vitest thừa
hưởng biến ấy mà không phải worker: `tools/e2e_templates/e2e-templates.test.ts` chạy `playwright --list`, và spec nào nạp
`tempDir()` thì ném «Vitest failed to find the current suite» (CI quick của #267 ở f2494bb7). Bản sửa (commit 1d2dd3da,
PR #277) xét biến toàn cục `__vitest_worker__` của chính worker.

Source input: việc phụ C-14 của đợt studio (giám sát G-1012-45, G-1012-50), hàng `temp-dir-chi-trong-worker`; vùng:
`tests/support/temp-dir.ts`, `tests/temp-dir-ngoai-vitest.test.ts`, `wiki/log/2026-12-10-03-*`,
`_acceptance/temp-dir-chi-trong-worker/**`.

## Criteria

- AC-1: Given bài `tests/temp-dir-ngoai-vitest.test.ts`, When chạy nó ở HEAD, Then hai ca xanh: một tiến trình con mang
  `VITEST=true` mà không phải worker vitest nạp `tempDir()` không có «failed to find the current suite» trong stderr, thoát
  mã 0, thư mục nó tạo có thật khi nó còn chạy và không còn sau khi nó thoát; trong worker, biến toàn cục
  `__vitest_worker__` có mặt. Cùng bài chạy trên bản sao `tests/support/temp-dir.ts` gắn hook theo biến `VITEST` (dòng
  trước 1d2dd3da) thì đỏ với «failed to find the current suite»; trên bản sao bỏ lưới dọn khi thoát thì đỏ với «the folder
  outlived the child process».
- AC-2: Given một spec Playwright nạp `tempDir()` từ `tests/support/temp-dir.ts`, When chạy `playwright test --list` với
  `VITEST=true`, Then lệnh thoát mã 0, liệt kê spec ấy và không có «failed to find the current suite»; cùng lệnh với bản
  sao gắn hook theo biến `VITEST` thì đỏ với câu ấy.
- AC-3: Given hai tệp bài kiểm chạy lần lượt trong một worker vitest dùng lại không cô lập, tệp đầu lấy một thư mục qua
  `tempDir()`, When tệp sau chạy, Then thư mục của tệp đầu đã không còn (bước dọn cuối tệp đã chạy trước khi worker
  thoát); cùng phép đo trên bản sao mà phép xét worker luôn sai thì đỏ với «the folder outlived its test file».

## Coverage

Bỏ quét bằng morphological-scan (sổ `descope` «bỏ coverage-scan»): không gian có một trục, nơi nạp `tempDir()`.

| Nơi nạp | Đòi gì | AC |
|---|---|---|
| Worker vitest | thư mục mất khi tệp bài kiểm xong | AC-3 (ca canh trong AC-1) |
| Tiến trình con Node mang `VITEST`, không phải worker | nạp không lỗi, thư mục có rồi mất khi thoát | AC-1 |
| Bộ nạp của Playwright (`--list`) mang `VITEST` | nạp không lỗi | AC-2 |

## Out of scope

- Các nơi sinh tiến trình con mang biến `VITEST` (ví dụ `tools/e2e_templates/e2e-templates.test.ts`): không sửa.
- Lưới dọn khi tiến trình thoát (`process.once("exit")`) và cách đặt tên thư mục tạm: giữ nguyên.
- Spec Playwright và `tests/db/helpers.ts`: không sửa.

## Notes

- Ngoài-1 (máy định tuyến 2026-12-10, đề xuất S4 known-limits): Mỗi lần chấm lại, máy chấm giữ lại thêm một thư mục tạm rỗng không ai dọn. Người dùng sản phẩm không bị ảnh hưởng, chỉ máy chấm tích rác chậm theo số lần chấm. — `_acceptance/temp-dir-chi-trong-worker/rang/cham.mjs`
- Ngoài-2 (máy định tuyến 2026-12-10, đề xuất S4 known-limits): Bộ chấm có thể báo bản sao hỏng đã đỏ đúng lý do trong khi nó đỏ vì một lỗi khác. Người dùng sản phẩm không thấy gì, nhưng kết luận chấm ở nửa này kém chắc hơn lời hứa. — `_acceptance/temp-dir-chi-trong-worker/rang/cham.mjs`
- Ngoài-4 (máy định tuyến 2026-12-10, đề xuất S4 known-limits): Bài kiểm về tiến trình con có thể cho là bản hỏng đã đỏ đúng lý do dù nó đỏ vì lỗi khác gần đó. Người dùng sản phẩm không thấy ảnh hưởng nào. — `tests/temp-dir-ngoai-vitest.test.ts`
- Known limits — chọn ở Cổng Bằng chứng 2026-12-10:
  - Ngoài-1: Mỗi lần chấm lại, máy chấm giữ thêm một thư mục tạm rỗng; người dùng sản phẩm không bị ảnh hưởng.
  - Ngoài-2: Ở chiều ngược, bộ chấm có thể coi một bản hỏng là đỏ đúng lý do dù nó đỏ vì lỗi khác; chiều xanh không ảnh hưởng.
  - Ngoài-3: Phép đo thư mục tạm của tệp trước có thể coi một bản hỏng là đỏ đúng lý do dù nó đỏ vì thứ tự chạy sai; chiều xanh không ảnh hưởng.
  - Ngoài-4: Bài kiểm về tiến trình con có thể coi một bản hỏng là đỏ đúng lý do dù nó đỏ vì lỗi gần đó; chiều xanh không ảnh hưởng.
