---
schema_version: 2
feature_slug: luat-cham-va-bai-do-hong
verdict: REJECT
failed_evals: ["E7","E9"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 720d795364fb5031f9f0cde2e24877dd3d9b9101
human_signoff:
---

# Evidence Report: luat-cham-va-bai-do-hong

Round 6. Bo test khong chay: eval do E7, E9 (lenh suite `make check`, `npm run build` bi bo qua o round nay, khong co khoi SUITE).

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | FAIL |
| E7j | AC-7 | judgment | FAIL |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | FAIL |
| E10 | AC-9 | script | PASS |

Lenh fail khong gan eval: khong co. Hai lenh fail (`kiem.mjs --khong-noi --khoang` va `kiem.mjs --tu-kiem-neo`) deu da gan vao E7 va E9.

## Evidence

- eval: E1
  run_id: minted-luat-cham-va-bai-do-hong-E1-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-12T01:07:53Z
  output: |
    luat: make ontology xanh

- eval: E2
  run_id: minted-luat-cham-va-bai-do-hong-E2-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-12T01:07:53Z
  output: |
    agents: trên cây 1 dòng trỏ wiki/decisions/0056-luat-cham-bai-do.md · trong khoảng a4d0ce1b..fcd336d2 +1 −0 dòng

- eval: E3
  run_id: minted-luat-cham-va-bai-do-hong-E3-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-12T01:07:53Z
  output: |
    lop: cây = bảng + danh sách chuyển (42 tệp C5, 272 phép C1/C2 ở 35 hồ sơ) · mọi dòng danh sách có trên main a4d0ce1b · hàng quet-lai-lop-bai-do-tren-main nhận

- eval: E4
  run_id: minted-luat-cham-va-bai-do-hong-E4-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-12T01:07:53Z
  output: |
    dem-migration: số tệp lấy từ cây (35 migration) · bản chép thêm 1 tệp giả → in 36 · bản phá viết cứng → đỏ

- eval: E5
  run_id: minted-luat-cham-va-bai-do-hong-E5-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-12T01:07:53Z
  output: |
    c4: 5/5 chỗ có lượt đỏ thật

- eval: E6
  run_id: minted-luat-cham-va-bai-do-hong-E6-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-12T01:07:53Z
  output: |
    lane-helpers: tests/db-helpers-lane.test.ts đạt

- eval: E7
  run_id: minted-luat-cham-va-bai-do-hong-E7-r6
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-12T01:07:53Z
  output: |
    DO khong-noi: khong-noi.diff lệch khoảng commit (bản mới: .acceptance-runs/luat-cham-va-bai-do-hong/khong-noi.moi.diff)

- eval: E8
  run_id: minted-luat-cham-va-bai-do-hong-E8-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-12T01:07:53Z
  output: |
    adopt-checks: E4 E6 E7 xanh trên 720d7953 (chứa main a4d0ce1b) · bảng lớp ghi «đã sửa ở #136»

- eval: E9
  run_id: minted-luat-cham-va-bai-do-hong-E9-r6
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-12T01:07:53Z
  output: |
    DO tu-kiem-neo: E7 đỏ trên bản chép sau đỉnh: DO khong-noi: khong-noi.diff lệch khoảng commit

- eval: E10
  run_id: minted-luat-cham-va-bai-do-hong-E10-r6
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-12T01:07:53Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

### Judgment

- eval: E7j
  judged_by: hoi dong 3 lang kinh (fresh context)
  proposal: FAIL
  votes:
    - domain-correctness: FAIL — Không tệp nào là «không nới». Cả hai nới ngưỡng tự kiểm của migration-vai-chu-khong-sieu-cap («5/5 ca đúng» thành «≥ 4/6») và nới timeout AC-2 (30 giây thành 60 giây). Riêng khong-noi.diff còn bỏ vế so đầu nhánh của ci.mjs khi PR #134 đã gộp.
    - operational-feasibility: FAIL — khong-noi-moi.diff nới rõ ràng: E1t của migration-vai-chu-khong-sieu-cap ghi «tu-kiem: ≥ 4/6 ca đúng» (dòng 470) thay cho đòi đủ, nên 2 trên 6 bản phá có thể không đỏ mà vẫn qua. khong-noi.diff không nới ngưỡng đo hay bỏ ca đỏ nào ở E1t (đòi «6/6», dòng 558) và AC-2 44→32 là bỏ 12 ô lưới tự so, có thêm ca đỏ, nhưng có ba chỗ nới thật cần người xác nhận: điều kiện đầu nhánh của dat-khoa ci.mjs bị bỏ khi PR đã gộp (dòng 143-206), timeout nhóm AC-2 tăng 30 s lên 60 s (dòng 1733), mã băm của dang-nhap-vai.ts trong dang-nhap-giu-loi.test.ts bị đổi (dòng 1131-1132).
    - spec-alignment: FAIL — Không có tệp nào là «không nới». Cả hai đều hạ kỳ vọng tự kiểm của migration-vai-chu-khong-sieu-cap từ «5/5 ca đúng» xuống «≥ 4/6», là sàn lỏng hơn khi số ca đã tăng. Riêng khong-noi.diff còn bỏ vế so đầu nhánh của ci.mjs ở dat-khoa-cau-hoi-hien khi PR đã gộp. Lăng kính này đọc hết khong-noi.diff nhưng chỉ đọc khoảng 767 trên 1852 dòng của khong-noi-moi.diff; phần còn lại của tệp mồi chưa soát, nên có thể còn chỗ nới khác.
  required_evidence:
    - khong-noi.diff dòng 469-470 và khong-noi-moi.diff dòng 469-470: E1t của migration-vai-chu-khong-sieu-cap đổi «tu-kiem: 5/5 ca đúng» thành «tu-kiem: ≥ 4/6 ca đúng». Cần kỳ vọng ghim đúng «6/6» khớp kiem.mjs --tu-kiem (in dòng cuối «tu-kiem: 6/6»).
    - khong-noi.diff dòng 1733 (và khong-noi-moi.diff dòng 1636): tests/e2e/chuan-hoa-mau.spec.ts nới timeout nhóm AC-2 từ 30 giây lên 60 giây. Cần số đo CI (run 47667561614, 47711206012) hoặc dòng sửa-sau-ký cho phép, và một lượt `npx playwright test tests/e2e/chuan-hoa-mau.spec.ts -g "AC-2 · "` ở một khổ cho thấy ngưỡng ΔE ≤ 3 và số ô 32 không đổi.
    - khong-noi.diff dòng 95-106 và 143-206: dat-khoa-cau-hoi-hien/evals.yaml (E6, E7) và rang/ci.mjs bỏ phép so đầu nhánh GitHub với bản đang chấm khi PR #134 đã gộp (headRule). Cần lời chủ kho trong decisions.jsonl, hoặc phép so đầu cuối đã ghim với ca đỏ cho đầu nhánh khác; kèm kết quả `DAT_KHOA_PR_STATE=OPEN node _acceptance/dat-khoa-cau-hoi-hien/rang/ci.mjs --tu-kiem`.
    - khong-noi.diff dòng 1131-1132: mã băm tests/e2e-db/dang-nhap-vai.ts đổi; cần `git diff` riêng của tệp cho thấy chỉ bỏ mặc định `?? "5563"`, không đổi bước đăng nhập.
    - chuan-hoa-he-design E3: ma trận 44 ô xuống 32 lần so; cần `bash _acceptance/chuan-hoa-he-design/rang/chay.sh E3` in «32 of 32».
  human_override:  # chi nguoi ghi

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet). Luu y: chi E10 do duoc baseline (red); cac eval con lai khong do duoc nen khong the khang dinh phan biet.

