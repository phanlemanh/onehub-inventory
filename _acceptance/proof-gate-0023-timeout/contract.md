---
schema_version: 1
feature: Ca kiểm sổ chứng minh trên toàn kho có hạn chờ riêng 90 giây, để nhánh chính hết đỏ ngẫu nhiên trên CI
slug: proof-gate-0023-timeout
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [tests]
screens: []
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-08
design_doc: docs/superpowers/specs/2026-12-08-proof-gate-0023-timeout-design.md
---

# Acceptance Contract: proof-gate-0023-timeout

## Context

Việc vận hành ngoài lộ trình, giám sát giao ngày 08/12/2026 (G-0812-39, G-0812-40). `main` (e10a3a84) đỏ ở job
`quick`: ca «sổ của kho thật đọc được» trong `tools/proof_gate/proof-gate-0023.test.ts` chạy lưới chứng minh trên toàn
kho, và trên CI (run 48010369182) mất 24,9 giây, quá hạn chung 20 giây. Mọi job sau bị bỏ qua, nên mọi nhánh chứa
e10a3a84 có thể đỏ ngẫu nhiên. Bản sửa đã có ở PR #246; bước `gate` giữ PR vì `tools/**` là vùng T3 mà PR chưa có hồ sơ.
Hồ sơ này cho bản sửa đi qua cổng. Không đổi sản phẩm.

Source input: prompt — phiên giám sát giao việc ngày 08/12/2026.

## Criteria

- AC-1: Given nhánh so với điểm chung với main (lúc soạn: e10a3a84), When đọc tệp `tools/proof_gate/proof-gate-0023.test.ts`, Then đúng một dòng đổi: dòng đóng của ca «sổ của kho thật đọc được» thành `}, 90_000);`, tức ca ấy có hạn chờ riêng 90 giây — với hạn chung ép xuống 100 ms ca ấy vẫn xanh, còn cùng ca ở bản mốc hết hạn; không ca nào khác có hạn riêng mới.
- AC-2: Given nhánh so với điểm chung với main, When liệt các tệp đổi ngoài `_acceptance/`, Then chỉ có tệp kiểm ấy: hạn chung (`vitest.config.ts`), công cụ lưới (`tools/proof_gate/check.py`) và mọi khẳng định của tệp kiểm giữ nguyên.
- AC-3: Given đầu nhánh, When chạy cả tệp `tools/proof_gate/proof-gate-0023.test.ts`, Then 75 bài xanh, kể cả ca «sổ của kho thật đọc được».

## Vai × Màn

Hợp đồng không khai màn: vòng chỉ đổi một bài kiểm, không màn nào, không vai nào.

## Coverage

Bỏ quét không gian tiêu chí: việc một chiều, đã nêu đích danh ca và tệp — xem dòng `descope` «bỏ coverage-scan» trong
`decisions.jsonl`. Trục kiểm: {tệp kiểm: dòng hạn · ca nhận hạn · khẳng định} × {tệp ngoài `_acceptance/`: chỉ tệp kiểm}
× {chạy cả tệp: xanh} × {hạn chung 100 ms: đầu nhánh xanh, bản mốc hết hạn}. Ba trục đầu có chiều đỏ ở E3,
trục cuối tự mang chiều đỏ ở E4.

## Out of scope

- Làm lưới chứng minh (`tools/proof_gate/check.py`) chạy nhanh hơn trên CI.
- Đổi hạn chung của Vitest hay hạn của ca nào khác.
- Đo lại thời gian ca ấy trên CI sau khi gộp, ngoài lượt CI của chính PR #246.

## Notes

- AC-1, AC-2, E2, E3 và E4 viết theo lối máy khuyên ở Hỏi-1 (hạn riêng 90 giây cho một ca). Chủ kho chọn lối kia
  (nâng hạn chung) thì máy soạn lại theo bộ này rồi trình lại Cổng Phạm vi: AC-1' chỉ dòng `testTimeout` của
  `vitest.config.ts` đổi, sang giá trị chủ kho nêu; AC-2' tệp kiểm và `tools/proof_gate/check.py` giữ nguyên; AC-3 giữ;
  E4' chạy riêng ca ấy với hạn mới, xanh.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-08:
  - Ngoài-1: phép đo «chỉ đổi tệp kiểm» cho qua mọi thay đổi trong thư mục hồ sơ nghiệm thu, kể cả hồ sơ của việc khác; sản phẩm của người dùng không bị ảnh hưởng.
