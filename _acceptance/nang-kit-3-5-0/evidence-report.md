---
schema_version: 2
feature_slug: nang-kit-3-5-0
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 838e2306f05e4772c2ea9b50ac7e6895d4aeee6a
human_signoff:
---

# Evidence Report: nang-kit-3-5-0

Vòng 1. Mọi eval của hồ sơ đều xanh, nhưng lệnh suite `DATABASE_URL= make e2e` đỏ và không gắn eval nào, nên verdict là REJECT (không có eval nào trong failed_evals).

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
| E11 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-10 | script | PASS |
| E12 | AC-11 | script | PASS |
| E13 | AC-11 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-nang-kit-3-5-0-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-5-0/rang/settings.mjs
  verified_at: 2026-12-04T01:13:57Z
  output: |
    settings: marketplace delivery-loop (phanlemanh/delivery-loop) at ref v3.5.0; the only line changed from origin/main; 6 plugins on, equal to the kit v3.5.0 marketplace

- eval: E2
  run_id: minted-nang-kit-3-5-0-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-5-0/rang/tag.mjs
  verified_at: 2026-12-04T01:13:57Z
  output: |
    tag: v3.5.0 on phanlemanh/delivery-loop peels to 1d35cf2b; 6 plugin versions as in the matrix (5 at 3.5.0)

- eval: E3
  run_id: minted-nang-kit-3-5-0-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-5-0/rang/ci-line.mjs
  verified_at: 2026-12-04T01:13:57Z
  output: |
    ci-line: ci.yml differs from origin/main only in KIT_TAG of the gate job, v3.4.0 -> v3.5.0; ci-kit-tag.patch applied to the base gives HEAD

- eval: E4
  run_id: minted-nang-kit-3-5-0-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-5-0/rang/kiem-ban-cai.mjs
  verified_at: 2026-12-04T01:13:57Z
  output: |
    kiem-ban-cai: kiem-ban-cai.mjs of v3.5.0 --ref v3.5.0 exit 0: TỔNG KẾT: ĐẠT 8/8 — v3.5.0 (1d35cf2b) cài đúng tag

- eval: E5
  run_id: minted-nang-kit-3-5-0-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-5-0/rang/kit-diff.mjs
  verified_at: 2026-12-04T01:13:57Z
  output: |
    kit-diff: 4 kit executors (script.product_map, design.floor, design.khuon, design.ui_check) run files under acceptance-gate/scripts or lib, all present in v3.5.0

- eval: E6
  run_id: minted-nang-kit-3-5-0-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-5-0/rang/gate-control.mjs
  verified_at: 2026-12-04T01:13:57Z
  output: |
    gate-control: on HEAD against origin/main both kits print the same 113 verdict lines

- eval: E7
  run_id: r1-l7-1-20261204011357
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-5-0/rang/signed-cards.mjs
  verified_at: 2026-12-04T01:13:57Z
  output: |
    signed-cards: 112 records signed-off or machine-cleared at 890d1c3f; gate cards of kit v3.4.0 and v3.5.0 byte-identical for 110; 2 records with a red base file differ only by one added «Nền hạ tầng» block

- eval: E8
  run_id: minted-nang-kit-3-5-0-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-5-0/rang/gate-branch.mjs
  verified_at: 2026-12-04T01:13:57Z
  output: |
    gate-branch: kit v3.5.0 (KIT_TAG of ci.yml) ran 4 rules on HEAD against origin/main; 1 VIOLATION lines, all naming nang-kit-3-5-0

- eval: E11
  run_id: 47242365782
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-5-0/rang/ci-run.mjs
  verified_at: 2026-12-04T01:13:57Z
  output: |
    ci-run: gate job of run 47242365782 on 838e2306 ran with KIT_TAG v3.5.0; pre-merge-check rules ran=4

- eval: E9
  run_id: r1-l10-1-20261204011357
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-04T01:13:57Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E10
  run_id: minted-nang-kit-3-5-0-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-5-0/rang/two-way.mjs
  verified_at: 2026-12-04T01:13:57Z
  output: |
    ℹ duration_ms 433841.624041

- eval: E12
  run_id: minted-nang-kit-3-5-0-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-5-0/rang/keys-kiem.mjs
  verified_at: 2026-12-04T01:13:57Z
  output: |
    keys-kiem: so-khoa.cjs --kiem of v3.4.0 (69 keys) and v3.5.0 (72): 0 red, 0 yellow, route_out_of_contract, merge_on_signoff, red_on_base «bật» in both; v3.5.0 adds only suites_after_evals, duong_nen_doc_lai, suite_paths, all «vắng»;