Baseline khong do
- node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --luat: bo qua baseline: tep _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base a4d0ce1bd15257eb349b111680d8e9624c777330 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --agents --khoang: bo qua baseline: tep _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base a4d0ce1bd15257eb349b111680d8e9624c777330 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --lop: bo qua baseline: tep _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base a4d0ce1bd15257eb349b111680d8e9624c777330 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --dem-migration: bo qua baseline: tep _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base a4d0ce1bd15257eb349b111680d8e9624c777330 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --c4: bo qua baseline: tep _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base a4d0ce1bd15257eb349b111680d8e9624c777330 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --lane-helpers: bo qua baseline: tep _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base a4d0ce1bd15257eb349b111680d8e9624c777330 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --khong-noi --khoang: bo qua baseline: tep _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base a4d0ce1bd15257eb349b111680d8e9624c777330 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --adopt-checks: bo qua baseline: tep _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base a4d0ce1bd15257eb349b111680d8e9624c777330 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --tu-kiem-neo: bo qua baseline: tep _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base a4d0ce1bd15257eb349b111680d8e9624c777330 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 6: E7, E9 failed — khong-noi.diff lệch khoảng commit (E7), và E9 đỏ theo E7 trên bản chép sau đỉnh; hội đồng E7j cũng bác vì còn chỗ nới ngưỡng và timeout. Returned to implementation.
