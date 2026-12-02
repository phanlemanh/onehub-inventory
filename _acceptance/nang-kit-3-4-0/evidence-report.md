---
schema_version: 2
feature_slug: nang-kit-3-4-0
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 41cd1f7404e4694d95e0d74187b9e497c6f185b2
human_signoff: Manh Phan 2026-12-02
---

# Evidence Report: nang-kit-3-4-0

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
  run_id: minted-nang-kit-3-4-0-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-4-0/rang/settings.mjs
  verified_at: 2026-12-02T05:25:53Z
  output: |
    settings: marketplace delivery-loop (phanlemanh/delivery-loop) at ref v3.4.0; the only line changed from origin/main; 6 plugins on, equal to the kit v3.4.0 marketplace

- eval: E2
  run_id: minted-nang-kit-3-4-0-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-4-0/rang/tag.mjs
  verified_at: 2026-12-02T05:25:53Z
  output: |
    tag: v3.4.0 on phanlemanh/delivery-loop peels to a31a44a7; 6 plugin versions as in the matrix (5 at 3.4.0)

- eval: E3
  run_id: minted-nang-kit-3-4-0-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-4-0/rang/ci-line.mjs
  verified_at: 2026-12-02T05:25:53Z
  output: |
    ci-line: ci.yml differs from origin/main only in KIT_TAG of the gate job, v3.3.0 -> v3.4.0; ci-kit-tag.patch applied to the base gives HEAD

- eval: E4
  run_id: minted-nang-kit-3-4-0-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-4-0/rang/kiem-ban-cai.mjs
  verified_at: 2026-12-02T05:25:53Z
  output: |
    kiem-ban-cai: kiem-ban-cai.mjs of v3.4.0 --ref v3.4.0 exit 0: TỔNG KẾT: ĐẠT 8/8 — v3.4.0 (a31a44a7) cài đúng tag

- eval: E5
  run_id: minted-nang-kit-3-4-0-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-4-0/rang/kit-diff.mjs
  verified_at: 2026-12-02T05:25:53Z
  output: |
    kit-diff: 4 kit executors (script.product_map, design.floor, design.khuon, design.ui_check) run files under acceptance-gate/scripts or lib, all present in v3.4.0

- eval: E6
  run_id: minted-nang-kit-3-4-0-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-4-0/rang/gate-control.mjs
  verified_at: 2026-12-02T05:25:53Z
  output: |
    gate-control: on HEAD against origin/main both kits print the same 105 verdict lines

- eval: E7
  run_id: minted-nang-kit-3-4-0-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-4-0/rang/signed-cards.mjs
  verified_at: 2026-12-02T05:25:53Z
  output: |
    signed-cards: 104 records signed-off or machine-cleared at 47a61c12; gate cards of kit v3.3.0 and v3.4.0 byte-identical for 69; 35 records with ui-check frames differ only by one added «Khung ảnh ui-check» line

- eval: E8
  run_id: minted-nang-kit-3-4-0-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-4-0/rang/gate-branch.mjs
  verified_at: 2026-12-02T05:25:53Z
  output: |
    gate-branch: kit v3.4.0 (KIT_TAG of ci.yml) ran 4 rules on HEAD against origin/main; 1 VIOLATION lines, all naming nang-kit-3-4-0

- eval: E11
  run_id: 46816298120
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-4-0/rang/ci-run.mjs
  verified_at: 2026-12-02T05:25:53Z
  output: |
    ci-run: gate job of run 46816298120 on 8df7fc16 ran with KIT_TAG v3.4.0; pre-merge-check rules ran=4

- eval: E9
  run_id: b0x8nvsht
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-02T05:25:53Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E10
  run_id: minted-nang-kit-3-4-0-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-4-0/rang/two-way.mjs
  verified_at: 2026-12-02T05:25:53Z
  output: |
    ℹ duration_ms 797433.088625

- eval: E12
  run_id: minted-nang-kit-3-4-0-E12-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-4-0/rang/keys-kiem.mjs
  verified_at: 2026-12-02T05:25:53Z
  output: |
    keys-kiem: so-khoa.cjs --kiem of v3.4.0 reads ngoai_n_tu_dinh_tuyen as route_out_of_contract, gop_theo_loi_ky as merge_on_signoff, do_san_tren_nen as red_on_base — all «bật», one yellow flag each, 0 red, _acceptance/config.yaml unchan