- eval: E13
  run_id: minted-nang-kit-3-5-0-E13-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-5-0/rang/key-reads.mjs
  verified_at: 2026-12-04T01:13:57Z
  output: |
    key-reads: the 3 opt-in keys of v3.5.0 read absent; no evals.yaml declares carry_inputs

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-nang-kit-3-5-0-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-04T01:13:57Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-nang-kit-3-5-0-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 2
  verified_at: 2026-12-04T01:13:57Z
  note: lệnh suite này ĐỎ và không gắn eval nào (evals rỗng), nên không vào failed_evals; đây là lý do của verdict REJECT. Bộ chạy 1488 bài xanh, 1416 bỏ qua, 8 bài đỏ trên các tệp dưới đây. Chưa xác định nguyên nhân; chưa có đo so với cây nền.
  failing: |
    [1024] tools/e2e_templates/suite.ts:116 · man sent · khung axe-sang-toi
    [1440] tests/e2e/cho-trang-giua-chuyen-huong.spec.ts:82
    [1440] tests/e2e/chuan-hoa-mau.spec.ts:240 · AC-2 · one colour per status everywhere
    [1440] tests/e2e/chuan-hoa-sua-o.spec.ts:346 · AC-7 · clicking away saves
    [1440] tests/e2e/dan-tu-excel.spec.ts:249 · thoi-khong-ghi
    [1440] tests/e2e/dang-nhap-khoi.spec.ts:121 · axe-dang-nhap
    [1440] tests/e2e/khung-luoi-nut.spec.ts:202 · Q2 · no page scroll below the grid
    [1440] tests/e2e/sheet.spec.ts:627 · full screen shows only the grid (cuộn trang dư 39 px, kỳ vọng không dư)
  tail: |
    gac-hydration: 0 canh bao
    make: *** [e2e] Error 1

## Known limits

## Ngoài hợp đồng

## Analyst

none — mọi eval feature đều xanh trên cây đang kiểm và không có eval nào xanh trên cả baseline (baseline không đo được, xem dưới).

Baseline khong do
- node _acceptance/nang-kit-3-5-0/rang/settings.mjs: bo qua baseline: tep _acceptance/nang-kit-3-5-0/rang/settings.mjs co o cay dang kiem nhung chua co o merge-base 890d1c3feabf374f9040544dcfcef0232928b92a — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-5-0/rang/tag.mjs: bo qua baseline: tep _acceptance/nang-kit-3-5-0/rang/tag.mjs co o cay dang kiem nhung chua co o merge-base 890d1c3feabf374f9040544dcfcef0232928b92a — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-5-0/rang/ci-line.mjs: bo qua baseline: tep _acceptance/nang-kit-3-5-0/rang/ci-line.mjs co o cay dang kiem nhung chua co o merge-base 890d1c3feabf374f9040544dcfcef0232928b92a — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-5-0/rang/kiem-ban-cai.mjs: bo qua baseline: tep _acceptance/nang-kit-3-5-0/rang/kiem-ban-cai.mjs co o cay dang kiem nhung chua co o merge-base 890d1c3feabf374f9040544dcfcef0232928b92a — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-5-0/rang/kit-diff.mjs: bo qua baseline: tep _acceptance/nang-kit-3-5-0/rang/kit-diff.mjs co o cay dang kiem nhung chua co o merge-base 890d1c3feabf374f9040544dcfcef0232928b92a — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-5-0/rang/gate-control.mjs: bo qua baseline: tep _acceptance/nang-kit-3-5-0/rang/gate-control.mjs co o cay dang kiem nhung chua co o merge-base 890d1c3feabf374f9040544dcfcef0232928b92a — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-5-0/rang/signed-cards.mjs: bo qua baseline: tep _acceptance/nang-kit-3-5-0/rang/signed-cards.mjs co o cay dang kiem nhung chua co o merge-base 890d1c3feabf374f9040544dcfcef0232928b92a — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-5-0/rang/gate-branch.mjs: bo qua baseline: tep _acceptance/nang-kit-3-5-0/rang/gate-branch.mjs co o cay dang kiem nhung chua co o merge-base 890d1c3feabf374f9040544dcfcef0232928b92a — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-5-0/rang/ci-run.mjs: bo qua baseline: tep _acceptance/nang-kit-3-5-0/rang/ci-run.mjs co o cay dang kiem nhung chua co o merge-base 890d1c3feabf374f9040544dcfcef0232928b92a — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- node --test _acceptance/nang-kit-3-5-0/rang/two-way.mjs: bo qua baseline: tep _acceptance/nang-kit-3-5-0/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 890d1c3feabf374f9040544dcfcef0232928b92a — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-5-0/rang/keys-kiem.mjs: bo qua baseline: tep _acceptance/nang-kit-3-5-0/rang/keys-kiem.mjs co o cay dang kiem nhung chua co o merge-base 890d1c3feabf374f9040544dcfcef0232928b92a — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-5-0/rang/key-reads.mjs: bo qua baseline: tep _acceptance/nang-kit-3-5-0/rang/key-reads.mjs co o cay dang kiem nhung chua co o merge-base 890d1c3feabf374f9040544dcfcef0232928b92a — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval chạy một lần, xác định; không có eval nhiều lần.

## Iterations

Round 1: mọi eval E1-E13 xanh; lệnh suite `DATABASE_URL= make e2e` đỏ (8 bài giao diện, không gắn eval nào) nên verdict REJECT. Trả về cho người xem: cần xác định 8 bài đỏ do cây này hay có sẵn từ cây nền.
