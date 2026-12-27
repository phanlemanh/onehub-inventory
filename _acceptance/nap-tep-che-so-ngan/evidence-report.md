---
schema_version: 2
feature_slug: nap-tep-che-so-ngan
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 602b0cda2e7ca6897923e50af2a297692cddd27f
human_signoff: Phan Le Manh 2026-12-26
---

# Evidence Report: nap-tep-che-so-ngan

còn 2 mục trong hợp đồng chưa định đoạt — người quyết ở Cổng Bằng chứng

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | test | PASS |
| E7 | AC-7 | test | PASS |
| E8 | AC-8 | test | PASS |
| E9 | AC-1 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-nap-tep-che-so-ngan-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-che-so-ngan/rang/chay.sh
  verified_at: 2026-12-26T07:11:58Z
  output: |
    E1: 3/3 breaks red

- eval: E2
  run_id: E2-xanh-61972
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-che-so-ngan/rang/chay.sh
  verified_at: 2026-12-26T07:11:58Z
  output: |
    E2: 4/4 breaks red

- eval: E3
  run_id: minted-nap-tep-che-so-ngan-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-che-so-ngan/rang/chay.sh
  verified_at: 2026-12-26T07:11:58Z
  output: |
    E3: 6/6 breaks red

- eval: E4
  run_id: minted-nap-tep-che-so-ngan-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-che-so-ngan/rang/chay.sh
  verified_at: 2026-12-26T07:11:58Z
  output: |
    E4: 4/4 breaks red

- eval: E5
  run_id: minted-nap-tep-che-so-ngan-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-che-so-ngan/rang/chay.sh
  verified_at: 2026-12-26T07:11:58Z
  output: |
    E5: 10/10 breaks red

- eval: E6
  run_id: minted-nap-tep-che-so-ngan-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-che-so-ngan/rang/chay.sh
  verified_at: 2026-12-26T07:11:58Z
  output: |
    E6: 7/7 breaks red

- eval: E7
  run_id: E7-xanh-61908
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-che-so-ngan/rang/chay.sh
  verified_at: 2026-12-26T07:11:58Z
  output: |
    E7: 14 signed tests, 4 lines differ from 3e3c91db0

- eval: E8
  run_id: E8-xanh-61917
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-che-so-ngan/rang/chay.sh
  verified_at: 2026-12-26T07:11:58Z
  output: |
    E8: 2/2 breaks red

- eval: E9
  run_id: minted-nap-tep-che-so-ngan-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-che-so-ngan/rang/chay.sh
  verified_at: 2026-12-26T07:11:58Z
  output: |
    src/generated/ontology.ts is up to date (40 entities)

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-che-so-ngan-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-26T07:11:58Z

- cmd: npm run build
  run_id: minted-nap-tep-che-so-ngan-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-26T07:11:58Z

- cmd: DATABASE_URL= make e2e
  run_id: r1-l12-1-20261226071158
  exit_code: 0
  verified_at: 2026-12-26T07:11:58Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval nào được đo là xanh trên cả hai phía. Baseline không đo cho eval nào, nên vòng này không kết luận được bằng phép so A/B rằng các eval có phân biệt code mới với code cũ.

Baseline khong do:

- bash _acceptance/nap-tep-che-so-ngan/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-che-so-ngan/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 26e7b28ff7f22204f0ce2100d16635eef7ca460d — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-che-so-ngan/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-che-so-ngan/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 26e7b28ff7f22204f0ce2100d16635eef7ca460d — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-che-so-ngan/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-che-so-ngan/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 26e7b28ff7f22204f0ce2100d16635eef7ca460d — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-che-so-ngan/rang/chay.sh E4: bo qua baseline: tep _acceptance/nap-tep-che-so-ngan/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 26e7b28ff7f22204f0ce2100d16635eef7ca460d — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-che-so-ngan/rang/chay.sh E5: bo qua baseline: tep _acceptance/nap-tep-che-so-ngan/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 26e7b28ff7f22204f0ce2100d16635eef7ca460d — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-che-so-ngan/rang/chay.sh E6: bo qua baseline: tep _acceptance/nap-tep-che-so-ngan/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 26e7b28ff7f22204f0ce2100d16635eef7ca460d — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-che-so-ngan/rang/chay.sh E7: bo qua baseline: tep _acceptance/nap-tep-che-so-ngan/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 26e7b28ff7f22204f0ce2100d16635eef7ca460d — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-che-so-ngan/rang/chay.sh E8: bo qua baseline: tep _acceptance/nap-tep-che-so-ngan/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 26e7b28ff7f22204f0ce2100d16635eef7ca460d — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-che-so-ngan/rang/chay.sh E9: bo qua baseline: tep _acceptance/nap-tep-che-so-ngan/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 26e7b28ff7f22204f0ce2100d16635eef7ca460d — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: không eval nào đỏ, các lệnh suite đều xanh; verdict PENDING-JUDGMENT, chờ người quyết ở Cổng Bằng chứng.

Ghi chú về giờ: kết quả máy không kèm giờ riêng của từng lệnh. Mọi dòng verified_at dùng chung mốc của vòng này, lấy từ mã lượt e2e r1-l12-1-20261226071158.

### Re-pin lần 1 — 2026-12-27, do ghép b2fa5ee9c sau chữ ký
run_id: repin-20261227T160058Z-50242
sha: 602b0cda2e7ca6897923e50af2a297692cddd27f · suites: 3 lệnh exit 0 · evals: 9/9 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · giữ theo phần đổi từ a936e94 (paths không giao phần đổi, không chạy lại): E1←minted-nap-tep-che-so-ngan-E1-r1, E2←E2-xanh-61972, E3←minted-nap-tep-che-so-ngan-E3-r1, E4←minted-nap-tep-che-so-ngan-E4-r1, E5←minted-nap-tep-che-so-ngan-E5-r1, E6←minted-nap-tep-che-so-ngan-E6-r1, E7←E7-xanh-61908, E8←E8-xanh-61917 · chạy lại theo phần đổi: E9 (vùng bị chạm: src/generated/display.ts)
