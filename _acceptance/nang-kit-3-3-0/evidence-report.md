---
schema_version: 2
feature_slug: nang-kit-3-3-0
verdict: REJECT
failed_evals: ["E9"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 9ecb48b2cbdceb9ad48b779c182bce93a0ac8836
human_signoff:
---

# Evidence Report: nang-kit-3-3-0

Round 2. Kết quả: E9 (make check) đỏ ở bước test, 1 tệp test hỏng trên 187. Một lệnh đỏ, gắn eval E9: make check. Mười eval còn lại và hai lệnh suite xanh.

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
| E9 | AC-9 | script | FAIL |
| E10 | AC-10 | script | PASS |
| E11 | AC-8 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-nang-kit-3-3-0-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-3-0/rang/settings.mjs
  verified_at: 2026-11-29T21:49:35Z
  output: |
    settings: marketplace delivery-loop (phanlemanh/delivery-loop) at ref v3.3.0; the only line changed from origin/main; 6 plugins on, equal to the kit v3.3.0 marketplace

- eval: E2
  run_id: minted-nang-kit-3-3-0-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-3-0/rang/tag.mjs
  verified_at: 2026-11-29T21:49:35Z
  output: |
    tag: v3.3.0 on phanlemanh/delivery-loop peels to c3db0a5c; 6 plugin versions as in the matrix (5 at 3.3.0)

- eval: E3
  run_id: minted-nang-kit-3-3-0-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-3-0/rang/ci-line.mjs
  verified_at: 2026-11-29T21:49:35Z
  output: |
    ci-line: ci.yml differs from origin/main only in KIT_TAG of the gate job, v3.1.1 -> v3.3.0; ci-kit-tag.patch applied to the base gives HEAD

- eval: E4
  run_id: r2-l4-1-20261129214935
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-3-0/rang/kiem-ban-cai.mjs
  verified_at: 2026-11-29T21:49:35Z
  output: |
    kiem-ban-cai: kiem-ban-cai.mjs of v3.3.0 --ref v3.3.0 exit 0: TỔNG KẾT: ĐẠT 8/8 — v3.3.0 (c3db0a5c) cài đúng tag

- eval: E5
  run_id: minted-nang-kit-3-3-0-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-3-0/rang/kit-diff.mjs
  verified_at: 2026-11-29T21:49:35Z
  output: |
    kit-diff: 4 kit executors (script.product_map, design.floor, design.khuon, design.ui_check) run files under acceptance-gate/scripts or lib, all present in v3.3.0

- eval: E6
  run_id: r2-l6-1-20261129214935
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-3-0/rang/gate-control.mjs
  verified_at: 2026-11-29T21:49:35Z
  output: |
    gate-control: on HEAD against origin/main both kits print the same 94 verdict lines

- eval: E7
  run_id: minted-nang-kit-3-3-0-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-3-0/rang/signed-cards.mjs
  verified_at: 2026-11-29T21:49:35Z
  output: |
    signed-cards: 93 records signed-off or machine-cleared at 7e620f0b; gate cards of kit v3.1.1 and v3.3.0 byte-identical for 92; english-query-words differs only in the machine-check count line and one carried-evals line

- eval: E8
  run_id: minted-nang-kit-3-3-0-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-3-0/rang/gate-branch.mjs
  verified_at: 2026-11-29T21:49:35Z
  output: |
    gate-branch: kit v3.3.0 (KIT_TAG of ci.yml) ran 4 rules on HEAD against origin/main; 1 VIOLATION lines, all naming nang-kit-3-3-0

- eval: E11
  run_id: 46314277825
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-3-0/rang/ci-run.mjs
  verified_at: 2026-11-29T21:49:35Z
  output: |
    ci-run: gate job of run 46314277825 on 9ecb48b2 ran with KIT_TAG v3.3.0; pre-merge-check rules ran=4

- eval: E9
  run_id: b4fvflf73
  exit_code: 2
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-11-29T21:49:35Z
  output: |
    Test Files  1 failed | 186 passed (187)
    Tests  2939 passed | 2 skipped (2941)
    Start at  05:56:27
    Duration  209.36s (tests 88%, import 8%, environment 3%, transform 1%)
    make: *** [test] Error 1

- eval: E10
  run_id: minted-nang-kit-3-3-0-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-3-0/rang/two-way.mjs
  verified_at: 2026-11-29T21:49:35Z
  output: |
    node --test: duration_ms 470789.726833, run finished with exit 0

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-nang-kit-3-3-0-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-11-29T21:49:35Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-nang-kit-3-3-0-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-11-29T21:49:35Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — mọi eval feature đều red trên baseline (có phân biệt)

Lưu ý: baseline không đo được cho bất kỳ eval nào (mọi field baseline là n-a), nên câu trên chỉ nghĩa là không có eval nào được xác nhận green-trên-cả-hai.

Baseline khong do

- node _acceptance/nang-kit-3-3-0/rang/settings.mjs: bo qua baseline: tep _acceptance/nang-kit-3-3-0/rang/settings.mjs co o cay dang kiem nhung chua co o merge-base af8632daababe57f935a01619bbaaeacddadc7f9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-3-0/rang/tag.mjs: bo qua baseline: tep _acceptance/nang-kit-3-3-0/rang/tag.mjs co o cay dang kiem nhung chua co o merge-base af8632daababe57f935a01619bbaaeacddadc7f9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-3-0/rang/ci-line.mjs: bo qua baseline: tep _acceptance/nang-kit-3-3-0/rang/ci-line.mjs co o cay dang kiem nhung chua co o merge-base af8632daababe57f935a01619bbaaeacddadc7f9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-3-0/rang/kiem-ban-cai.mjs: bo qua baseline: tep _acceptance/nang-kit-3-3-0/rang/kiem-ban-cai.mjs co o cay dang kiem nhung chua co o merge-base af8632daababe57f935a01619bbaaeacddadc7f9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-3-0/rang/kit-diff.mjs: bo qua baseline: tep _acceptance/nang-kit-3-3-0/rang/kit-diff.mjs co o cay dang kiem nhung chua co o merge-base af8632daababe57f935a01619bbaaeacddadc7f9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-3-0/rang/gate-control.mjs: bo qua baseline: tep _acceptance/nang-kit-3-3-0/rang/gate-control.mjs co o cay dang kiem nhung chua co o merge-base af8632daababe57f935a01619bbaaeacddadc7f9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-3-0/rang/signed-cards.mjs: bo qua baseline: tep _acceptance/nang-kit-3-3-0/rang/signed-cards.mjs co o cay dang kiem nhung chua co o merge-base af8632daababe57f935a01619bbaaeacddadc7f9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-3-0/rang/gate-branch.mjs: bo qua baseline: tep _acceptance/nang-kit-3-3-0/rang/gate-branch.mjs co o cay dang kiem nhung chua co o merge-base af8632daababe57f935a01619bbaaeacddadc7f9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-3-0/rang/ci-run.mjs: bo qua baseline: tep _acceptance/nang-kit-3-3-0/rang/ci-run.mjs co o cay dang kiem nhung chua co o merge-base af8632daababe57f935a01619bbaaeacddadc7f9 — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- node --test _acceptance/nang-kit-3-3-0/rang/two-way.mjs: bo qua baseline: tep _acceptance/nang-kit-3-3-0/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base af8632daababe57f935a01619bbaaeacddadc7f9 — eval moi, chay tren code cu khong phan biet gi

Lệnh fail không gắn eval: không có. Lệnh đỏ duy nhất là make check, gắn E9 (1 tệp test hỏng trên 187; log tóm tắt không nêu tên tệp, cần đọc log đầy đủ của lượt b4fvflf73).

## Variance

none — mọi eval multi-run đều đồng nhất (mọi eval chạy 1 lần, deterministic)

## Iterations

Round 1: E10 failed — bộ đo CI-log đọc nhầm lần chạy khi có nhiều lần chạy trên cùng một commit (theo ghi chú vòng 1). Returned to implementation.
Round 2: E9 failed — make check đỏ ở bước test, 1 tệp test hỏng trên 187; E1–E8, E10, E11 và hai lệnh suite xanh. Returned to implementation.
