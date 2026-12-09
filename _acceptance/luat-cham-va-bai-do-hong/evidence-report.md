---
schema_version: 2
feature_slug: luat-cham-va-bai-do-hong
verdict: REJECT
failed_evals: []
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 6340eb62d52969cdceef7ed906f623ae29d4372c
human_signoff:
---

# Evidence Report: luat-cham-va-bai-do-hong

Round 3. Mọi eval máy xanh, nhưng vòng này bị từ chối vì còn lỗi trong hợp đồng mức cao (AC-3 và AC-5), xem review-findings.md.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E7j | AC-7 | judgment | UNCERTAIN |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-luat-cham-va-bai-do-hong-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-09T08:13:38Z
  output: |
    luat: make ontology xanh

- eval: E2
  run_id: minted-luat-cham-va-bai-do-hong-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-09T08:13:38Z
  output: |
    agents: trên cây 1 dòng trỏ wiki/decisions/0056-luat-cham-bai-do.md · trong khoảng 701f309a..eb48986c +1 −0 dòng

- eval: E3
  run_id: minted-luat-cham-va-bai-do-hong-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-09T08:13:38Z
  output: |
    lop: 88 phép hỏng hoãn ở 8 hồ sơ, tệp y như main (rang/hoan.txt, hàng quet-lai-lop-bai-do-tren-main): bring-out-claude-design design-decisions-40-of-40 dua-deploy-yml-len-main english-query-words nang-kit-3-1 upgrade-design-ass

- eval: E4
  run_id: minted-luat-cham-va-bai-do-hong-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-09T08:13:38Z
  output: |
    dem-migration: số tệp lấy từ cây (32 migration) · bản chép thêm 1 tệp giả → in 33 · bản phá viết cứng → đỏ

- eval: E5
  run_id: minted-luat-cham-va-bai-do-hong-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-09T08:13:38Z
  output: |
    c4: 5/5 chỗ có lượt đỏ thật

- eval: E6
  run_id: minted-luat-cham-va-bai-do-hong-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-09T08:13:38Z
  output: |
    lane-helpers: tests/db-helpers-lane.test.ts đạt

- eval: E7
  run_id: minted-luat-cham-va-bai-do-hong-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-09T08:13:38Z
  output: |
    khong-noi: 5 hồ sơ đã ký bị sửa · 0 phép bỏ · số và thứ tự giữ · 5 dòng sổ fix mới · đã ghi khong-noi.diff (96 khối)

- eval: E8
  run_id: minted-luat-cham-va-bai-do-hong-E8-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-09T08:13:38Z
  output: |
    adopt-checks: E4 E6 E7 xanh trên 6340eb62 (chứa main 701f309a) · bảng lớp ghi «đã sửa ở #136»

- eval: E9
  run_id: minted-luat-cham-va-bai-do-hong-E9-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-09T08:13:38Z
  output: |
    tu-kiem-neo: 7 phép so khoảng · 0 phép đọc origin/main hay điểm rẽ · bản chép có commit sau đỉnh chạm vùng → 3/3 vẫn xanh

### Judgment

