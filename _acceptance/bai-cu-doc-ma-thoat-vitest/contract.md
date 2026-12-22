---
schema_version: 1
feature: Phép đo bài cũ của DT-8 đỏ có tên khi vitest thoát khác 0, kể cả khi mọi ca đã ghim đều đạt, và DT-8 được ghim lại một lượt
slug: bai-cu-doc-ma-thoat-vitest
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [api]
status: signed-off
veto_state: mo
veto_opened_at: 2026-12-21T11:34:21Z
design_doc: _acceptance/bai-cu-doc-ma-thoat-vitest/design.md
---

# Acceptance Contract: bai-cu-doc-ma-thoat-vitest

## Context

Mục Ngoài-13 của hàng 18d (`nhan-can-va-doi-nguoi-giu`), chủ kho chọn «mở hợp đồng mới» ở Cổng Bằng chứng ngày 21/12;
mục Ngoài-5 cùng chỗ hở được gạch theo. Câu của Ngoài-13, nguyên văn: «Phép đo bài cũ của tính năng đất và đường có thể
báo xanh dù bộ kiểm thử có lỗi ngầm, nên người nghiệm thu có thể tin nhầm là mọi thứ đã ổn.» Tệp sửa là
`_acceptance/dat-va-duong-thap-tang/rang/bai-cu.mjs` (phép đo E10 của DT-8). Vì PR chạm thư mục hồ sơ DT-8 đã ký, hàng
gồm một lượt ghim lại DT-8 bằng máy, dự tính 60 tới 120 phút trên máy mini, không cần người.

## Criteria

- AC-1: Given vitest ghi báo cáo có đủ số ca đã ghim, mọi ca đạt, When vitest thoát 1, Then `bai-cu.mjs` thoát khác 0
  và in «vitest exited 1 — old suites not trusted»; không in «all green».
- AC-2: Given cùng báo cáo ấy, When vitest thoát 0, Then `bai-cu.mjs` in «old suites (unit): <n> files, <m> cases, all
  green» và thoát 0, như trước.
- AC-3: Given vitest bị ngắt bằng SIGTERM (sau khi ghi báo cáo, trước khi ghi, hay giữa lúc ghi nên báo cáo bị cắt dở),
  thoát 1 mà không ghi báo cáo, ghi một báo cáo không đúng dạng của vitest, hay không khởi được (`npx` không có trên
  `PATH`), When `bai-cu.mjs` chạy, Then nó thoát khác 0 với đúng lời «vitest stopped by SIGTERM — old suites not
  trusted», «vitest wrote no report — old suites not trusted», «vitest wrote a report that cannot be read (…) — old
  suites not trusted» hay «vitest did not start: …», không ném lỗi đọc tệp không tên (SyntaxError, TypeError) và không
  nói «ran 0 cases».
- AC-4: Given một bộ cũ có ca đỏ và vitest thoát 1, When `bai-cu.mjs` chạy, Then lời vẫn là «old suite <tệp> has <n> red
  cases» như trước.
- AC-5: Given `bai-cu.mjs unit --thu`, When chạy, Then nó in đủ mười hai ca theo tên (bốn ca cũ và tám ca mới: thoát 1
  mà mọi ca đạt, bị ngắt, bị ngắt trước báo cáo, bị ngắt giữa lúc ghi báo cáo, báo cáo không đọc được, không khởi được,
  không báo cáo, bộ đỏ cùng thoát 1) cùng năm lần đọc báo cáo (cắt dở, không có danh sách, tệp thiếu trường, một ca không
  có `status`, không có tệp) và đạt; năm bản chép tạm, mỗi bản làm chết một nhánh kiểm (mã thoát, tín hiệu, lỗi khởi
  động, báo cáo không đọc được, khối bắt lỗi quanh việc đọc và đếm), thì `--thu` đỏ và gọi đúng lời của nhánh ấy.
- AC-6: Given bản sửa đã commit, When chạy một lượt `repin-lane --slug dat-va-duong-thap-tang --write` trên khe mini,
  Then dòng `repin` cuối của `run-log.jsonl` DT-8 có `sha` mà commit sửa `bai-cu.mjs` là tổ tiên, mang `evals_exit` của
  mọi eval máy bằng 0 (E10 có mặt); `verified_commit` của báo cáo DT-8 bằng `sha` ấy và báo cáo cite `run_id` của nó; và
  `human_signoff` của DT-8 bằng chữ ký trên nhánh chính.
- AC-7: Given nhánh của hàng so với nhánh chính, When liệt kê tệp đổi, Then chỉ có `bai-cu.mjs`, `run-log.jsonl` và
  `evidence-report.md` của DT-8, và tệp trong `_acceptance/bai-cu-doc-ma-thoat-vitest/`; `src/` và `tests/` không đổi.

## Coverage

Trục duy nhất là kết cục của lần chạy vitest: thoát 0 · thoát khác 0 mà mọi ca đạt · bị ngắt · không khởi được · không
báo cáo · có ca đỏ. Mỗi kết cục một tiêu chí (AC-1 tới AC-4) hay một dòng tự kiểm (AC-5). Bỏ quét rộng hơn, xem dòng
«bỏ coverage-scan» trong sổ quyết định.

## Out of scope

- Không đổi phép đo nào khác của DT-8, không đổi `bai-cu.json` hay danh sách bài cũ.
- Không đổi bộ đếm ca `dem-ca.mjs` của 18d (hàng `dem-ca-in-so-bo-qua` riêng).
- Không làm Ngoài-6, Ngoài-15, Ngoài-16 của 18d: mỗi mục một hàng riêng của dãy U.

## Notes

- Known limits — chọn ở Cổng Bằng chứng 2026-12-21:
  - Ngoài-2: Mục Coverage của hợp đồng chưa nêu kết cục «báo cáo không đọc được», dù AC-3 và AC-5 đã phủ và đo nó.
  - Ngoài-3: Câu mô tả của phép đo E7 ghi bốn tệp được đổi; hợp đồng và mã đúng là ba.
