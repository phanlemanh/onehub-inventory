---
schema_version: 2
feature_slug: nang-kit-3-10-0
verdict: REJECT
failed_evals: [E9, E10]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 8428f1cc2656ae988b8f6a2df85d921c3885b0b2
human_signoff:
---

# Evidence Report: nang-kit-3-10-0

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Round 3. Báo cáo này thay toàn bộ báo cáo round 2; lịch sử các round nằm ở mục Iterations. Bộ test không chạy: eval đỏ E9.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS (mang từ vòng 2) |
| E2 | AC-2 | script | PASS (mang từ vòng 2) |
| E3 | AC-3 | script | PASS (mang từ vòng 2) |
| E4 | AC-4 | script | PASS (mang từ vòng 2) |
| E5 | AC-5 | script | PASS (mang từ vòng 2) |
| E12 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS (mang từ vòng 2) |
| E7 | AC-7 | script | PASS (mang từ vòng 2) |
| E8 | AC-8 | script | PASS |
| E9 | AC-8 | script | FAIL |
| E10 | AC-9 | script | FAIL |
| E11 | AC-10 | script | PASS |

## Evidence

- eval: E12
  run_id: r3-l1-1-20261221094431
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-10-0/rang/gate-closure.mjs
  verified_at: 2026-12-21T09:44:31Z
  output: |
    gate-closure: on HEAD against origin/main, kit v3.9.0 full, v3.10.0 full and v3.10.0 core-only print the same 203 verdict lines (rules ran=4); gate cards of nang-kit-3-10-0 byte-identical

- eval: E8
  run_id: minted-nang-kit-3-10-0-E8-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-10-0/rang/gate-branch.mjs
  verified_at: 2026-12-21T09:44:31Z
  output: |
    gate-branch: kit v3.10.0 (KIT_TAG of ci.yml) ran 4 rules on HEAD against origin/main; 1 VIOLATION lines, all naming nang-kit-3-10-0

- eval: E9
  run_id: 50772346739
  exit_code: 2
  baseline: n-a
  verifier: _acceptance/nang-kit-3-10-0/rang/ci-run.mjs
  verified_at: 2026-12-21T09:44:31Z
  output: |
    ci-run: CI run 50772346739 on 8428f1cc not finished (in_progress)
  note: lượt CI trên đúng HEAD chưa xong lúc chấm nên eval không đọc được dòng rules ran của việc gate; chấm lại khi lượt CI đã xong.

- eval: E10
  run_id: minted-nang-kit-3-10-0-E10-r3
  exit_code: 2
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-21T09:44:31Z
  output: |
    make check chạy trên khe phụ (mini-m6-02, may-phu-onehub-inventory); bước lint chỉ có 3 cảnh báo, không có lỗi.
    Bước typecheck dừng: .next/types/validator.ts báo TS2307 ở ba chỗ, không tìm thấy module
    src/app/api/v1/listings/[id]/claim/route.js, src/app/api/v1/listings/[id]/list-agent/route.js
    và src/app/api/v1/web-vitals/route.js.
    make: *** [typecheck] Error 2

- eval: E11
  run_id: minted-nang-kit-3-10-0-E11-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-10-0/rang/two-way.mjs
  verified_at: 2026-12-21T09:44:31Z
  output: |
    node --test: duration_ms 535270.968542; không có bài đỏ.

- eval: E1
  run_id: minted-nang-kit-3-10-0-E1-r2
  exit_code: 0
  verifier: _acceptance/nang-kit-3-10-0/rang/settings.mjs
  verified_at: 2026-12-20T06:25:29Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E2
  run_id: minted-nang-kit-3-10-0-E2-r2
  exit_code: 0
  verifier: _acceptance/nang-kit-3-10-0/rang/tag.mjs
  verified_at: 2026-12-20T06:25:29Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E3
  run_id: minted-nang-kit-3-10-0-E3-r2
  exit_code: 0
  verifier: _acceptance/nang-kit-3-10-0/rang/ci-line.mjs
  verified_at: 2026-12-20T06:25:29Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E4
  run_id: r2-l4-1-20261220062529
  exit_code: 0
  verifier: _acceptance/nang-kit-3-10-0/rang/kiem-ban-cai.mjs
  verified_at: 2026-12-20T06:25:29Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-nang-kit-3-10-0-E5-r2
  exit_code: 0
  verifier: _acceptance/nang-kit-3-10-0/rang/kit-diff.mjs
  verified_at: 2026-12-20T06:25:29Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E6
  run_id: minted-nang-kit-3-10-0-E6-r2
  exit_code: 0
  verifier: _acceptance/nang-kit-3-10-0/rang/s4-args-same.mjs
  verified_at: 2026-12-20T06:25:29Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E7
  run_id: minted-nang-kit-3-10-0-E7-r2
  exit_code: 0
  verifier: _acceptance/nang-kit-3-10-0/rang/dot-shape.mjs
  verified_at: 2026-12-20T06:25:29Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

bo test khong chay: eval do E9

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet) không áp dụng: không eval nào có baseline đo được round này; các eval mới đều baseline n-a. Không eval nào được xác định là không-phân-biệt.

Baseline khong do
- node _acceptance/nang-kit-3-10-0/rang/gate-closure.mjs: bo qua baseline: tep _acceptance/nang-kit-3-10-0/rang/gate-closure.mjs co o cay dang kiem nhung chua co o merge-base eb6aa942eae17a1934fa26d97c15f3c8f998e6af — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-10-0/rang/gate-branch.mjs: bo qua baseline: tep _acceptance/nang-kit-3-10-0/rang/gate-branch.mjs co o cay dang kiem nhung chua co o merge-base eb6aa942eae17a1934fa26d97c15f3c8f998e6af — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-10-0/rang/ci-run.mjs: bo qua baseline: tep _acceptance/nang-kit-3-10-0/rang/ci-run.mjs co o cay dang kiem nhung chua co o merge-base eb6aa942eae17a1934fa26d97c15f3c8f998e6af — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- node --test _acceptance/nang-kit-3-10-0/rang/two-way.mjs: bo qua baseline: tep _acceptance/nang-kit-3-10-0/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base eb6aa942eae17a1934fa26d97c15f3c8f998e6af — eval moi, chay tren code cu khong phan biet gi

Lệnh đỏ không gắn eval: không có. Hai lệnh đỏ đều gắn eval: ci-run.mjs (E9) và make check (E10).

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: BLOCKED — E9 còn chờ lượt CI 50500032496, E11 và E12 quá hạn thời gian.
Round 2: BLOCKED — bộ e2e (DATABASE_URL= make e2e) vượt giới hạn thời gian 60 phút, bị kit dừng; failed_evals rỗng.
Round 3: REJECT — E9 chưa đọc được vì lượt CI trên HEAD 8428f1cc chưa xong; E10 (make check) dừng ở bước typecheck trên khe phụ với ba lỗi TS2307 trong .next/types/validator.ts. E8, E11, E12 xanh; E1–E7 carry-forward từ round 2.
