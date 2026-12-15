---
schema_version: 2
feature_slug: nap-tep-ai-de-xuat
verdict: PENDING-JUDGMENT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 56094a74a3eeabc8a7e2b9bff04426095a9e371f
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
| E8 | AC-8 | judgment | PENDING (hội đồng đề xuất PASS, chờ người chốt) |
| E9 | AC-3 | script | PASS |
| E10 | AC-1 | script | PASS (mang từ vòng 1) |
| E11 | AC-4 | script | PASS (mang từ vòng 1) |
| E12 | AC-5 | script | PASS (mang từ vòng 1) |
| E13 | AC-3 | script | PASS |

không chạy theo hồ sơ: E6

## Evidence

- eval: E1
  run_id: minted-nap-tep-ai-de-xuat-E1-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-15T07:48:54Z
  output: |
    bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E1 — 1 lần chạy, 1 đạt.

- eval: E2
  run_id: minted-nap-tep-ai-de-xuat-E2-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-15T07:48:54Z
  output: |
    bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E2 — 1 lần chạy, 1 đạt.

- eval: E3
  run_id: minted-nap-tep-ai-de-xuat-E3-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-15T07:48:54Z
  output: |
    bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E3 — 1 lần chạy, 1 đạt.

- eval: E5
  run_id: minted-nap-tep-ai-de-xuat-E5-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-15T07:48:54Z
  output: |
    bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E5 — 1 lần chạy, 1 đạt.

- eval: E7
  run_id: minted-nap-tep-ai-de-xuat-E7-r6
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-15T07:48:54Z
  screenshot: evidence/E7-step1.png
  observed: |
    may-doan-1440-light: step Ghép cột, «Còn 2 câu». Row Giá chào (tie): «Cần người» + question, then outlined neutral badge «Máy đoán», one reason line (Diện tích — số từ 38 đến 52 có phần lẻ...), buttons «Là Diện tích» (first) and «Là Giá chào» (the two field-name buttons, per decision). Row Pháp lý: «Máy đoán» badge, reason, «Đúng»/«Không phải». Custom-field block open: Hg shows «Máy đoán» + «Hướng — Đông, Tây, Nam...» + Đúng/Không phải; Phí QL shows «Trường riêng «Phí quản lý» · Số — ...» + Đúng/Không phải (name and type suggested). Text legible.
    may-doan-1024-dark: same content in dark, columns wrapped narrower, «Còn 2 câu» badge below the subtitle, rows on dark tinted ground, badge and button text readable.
    dung-1440-light: after pressing the guess on the tie row, Diện tích is now «Máy sửa / người chốt / Cột 2», Giá chào «Tệp không có», «Còn 1 câu» (down from 2); Pháp lý still asked; Phí QL row now «Số · lưu tên «Phí quản lý»» (Đúng pressed, guess line gone); rows above did not shift. (A sticky header strip appears mid-image: full-page capture artifact.)
    dung-1024-dark: same state in dark, «Còn 1 câu», readable.
    cua-loi-1440-light and 1024-light: guess door failing: step identical to the three-tier draw: «Còn 2 câu», rows Giá chào with «Đúng» / «Là Diện tích» (no Máy đoán badge), Pháp lý with Đúng/Không phải, no «Máy đoán» line, no notice strip, collapsed blocks «15 thông tin...» and «3 cột giữ làm trường riêng...».
    vs design-pass dung-canh: same layout and placement of reason line and buttons; the «Máy đoán» mark is a neutral outlined badge rather than the pink one in the picture (owner decision d-20261214T215042Z-45), the tie row has the two field-named buttons with the guess first (AC-3, Hỏi-3), and the Pháp lý row keeps Đúng/Không phải as in the picture. No contradiction with Expected.
  network_observed: n-a (driver)

- eval: E9
  run_id: minted-nap-tep-ai-de-xuat-E9-r6
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-15T07:48:54Z
  output: |
    3 tệp giao diện ngoài bản đồ

- eval: E13
  run_id: minted-nap-tep-ai-de-xuat-E13-r6
  exit_code: 0
  baseline: n-a
  verifier: không có nguồn
  verified_at: 2026-12-15T07:48:54Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E4
  run_id: minted-nap-tep-ai-de-xuat-E4-r1
  exit_code: 0
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-14T23:29:19Z
  carried_from_round: 1
  # carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E10
  run_id: minted-nap-tep-ai-de-xuat-E10-r1
  exit_code: 0
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-14T23:29:19Z
  carried_from_round: 1
  # carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E11
  run_id: minted-nap-tep-ai-de-xuat-E11-r1
  exit_code: 0
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-14T23:29:19Z
  carried_from_round: 1
  # carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E12
  run_id: minted-nap-tep-ai-de-xuat-E12-r1
  exit_code: 0
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-14T23:29:19Z
  carried_from_round: 1
  # carry-forward tu round 1 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-ai-de-xuat-SUITE-make_check-r6
  exit_code: 0
  verified_at: 2026-12-15T07:48:54Z

- cmd: npm run build
  run_id: minted-nap-tep-ai-de-xuat-SUITE-build-r6
  exit_code: 0
  verified_at: 2026-12-15T07:48:54Z

### Judgment

- eval: E8
  judged_by: hội đồng ba lăng kính (giữ nguyên từ round 3)
  proposal: PASS
  rationale: panel giữ nguyên từ round 3 — inputs không đổi, không chấm lại; rationale xem round đó.
  panel giữ nguyên từ round 3 — inputs không đổi, không chấm lại; rationale xem round 3.
  votes:
    - domain-correctness: PASS (r3)
    - operational-feasibility: PASS (r3)
    - spec-alignment: PASS (r3)
  human_override:  # chi nguoi ghi

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 3 — baseline khong do lai round nay

Eval không-phân-biệt (xanh cả trên HEAD lẫn baseline): E9 (lệnh chấm khuôn thiết kế). Cần viết lại để khẳng định hành vi mới, hoặc xác nhận là regression-guard có chủ ý.

Lệnh suite xanh-cả-hai-phía là regression-guard bình thường, không liệt kê.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E4, E10, E11, E12 pass (carried from here).
Round 6: E1, E2, E3, E5, E7, E9, E13 and suite commands pass on commit 56094a74a; E8 panel carried from round 3, awaiting a human decision.