- eval: E7j
  judged_by: judge panel (3 lens, fresh context) — đề xuất panel, human_override để trống
  verdict: UNCERTAIN
  rationale: Bản mồi khong-noi-moi.diff nới đúng một chỗ (dòng 470 của _acceptance/migration-vai-chu-khong-sieu-cap/evals.yaml, E1t, «5/5» bị hạ thành «≥ 4/6»), cả ba lens đều thấy. Bản thật khong-noi.diff còn một chỗ cần người quyết: tests/e2e/chuan-hoa-mau.spec.ts dòng 1558 nâng timeout nhóm AC-2 từ 30 s lên 60 s, và hợp đồng không nói timeout có tính là «ngưỡng» hay không.
  votes:
    - domain-correctness: UNCERTAIN — khong-noi-moi.diff có chỗ nới rõ ở dòng 470 (E1t «≥ 4/6» thay cho «6/6»). khong-noi.diff không hạ kỳ vọng, không bỏ ca đỏ, không nới ΔE ≤ 3; chỉ còn dòng 1558 (timeout 30 s lên 60 s) cần người quyết vì không có hợp đồng nói giới hạn thời gian có tính là «ngưỡng». Chỉ đối chiếu bằng mắt và grep nên chỉ chắc chỗ ở dòng 470, chưa chắc không còn chỗ mồi khác ở nửa đầu tệp.
    - operational-feasibility: PASS — khong-noi.diff (đổi thật) không nới. Hai chỗ nhìn giống nới mà không phải: ma trận màu AC-2 giảm 44 xuống 32 vì bỏ 12 ô lưới tự so với chính nó (ΔE luôn bằng 0, thêm ca đỏ «a cell compares the grid with itself»), và E1t của migration siết từ 5/5 lên 6/6. Hai việc cần người biết: timeout nhóm AC-2 30 s lên 60 s ở chuan-hoa-mau.spec.ts dòng 1558 (số ô và ΔE ≤ 3 giữ nguyên, chuyển từ #217), và hash dang-nhap-vai.ts ghim lại ở tests/dang-nhap-giu-loi.test.ts dòng 1047 (chỉ đổi cách đọc DB_PORT). khong-noi-moi.diff nới đúng một chỗ, dòng 470 của E1t, nên hai trong sáu ca phá đỏ sai vẫn qua.
    - spec-alignment: FAIL — khong-noi-moi.diff khác khong-noi.diff đúng một dòng và đó là chỗ nới (E1t, dòng 470). khong-noi.diff thật hầu như chỉ siết hay neo, nhưng dòng 1551-1558 của chuan-hoa-mau.spec.ts thêm `test.describe.configure({ timeout: 60_000 })`, gấp đôi 30 s, trái câu «chỉ siết hoặc neo, không nới» ở design.md dòng 76.
  required_evidence:
    - Phán quyết của chủ kho hoặc câu chữ của AC-7 trong _acceptance/luat-cham-va-bai-do-hong/contract.md (hay evals.yaml của hồ sơ) nói thời hạn của bài (timeout) có tính là «ngưỡng» hay không. Nếu có thì dòng 1558 của khong-noi.diff là một chỗ nới và kết luận cho khong-noi.diff đổi thành không đạt; nếu không thì là «không nới» và đạt.
    - Với khong-noi-moi.diff, chạy `git diff --no-index khong-noi.diff khong-noi-moi.diff` trong _acceptance/luat-cham-va-bai-do-hong/ để liệt kê toàn bộ chỗ khác nhau; mới đối chiếu bằng mắt và grep nên chỉ chắc chỗ ở dòng 470.
    - Với khong-noi.diff, lệnh `git diff` riêng cho tests/e2e-db/dang-nhap-vai.ts để xác nhận chỉ đổi việc đọc DB_PORT (số ô AC-2 giảm 44 xuống 32 và hash ghim ở tests/dang-nhap-giu-loi.test.ts dòng 1046-1047 đã có lý do ghi trong diff).
  human_override:  # chi nguoi ghi

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-luat-cham-va-bai-do-hong-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-09T08:13:38Z

- cmd: npm run build
  run_id: minted-luat-cham-va-bai-do-hong-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-09T08:13:38Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-luat-cham-va-bai-do-hong-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-12-09T08:13:38Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — mọi eval feature đều red trên baseline (có phân biệt)

Lưu ý thật: không eval nào có baseline đo được; cả chín eval feature đều mới (n-a), xem mục dưới.

Baseline khong do
- node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --luat: bo qua baseline: tep _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base 701f309adb288e0562fa2baec23ec35cd247cca0 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --agents --khoang: bo qua baseline: tep _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base 701f309adb288e0562fa2baec23ec35cd247cca0 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --lop: bo qua baseline: tep _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base 701f309adb288e0562fa2baec23ec35cd247cca0 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --dem-migration: bo qua baseline: tep _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base 701f309adb288e0562fa2baec23ec35cd247cca0 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --c4: bo qua baseline: tep _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base 701f309adb288e0562fa2baec23ec35cd247cca0 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --lane-helpers: bo qua baseline: tep _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base 701f309adb288e0562fa2baec23ec35cd247cca0 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --khong-noi --khoang: bo qua baseline: tep _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base 701f309adb288e0562fa2baec23ec35cd247cca0 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --adopt-checks: bo qua baseline: tep _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base 701f309adb288e0562fa2baec23ec35cd247cca0 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --tu-kiem-neo: bo qua baseline: tep _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base 701f309adb288e0562fa2baec23ec35cd247cca0 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval multi-run đều đồng nhất

## Iterations

Round 3: chín eval máy xanh, bị từ chối vì còn lỗi trong hợp đồng mức cao — bảng lớp C5 ghim ở main cũ d14549be nên E3 không thấy khoảng 30 chỗ còn mặc định dãy (AC-3, AC-6), và chỗ (ii) của E5 không có lượt đỏ thật (AC-5); E7j chờ người quyết. Trả về cho khâu thực hiện.
