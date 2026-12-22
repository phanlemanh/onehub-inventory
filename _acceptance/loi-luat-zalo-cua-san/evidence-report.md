---
schema_version: 2
feature_slug: loi-luat-zalo-cua-san
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: a47ddae6b56dd8600090e4d66274ee1ed7ad3001
human_signoff: Manh Phan 2026-12-23
---

# Evidence Report: loi-luat-zalo-cua-san

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | judgment | PASS (đề xuất của hội đồng, chờ người chốt) |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | test | PASS |
| E7 | AC-6 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-loi-luat-zalo-cua-san-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/loi-luat-zalo-cua-san/rang/do.mjs
  verified_at: 2026-12-22T18:01:24Z
  output: |
    luat: only the scope and the reason of SP-3 changed, to the approved text

- eval: E2
  run_id: minted-loi-luat-zalo-cua-san-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/loi-luat-zalo-cua-san/rang/do.mjs
  verified_at: 2026-12-22T18:01:24Z
  output: |
    agents: only invariant 2 changed, to the approved text

- eval: E3
  run_id: minted-loi-luat-zalo-cua-san-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/loi-luat-zalo-cua-san/rang/do.mjs
  verified_at: 2026-12-22T18:01:24Z
  output: |
    commit: commit 11319946 changes only PRODUCT-INVARIANTS.md and quotes the owner

- eval: E5
  run_id: minted-loi-luat-zalo-cua-san-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/loi-luat-zalo-cua-san/rang/hai-chieu.mjs
  verified_at: 2026-12-22T18:01:24Z
  output: |
    ℹ duration_ms 18303.082917

- eval: E6
  run_id: minted-loi-luat-zalo-cua-san-E6-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.test.sp3_luat
  verified_at: 2026-12-22T18:01:24Z
  output: |
    (đoạn đuôi đầu ra được giữ lại chỉ có dòng kết thúc lệnh, mã thoát 0; không có dòng tổng kết số bài)

- eval: E7
  run_id: minted-loi-luat-zalo-cua-san-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-22T18:01:24Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E4
  judged_by: hội đồng ba giám khảo (domain-correctness, operational-feasibility, spec-alignment), bối cảnh mới
  verdict: PASS
  rationale: |
    Đề xuất của hội đồng: PASS. Hợp đồng ở mức T3 nên người phải chốt trực tiếp; đề xuất này chỉ để tham khảo.
    - domain-correctness: PASS — Ba chỗ cùng nghĩa (người bấm gửi; mỗi người nối Zalo riêng để chính mình nhắn; Quản trị sàn nối Zalo của sàn cho người của sàn nhắn, trả lời trong sản phẩm; không tự trả lời, không đăng nhóm), và không chỗ nào cho người khác nhắn từ Zalo riêng: AGENTS.md viết gọn hơn (không lặp câu «tin ra ngoài» ngoài tiêu đề, dùng «chat» thay «nhắn và trả lời») nhưng không nới, còn câu «Zalo riêng thì chỉ người ấy nhắn» ở trang 0096 khớp với «của chính mình để nhắn» ở hai chỗ kia. Lời «Duyệt cả hai» (trỏ d-20261222T133915Z-10) không đòi đổi chữ, và lời luật trong dòng được trỏ khớp nguyên văn với ba chỗ.
    - operational-feasibility: PASS — SP-3, bất biến 2 và trang 0096 cùng nghĩa ở cả năm vế (khớp nguyên văn dòng Hỏi-1 d-…-10), không chỗ nào cho người khác nhắn từ Zalo riêng; khác biệt chỉ là 0096 nói rõ hơn theo hướng thu hẹp («chỉ người ấy nhắn», Zalo của sàn là số thường, không phải OA), hai chỗ kia không viết hai câu này. Lời «Duyệt cả hai» (d-…-12, stage gate1, decided_by Manh Phan, trỏ d-…-10) không đòi đổi chữ nào; lưu ý nó không còn là dòng cuối theo nghĩa đen vì sau nó có dòng seal và dòng fix S3 (đổi tên tệp bài kiểm, không chạm lời luật), tôi hiểu câu hỏi là dòng gate1 cuối.
    - spec-alignment: PASS — Khối SP-3, bất biến 2 của AGENTS.md và trang 0096 cùng nói: người bấm gửi; mỗi người nối và nhắn Zalo của chính mình; Quản trị sàn nối Zalo của sàn cho người của sàn cùng nhắn và trả lời trong sản phẩm (bản tiếng Anh dùng «chat»); không tự trả lời, không đăng nhóm; không chỗ nào cho người khác nhắn từ Zalo riêng của một người (0096 nói rõ điều cấm ấy, hai chỗ kia chỉ cấp quyền cho «của chính mình»). Dòng gate1 cuối (d-…-12, «Duyệt cả hai», trả lời dòng Hỏi-1 d-…-10) không đòi đổi chữ nào, và lời trong SP-3 và AGENTS.md khớp nguyên văn lời được duyệt.
  human_override: Manh Phan 2026-12-23 — đạt

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-loi-luat-zalo-cua-san-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-22T18:01:24Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-loi-luat-zalo-cua-san-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-22T18:01:24Z

