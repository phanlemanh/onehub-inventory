---
schema_version: 2
feature_slug: han-phan-e2e-db-120
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 6376292bb2c3a51388e4d61232aaa98f110cf608
human_signoff: Phan Le Manh 2026-12-29
---

# Evidence Report: han-phan-e2e-db-120

Kết luận PASS ở round 2. Ba lệnh suite chạy lại trong round này đều đạt. E1, E2 và E3 không chạy lại: kết quả được mang từ round 1 vì phần thay đổi giữa hai round không chạm đường dẫn của các eval.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS (mang từ vòng 1) |
| E2 | AC-2 | script | PASS (mang từ vòng 1) |
| E3 | AC-3 | script | PASS (mang từ vòng 1) |

## Evidence

- eval: E1
  run_id: minted-han-phan-e2e-db-120-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/han-phan-e2e-db-120/rang/chay.sh
  verified_at: 2026-12-28T11:08:52Z
  carried_from_round: 1
  output: |
    carry-forward từ round 1 — delta không chạm paths của eval
    đạt: khối (AC-5) 4 ca

- eval: E2
  run_id: minted-han-phan-e2e-db-120-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/han-phan-e2e-db-120/rang/chay.sh
  verified_at: 2026-12-28T11:08:52Z
  carried_from_round: 1
  output: |
    carry-forward từ round 1 — delta không chạm paths của eval
    đạt: đổi tệp khác đỏ với «src/x.ts: tệp ngoài danh sách»

- eval: E3
  run_id: minted-han-phan-e2e-db-120-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/han-phan-e2e-db-120/rang/chay.sh
  verified_at: 2026-12-28T11:08:52Z
  carried_from_round: 1
  output: |
    carry-forward từ round 1 — delta không chạm paths của eval
    đạt: thêm một ca bỏ qua đỏ với «khác bản đã duyệt ở dòng»

### Lệnh suite (hồi quy)

Máy không cấp giờ riêng cho từng lệnh suite của round 2. Giờ ở ba khối dưới lấy từ dấu giờ nằm trong mã lượt của `make e2e`.

- cmd: make check
  run_id: bz63nh3rm
  exit_code: 0
  verified_at: 2026-12-28T12:18:47Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- cmd: npm run build
  run_id: minted-han-phan-e2e-db-120-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-28T12:18:47Z

- cmd: DATABASE_URL= make e2e
  run_id: r2-l3-1-20261228121847
  exit_code: 0
  verified_at: 2026-12-28T12:18:47Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

## Known limits

## Ngoài hợp đồng

Còn 3 mục mức thấp mang từ round 1, chờ người quyết ở Gate 2. Nội dung nằm trong `review-findings.md`.

## Analyst

carried tu round 1 — baseline khong do lai round nay

Không eval nào bị ghi là xanh trên cả HEAD lẫn baseline. Baseline của cả ba eval là n-a, nên chưa eval nào được chứng minh là đỏ trên code cũ.

### Baseline không đo

Ở round 1, baseline của E1, E2 và E3 bị bỏ qua vì tệp `_acceptance/han-phan-e2e-db-120/rang/chay.sh` chưa có ở merge-base `fb963a11454d6a2f83395ccbdc0902393304024e`. Đây là eval mới, chạy trên code cũ không phân biệt được gì.

## Variance

none — không eval nào chạy nhiều lượt.

## Iterations

Round 1 (bản `a13fa5a82`): E1, E2, E3 đạt; `make check` và `npm run build` đạt; `DATABASE_URL= make e2e` đỏ 1 bài (`mot-khoi-mot-kieu.spec.ts:581`, khổ 1440, hai lần bấm cách nhau 828 so với ngưỡng 600). Kết luận REJECT. Bản đọc vết ở `evidence/vong-1-make-e2e.md` cho rằng đó là nhịp bấm của chính bài kiểm trên máy đang tải, và hàng này không chạm bài ấy.

Round 2 (bản `6376292bb`): `make check`, `npm run build` và `DATABASE_URL= make e2e` đạt; E1, E2, E3 mang từ round 1. Đuôi output của `make e2e` không in số bài, nên báo cáo không nêu số. Kết luận PASS.
