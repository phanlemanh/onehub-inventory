---
schema_version: 2
feature_slug: bang-hang-cot-trai-gap
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 6b13b4903460f17221cabf5a1e2a33560a59a79b
human_signoff: Manh Phan 2026-12-18
---

# Evidence Report: bang-hang-cot-trai-gap

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-9 | script | PASS |
| E11 | AC-2 | ui-check | PASS |

## Evidence

- eval: E1
  run_id: minted-bang-hang-cot-trai-gap-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-cot-trai-gap/rang/chay.sh
  verified_at: 2026-12-18T13:56:44Z
  output: |
    1 passed (18.2s)

- eval: E2
  run_id: minted-bang-hang-cot-trai-gap-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-cot-trai-gap/rang/chay.sh
  verified_at: 2026-12-18T13:56:44Z
  output: |
    2 passed (18.1s)

- eval: E3
  run_id: minted-bang-hang-cot-trai-gap-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-cot-trai-gap/rang/chay.sh
  verified_at: 2026-12-18T13:56:44Z
  output: |
    1 passed (14.7s)

- eval: E4
  run_id: minted-bang-hang-cot-trai-gap-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-cot-trai-gap/rang/chay.sh
  verified_at: 2026-12-18T13:56:44Z
  output: |
    1 passed (19.9s)

- eval: E5
  run_id: minted-bang-hang-cot-trai-gap-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-cot-trai-gap/rang/chay.sh
  verified_at: 2026-12-18T13:56:44Z
  output: |
    1 passed (25.3s)

- eval: E6
  run_id: minted-bang-hang-cot-trai-gap-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-cot-trai-gap/rang/chay.sh
  verified_at: 2026-12-18T13:56:44Z
  output: |
    18 passed (48.7s)

- eval: E7
  run_id: minted-bang-hang-cot-trai-gap-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-cot-trai-gap/rang/chay.sh
  verified_at: 2026-12-18T13:56:44Z
  output: |
    2 passed (14.8s)

- eval: E8
  run_id: minted-bang-hang-cot-trai-gap-E8-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-cot-trai-gap/rang/chay.sh
  verified_at: 2026-12-18T13:56:44Z
  output: |
    (script finished clean, no summary line printed)

- eval: E9
  run_id: minted-bang-hang-cot-trai-gap-E9-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-cot-trai-gap/rang/chay.sh
  verified_at: 2026-12-18T13:56:44Z
  output: |
    6 passed (27.3s)

- eval: E10
  run_id: minted-bang-hang-cot-trai-gap-E10-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-18T13:56:44Z
  output: |
    6 tệp giao diện ngoài bản đồ

- eval: E11
  run_id: minted-bang-hang-cot-trai-gap-E11-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-18T13:56:44Z
  screenshot: /Users/manhphan/dev/onehub-inventory/.claude/worktrees/release-commit-search-depth-dcf03f/.acceptance-runs/bang-hang-cot-trai-gap/s4-ui/20261218135644/E11-step1-sau-mo-trang-1440-sang.png
  observed: |
    Frames read from disk and compared with reference ban-thu-cot-trai.jpg and the old column. Group "Bảng hàng" with "Tất cả hàng" on top, label "Dự án", three project rows with building icon, names cut with "…", small chevron at right (right when collapsed, down when open), no background, no counts, no search box; chevrons of project and phân khu sit in one column; toà have no arrow.
    Opened from the path of dãy D25.07: Dự án 2 and phân khu 2.5 open, D25.07 lit, grid filtered. Dark theme readable; dragging the rail widens the column (about 357 px vs 297) without folding; phone sheet at 360 shows the same rows and chevrons; empty floor shows the same group and label plus the empty line. Hover on the chevron shows a light fill only as hover state. Old column showed every toà flat with no chevrons. No contradiction with expected.
  network_observed: n-a (driver)

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-bang-hang-cot-trai-gap-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-18T13:56:44Z

- cmd: npm run build
  run_id: minted-bang-hang-cot-trai-gap-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-18T13:56:44Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-bang-hang-cot-trai-gap-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-12-18T13:56:44Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay.

Non-discriminating (xanh ca tren HEAD lan baseline, chung minh harness chu khong phai feature): E10 (lenh cham khuon thiet ke, config:executors.design.khuon). Nen viet lai de assert hanh vi moi, hoac xac nhan day la regression-guard co chu y.

Baseline khong do: moi eval round nay ghi n-a vi baseline khong do lai (evals.yaml khong doi tu lan do cuoi o round 1).

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1-2: lich su nam o cac round truoc, khong doc lai o round nay.
Round 3: moi eval E1-E11 va ba lenh suite xanh, verdict PASS.

### Re-pin lần 1 — 2026-12-18, do gộp main fe060583 (18c) và 9e3f87bc sau chữ ký Cổng 2
run_id: repin-20261218T162638Z-46715
sha: 6b13b4903460f17221cabf5a1e2a33560a59a79b · suites: 3 lệnh exit 0 · evals: 10/10 eval máy đạt kỳ vọng · ngoài làn máy: E11 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · giữ theo phần đổi từ 36a0820 (paths không giao phần đổi, không chạy lại): E1←minted-bang-hang-cot-trai-gap-E1-r3, E2←minted-bang-hang-cot-trai-gap-E2-r3, E3←minted-bang-hang-cot-trai-gap-E3-r3, E4←minted-bang-hang-cot-trai-gap-E4-r3, E5←minted-bang-hang-cot-trai-gap-E5-r3, E6←minted-bang-hang-cot-trai-gap-E6-r3, E7←minted-bang-hang-cot-trai-gap-E7-r3, E9←minted-bang-hang-cot-trai-gap-E9-r3 · chạy lại theo phần đổi: E8 (vùng bị chạm: src/app/(app)/settings/members/copy.ts), E10 (lệnh mang biến shell — không biết lệnh đọc tệp nào)
