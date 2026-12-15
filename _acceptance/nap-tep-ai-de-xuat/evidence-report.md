---
schema_version: 2
feature_slug: nap-tep-ai-de-xuat
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: edc33cfa959c047d77eba91671ab316d8058b9da
human_signoff:
---

# Evidence Report: nap-tep-ai-de-xuat

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-2 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-7 | script | PASS (mang từ vòng 1) |
| E5 | AC-8 | test | PASS |
| E7 | AC-3 | ui-check | PASS |
| E8 | AC-8 | judgment | PASS (đề xuất của hội đồng, chờ người) |
| E9 | AC-3 | script | PASS |
| E10 | AC-1 | script | PASS (mang từ vòng 1) |
| E11 | AC-4 | script | PASS (mang từ vòng 1) |
| E12 | AC-5 | script | PASS (mang từ vòng 1) |
| E13 | AC-3 | script | PASS |

không chạy theo hồ sơ: E6

Round 4 bị REJECT vì review-findings.md có một finding trong hợp đồng mức high (AC-2, che số điện thoại viết bằng chữ số Unicode ngoài ASCII). Finding đó chưa có eval nào bắt được. Chi tiết nằm trong review-findings.md.

## Evidence

- eval: E1
  run_id: minted-nap-tep-ai-de-xuat-E1-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-15T04:28:46Z
  output: |
    lệnh: bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E1
    runs: 1, passes: 1

- eval: E2
  run_id: minted-nap-tep-ai-de-xuat-E2-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-15T04:28:46Z
  output: |
    lệnh: bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E2
    runs: 1, passes: 1

- eval: E3
  run_id: minted-nap-tep-ai-de-xuat-E3-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-15T04:28:46Z
  output: |
    lệnh: bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E3
    runs: 1, passes: 1

- eval: E5
  run_id: minted-nap-tep-ai-de-xuat-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-15T04:28:46Z
  output: |
    lệnh: bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E5
    runs: 1, passes: 1

- eval: E9
  run_id: minted-nap-tep-ai-de-xuat-E9-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-15T04:28:46Z
  output: |
    3 tệp giao diện ngoài bản đồ

- eval: E13
  run_id: r4-l6-1-20261215042846
  exit_code: 0
  baseline: n-a
  verifier: không có nguồn
  verified_at: 2026-12-15T04:28:46Z
  output: |
    lệnh: DATABASE_URL= make e2e
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E7
  run_id: 20261215042846
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-15T04:28:46Z
  screenshot: /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/nt-e-ai-nghia-cot-e291bb/.acceptance-runs/nap-tep-ai-de-xuat/s4-ui/20261215042846/E7-may-doan-1440-light.png
  observed: |
    may-doan-1440-light: step 2 «Ghép cột» of may-doan.csv, badge «Còn 2 câu». Tie row «Giá chào» (Cột 2, values 45,5 / 52,3 / 38,7) shows the question «Giá trị hợp cả Giá chào và Diện tích — cột này là Giá chào?». Below it is the outlined neutral badge «Máy đoán» with one reason line («Diện tích — Số từ 38 đến 52 có phần lè, giống diện tích m².») and two buttons «Là Diện tích» (first) and «Là Giá chào». Row «Pháp lý» (Cột «Số liệu») keeps «Cần người» with «Máy đoán», the reason, and «Đúng» / «Không phải» (the near-name question matches the guess). The «Giữ nguyên» section has custom-field rows. «Hg» has type Chữ and «Máy đoán: Hướng — Đông, Tây, Nam là hướng của căn.» with «Đúng» / «Không phải». «Phí QL» has type Số and «Máy đoán: Trường riêng «Phí quản lý» · Số — …». Text is readable.
    may-doan-1024-dark: same content in the dark theme at 1024. The columns wrap but nothing is cut off. «Còn 2 câu» sits under the heading. The badges, the buttons and the orange «Cần người» rows are all readable on the dark background.
    dung-1440-light: after the presses the badge reads «Còn 1 câu» (down from 2). «Diện tích» is mapped to Cột 2 (source «người chốt»). «Giá chào» is «Giữ nguyên — Tệp không có cột này». Only «Pháp lý» is still yellow with «Máy đoán» and the «Đúng» / «Không phải» pair. The «Hg» guess line is still there, and the «Phí QL» guess line is gone after «Đúng». «Tiếp (2)». The sticky header repeats mid-page (capture artifact).
    dung-1024-dark: same state in dark. «Còn 1 câu», «Tiếp (2)», text readable. The sticky header repeats (capture artifact).
    cua-loi-1440-light and cua-loi-1024-light: the failing fake client gives the three-tier step with no notice banner and no «Máy đoán» line. «Còn 2 câu». «Giá chào» is a yellow row with «Đúng» / «Là Diện tích». «Pháp lý» is a yellow row with «Đúng» / «Không phải». The page shows only «Máy sửa» on «Căn» and the collapsed sections.
    Rows did not jump: the spec's check on row position passed in the run (4 passed).
  network_observed: n-a (driver)

### Eval mang từ round trước (carry-forward)

- eval: E4
  run_id: minted-nap-tep-ai-de-xuat-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-14T23:29:19Z
  carried_from_round: 1
  note: carry-forward từ round 1 — delta không chạm paths của eval

- eval: E10
  run_id: minted-nap-tep-ai-de-xuat-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-14T23:29:19Z
  carried_from_round: 1
  note: carry-forward từ round 1 — delta không chạm paths của eval

- eval: E11
  run_id: minted-nap-tep-ai-de-xuat-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-14T23:29:19Z
  carried_from_round: 1
  note: carry-forward từ round 1 — delta không chạm paths của eval

- eval: E12
  run_id: minted-nap-tep-ai-de-xuat-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-14T23:29:19Z
  carried_from_round: 1
  note: carry-forward từ round 1 — delta không chạm paths của eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-ai-de-xuat-SUITE-make_check-r4
  exit_code: 0
  verified_at: 2026-12-15T04:28:46Z

- cmd: npm run build
  run_id: minted-nap-tep-ai-de-xuat-SUITE-build-r4
  exit_code: 0
  verified_at: 2026-12-15T04:28:46Z

### Judgment

- eval: E8
  judged_by: hội đồng judge (panel giữ nguyên từ round 3 — inputs không đổi, không chấm lại; rationale xem round 3)
  proposal: PASS
  votes:
    - domain-correctness: PASS (r3)
    - operational-feasibility: PASS (r3)
    - spec-alignment: PASS (r3)
  human_override:  # chi nguoi ghi

## Known limits

## Ngoài hợp đồng

## Analyst

carried từ round 3 — baseline không đo lại round này

Eval không-phân-biệt (pass trên cả HEAD lẫn baseline, chứng minh harness chứ không phải feature; viết lại để assert hành vi mới hoặc xác nhận là regression-guard có chủ ý): E9.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E4, E10, E11, E12 chạy và xanh; kết quả được mang sang các round sau.
Round 3: REJECT (ghi nhận ở commit b8bcf2b26, S4 round 3 của nap-tep-ai-de-xuat).
Round 4: mọi eval chạy ở round này xanh, nhưng round bị REJECT vì một finding trong hợp đồng mức high (AC-2): số điện thoại viết bằng chữ số Unicode không phải ASCII (kiểu toán học, mũ trên, Ả Rập) không được tính là chữ số nên đi tới mô hình chưa che. Chuyển lại phần cài đặt.