- eval: E13
  run_id: minted-nang-kit-3-4-0-E13-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-4-0/rang/key-reads.mjs
  verified_at: 2026-12-02T05:25:53Z
  output: |
    key-reads: the gate's red_on_base reader is on with v3.3.0 and v3.4.0; so-khoa.cjs --chuan-hoa exit 0; without so-khoa.cjs beside lib/ it reads off, as the notes warn

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-nang-kit-3-4-0-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-02T05:25:53Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-nang-kit-3-4-0-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-02T05:25:53Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Baseline khong do
- node _acceptance/nang-kit-3-4-0/rang/settings.mjs: bo qua baseline: tep _acceptance/nang-kit-3-4-0/rang/settings.mjs co o cay dang kiem nhung chua co o merge-base 47a61c123d688b4ff77dccda05cf9cb069b2781c — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-4-0/rang/tag.mjs: bo qua baseline: tep _acceptance/nang-kit-3-4-0/rang/tag.mjs co o cay dang kiem nhung chua co o merge-base 47a61c123d688b4ff77dccda05cf9cb069b2781c — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-4-0/rang/ci-line.mjs: bo qua baseline: tep _acceptance/nang-kit-3-4-0/rang/ci-line.mjs co o cay dang kiem nhung chua co o merge-base 47a61c123d688b4ff77dccda05cf9cb069b2781c — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-4-0/rang/kiem-ban-cai.mjs: bo qua baseline: tep _acceptance/nang-kit-3-4-0/rang/kiem-ban-cai.mjs co o cay dang kiem nhung chua co o merge-base 47a61c123d688b4ff77dccda05cf9cb069b2781c — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-4-0/rang/kit-diff.mjs: bo qua baseline: tep _acceptance/nang-kit-3-4-0/rang/kit-diff.mjs co o cay dang kiem nhung chua co o merge-base 47a61c123d688b4ff77dccda05cf9cb069b2781c — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-4-0/rang/gate-control.mjs: bo qua baseline: tep _acceptance/nang-kit-3-4-0/rang/gate-control.mjs co o cay dang kiem nhung chua co o merge-base 47a61c123d688b4ff77dccda05cf9cb069b2781c — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-4-0/rang/signed-cards.mjs: bo qua baseline: tep _acceptance/nang-kit-3-4-0/rang/signed-cards.mjs co o cay dang kiem nhung chua co o merge-base 47a61c123d688b4ff77dccda05cf9cb069b2781c — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-4-0/rang/gate-branch.mjs: bo qua baseline: tep _acceptance/nang-kit-3-4-0/rang/gate-branch.mjs co o cay dang kiem nhung chua co o merge-base 47a61c123d688b4ff77dccda05cf9cb069b2781c — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-4-0/rang/ci-run.mjs: bo qua baseline: tep _acceptance/nang-kit-3-4-0/rang/ci-run.mjs co o cay dang kiem nhung chua co o merge-base 47a61c123d688b4ff77dccda05cf9cb069b2781c — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- node --test _acceptance/nang-kit-3-4-0/rang/two-way.mjs: bo qua baseline: tep _acceptance/nang-kit-3-4-0/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 47a61c123d688b4ff77dccda05cf9cb069b2781c — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-4-0/rang/keys-kiem.mjs: bo qua baseline: tep _acceptance/nang-kit-3-4-0/rang/keys-kiem.mjs co o cay dang kiem nhung chua co o merge-base 47a61c123d688b4ff77dccda05cf9cb069b2781c — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-4-0/rang/key-reads.mjs: bo qua baseline: tep _acceptance/nang-kit-3-4-0/rang/key-reads.mjs co o cay dang kiem nhung chua co o merge-base 47a61c123d688b4ff77dccda05cf9cb069b2781c — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: a kit cache whose tag is not the real one was reused by the measures. Returned to implementation (fixed in 8df7fc16).
Round 2: all 13 evals and both suite commands pass on 8df7fc16; verdict PASS.

### Re-pin lần 1 — 2026-12-02, do gộp main #162 (design-assembly 0.112.0) sau lượt chấm 2
run_id: repin-20261202T055151Z-94131
sha: 9f54f9aa305fdda31728b4581f5bf36e2be8ba73 · suites: 3 lệnh exit 0 · evals: 13/13 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)

### Re-pin lần 2 — 2026-12-02, do gộp main #163 (khai plugin design-assembly) sau chữ ký; lần trước đỏ vì CI chưa xong
run_id: repin-20261202T081940Z-90816
sha: 41cd1f7404e4694d95e0d74187b9e497c6f185b2 · suites: 3 lệnh exit 0 · evals: 13/13 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)