## Known limits

- Khai trước trong hợp đồng: chạy lưới trước-gộp trên toàn bộ hồ sơ (`--stale-all`) thì `sp-3-viet-lai` hiện là cũ; lưới trên PR không báo. Phép đo E6 của hồ sơ ấy đã đỏ trên main từ trước vòng này.
- Khai trước trong hợp đồng: dấu hiệu máy dò của SP-3 chỉ bắt lời gọi có chữ «zalo» đứng trước; hàng gửi tin đầu tiên phải mở rộng dấu hiệu.
- Khai trước trong hợp đồng: lời chủ kho do máy chép vào sổ; máy không tự chứng được là chép đúng.
- Đoạn đầu ra giữ lại của E5 và E6 không có dòng tổng kết số bài; kết quả của hai eval này dựa trên mã thoát.

## Ngoài hợp đồng

Chi tiết và đề xuất ở `review-findings.md`; người quyết ở Gate 2.

- Quyết định 0066 vẫn ghi Accepted và «SP-3 nay là …» dù 0096 đã thay câu ấy.
- E1, E2, E3, E5 đọc decisions.jsonl nhưng `paths` không khai tệp ấy.
- do.mjs kết thúc êm mà không đo gì khi được gọi qua đường dẫn có symlink.

## Analyst

Eval không phân biệt (xanh trên cả HEAD lẫn baseline):

- E6 (`npx vitest run tests/product-invariants.test.ts tests/hoi-dau-chu-bao-sai-luat.test.ts --coverage.enabled=false`): AC-6 đòi hai bài kiểm đang đọc luật SP-3 vẫn qua, nên đây là phép canh hồi quy có chủ ý.

Baseline khong do:

- node _acceptance/loi-luat-zalo-cua-san/rang/do.mjs luat: bo qua baseline: tep _acceptance/loi-luat-zalo-cua-san/rang/do.mjs co o cay dang kiem nhung chua co o merge-base 548172936bafcc2ffacf6973ffb4478336b73a3f — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/loi-luat-zalo-cua-san/rang/do.mjs agents: bo qua baseline: tep _acceptance/loi-luat-zalo-cua-san/rang/do.mjs co o cay dang kiem nhung chua co o merge-base 548172936bafcc2ffacf6973ffb4478336b73a3f — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/loi-luat-zalo-cua-san/rang/do.mjs commit: bo qua baseline: tep _acceptance/loi-luat-zalo-cua-san/rang/do.mjs co o cay dang kiem nhung chua co o merge-base 548172936bafcc2ffacf6973ffb4478336b73a3f — eval moi, chay tren code cu khong phan biet gi
- node --test _acceptance/loi-luat-zalo-cua-san/rang/hai-chieu.mjs: bo qua baseline: tep _acceptance/loi-luat-zalo-cua-san/rang/hai-chieu.mjs co o cay dang kiem nhung chua co o merge-base 548172936bafcc2ffacf6973ffb4478336b73a3f — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: mọi eval máy đạt; E4 (judgment, T3) chờ người chốt ở Gate 2.
