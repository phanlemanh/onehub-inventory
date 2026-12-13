---
schema_version: 2
feature_slug: nang-kit-3-8-0
verdict: BLOCKED
failed_evals: []
reason: "DATABASE_URL= make e2e: lenh chay qua 30 phut chua xong (mac dinh 30 phut vi repo khong khai long_running cho e2e trong evals.yaml). Lenh duoc day xuong nen (moved to background), khong bi cong cu giet, khong phai killedByTool. Chua chay lai, chua giet tien trinh cua nguoi khac."
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 4359e0cac15693ce5745a68c2417d5b71be5faa2
human_signoff:
---

# Evidence Report: nang-kit-3-8-0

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
| E10 | AC-10 | script | PASS |
| E12 | AC-11 | script | PASS |
| E13 | AC-11 | script | PASS |
| E14 | AC-11 | script | PASS |

không chạy theo hồ sơ: E11

## Evidence

- eval: E1
  run_id: minted-nang-kit-3-8-0-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-8-0/rang/settings.mjs
  verified_at: 2026-12-13T12:37:40Z
  output: |
    settings: marketplace delivery-loop (phanlemanh/delivery-loop) at ref v3.8.0; the only line changed from origin/main; 6 plugins on, equal to the kit v3.8.0 marketplace

- eval: E2
  run_id: minted-nang-kit-3-8-0-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-8-0/rang/tag.mjs
  verified_at: 2026-12-13T12:37:40Z
  output: |
    tag: v3.8.0 on phanlemanh/delivery-loop peels to 5c653064; 6 plugin versions as in the matrix (5 at 3.8.0)

- eval: E3
  run_id: minted-nang-kit-3-8-0-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-8-0/rang/ci-line.mjs
  verified_at: 2026-12-13T12:37:40Z
  output: |
    ci-line: ci.yml differs from origin/main only in KIT_TAG of the gate job, v3.7.0 -> v3.8.0; ci-kit-tag.patch applied to the base gives HEAD

- eval: E4
  run_id: r1-l4-1-20261213123740
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-8-0/rang/kiem-ban-cai.mjs
  verified_at: 2026-12-13T12:37:40Z
  output: |
    kiem-ban-cai: kiem-ban-cai.mjs of v3.8.0 --ref v3.8.0 exit 0: TỔNG KẾT: ĐẠT 8/8 — v3.8.0 (5c653064) cài đúng tag

- eval: E5
  run_id: minted-nang-kit-3-8-0-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-8-0/rang/kit-diff.mjs
  verified_at: 2026-12-13T12:37:40Z
  output: |
    kit-diff: 4 kit executors (script.product_map, design.floor, design.khuon, design.ui_check) run files under acceptance-gate/scripts or lib, all present in v3.8.0

- eval: E6
  run_id: r1-l6-1-20261213123740
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-8-0/rang/gate-control.mjs
  verified_at: 2026-12-13T12:37:40Z
  output: |
    gate-control: on HEAD against origin/main both kits print the same 167 verdict lines

- eval: E7
  run_id: r1-l7-1-20261213123740
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-8-0/rang/signed-cards.mjs
  verified_at: 2026-12-13T12:37:40Z
  output: |
    signed-cards: 166 records signed-off or machine-cleared at d74769a0 (merge-base); gate cards of kit v3.7.0 and v3.8.0 byte-identical for all 166

- eval: E8
  run_id: r1-l8-1-20261213123740
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-8-0/rang/gate-branch.mjs
  verified_at: 2026-12-13T12:37:40Z
  output: |
    gate-branch: kit v3.8.0 (KIT_TAG of ci.yml) ran 4 rules on HEAD against origin/main; 1 VIOLATION lines, all naming nang-kit-3-8-0

- eval: E9
  run_id: minted-nang-kit-3-8-0-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-13T12:37:40Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E10
  run_id: bx239nvji
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-8-0/rang/two-way.mjs
  verified_at: 2026-12-13T12:37:40Z
  output: |
    ℹ duration_ms 718703.073041

- eval: E12
  run_id: minted-nang-kit-3-8-0-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-8-0/rang/keys-kiem.mjs
  verified_at: 2026-12-13T12:37:40Z
  output: |
    keys-kiem: so-khoa.cjs --kiem of v3.7.0 (76 keys) and v3.8.0 (77): 0 red, 0 yellow, route_out_of_contract, merge_on_signoff, red_on_base, suites_after_evals, pre_push_premerge «bật» in both; repin_scope: diff, repin_retry: 1 in both; v3

- eval: E13
  run_id: minted-nang-kit-3-8-0-E13-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-8-0/rang/key-reads.mjs
  verified_at: 2026-12-13T12:37:40Z
  output: |
    key-reads: the 1 opt-in key of v3.8.0 (suite_long_running) and the 4 of 3.6.0 and 3.5.0 read absent; scripts/doc-ci-trang-thai.cjs reads suites_from_ci as off; scripts/truoc-khi-day.mjs reads pre_push_premerge as on and scripts/lib/lan-khoa

- eval: E14
  run_id: minted-nang-kit-3-8-0-E14-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-8-0/rang/dot-and-scope.mjs
  verified_at: 2026-12-13T12:37:40Z
  output: |
    dot-and-scope: scripts/vung-phu-kho.cjs of v3.8.0 --base d74769a0 (merge-base) exit 0 with the rule on (risk_tiers.stale_scope: paths): vung-phu-kho: 167 hồ sơ · 0 eval mới phủ cả kho (so d74769a0)

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-nang-kit-3-8-0-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-13T12:37:40Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-nang-kit-3-8-0-SUITE-DATABASE_URL_make_e2e-r1
  result: BLOCKED, khong co ket qua (xem reason o frontmatter)
  verified_at: 2026-12-13T12:37:40Z
  output: |
    Khong co dong ket thuc nao: tep dau ra nen /private/tmp/claude-501/-Users-manh-macmini-dev-delivery-loop/21b7b3c3-3183-42aa-90f1-505d81321939/tasks/bxpigfxkx.output van rong (0 byte) sau hon 30 phut theo doi. Lenh duoc day xuong nen luc 19:59 va tien trinh chrome-headless-shell cua Playwright van dang chay luc 20:30:36.

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Baseline khong do:

- node _acceptance/nang-kit-3-8-0/rang/settings.mjs: bo qua baseline: tep _acceptance/nang-kit-3-8-0/rang/settings.mjs co o cay dang kiem nhung chua co o merge-base d74769a0b292d26ff510b73f6862980fd7222487 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-8-0/rang/tag.mjs: bo qua baseline: tep _acceptance/nang-kit-3-8-0/rang/tag.mjs co o cay dang kiem nhung chua co o merge-base d74769a0b292d26ff510b73f6862980fd7222487 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-8-0/rang/ci-line.mjs: bo qua baseline: tep _acceptance/nang-kit-3-8-0/rang/ci-line.mjs co o cay dang kiem nhung chua co o merge-base d74769a0b292d26ff510b73f6862980fd7222487 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-8-0/rang/kiem-ban-cai.mjs: bo qua baseline: tep _acceptance/nang-kit-3-8-0/rang/kiem-ban-cai.mjs co o cay dang kiem nhung chua co o merge-base d74769a0b292d26ff510b73f6862980fd7222487 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-8-0/rang/kit-diff.mjs: bo qua baseline: tep _acceptance/nang-kit-3-8-0/rang/kit-diff.mjs co o cay dang kiem nhung chua co o merge-base d74769a0b292d26ff510b73f6862980fd7222487 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-8-0/rang/gate-control.mjs: bo qua baseline: tep _acceptance/nang-kit-3-8-0/rang/gate-control.mjs co o cay dang kiem nhung chua co o merge-base d74769a0b292d26ff510b73f6862980fd7222487 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-8-0/rang/signed-cards.mjs: bo qua baseline: tep _acceptance/nang-kit-3-8-0/rang/signed-cards.mjs co o cay dang kiem nhung chua co o merge-base d74769a0b292d26ff510b73f6862980fd7222487 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-8-0/rang/gate-branch.mjs: bo qua baseline: tep _acceptance/nang-kit-3-8-0/rang/gate-branch.mjs co o cay dang kiem nhung chua co o merge-base d74769a0b292d26ff510b73f6862980fd7222487 — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- node --test _acceptance/nang-kit-3-8-0/rang/two-way.mjs: bo qua baseline: tep _acceptance/nang-kit-3-8-0/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base d74769a0b292d26ff510b73f6862980fd7222487 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-8-0/rang/keys-kiem.mjs: bo qua baseline: tep _acceptance/nang-kit-3-8-0/rang/keys-kiem.mjs co o cay dang kiem nhung chua co o merge-base d74769a0b292d26ff510b73f6862980fd7222487 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-8-0/rang/key-reads.mjs: bo qua baseline: tep _acceptance/nang-kit-3-8-0/rang/key-reads.mjs co o cay dang kiem nhung chua co o merge-base d74769a0b292d26ff510b73f6862980fd7222487 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-8-0/rang/dot-and-scope.mjs: bo qua baseline: tep _acceptance/nang-kit-3-8-0/rang/dot-and-scope.mjs co o cay dang kiem nhung chua co o merge-base d74769a0b292d26ff510b73f6862980fd7222487 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: moi eval may (E1-E10, E12-E14) xanh; E11 khai khong chay theo ho so; lenh suite `DATABASE_URL= make e2e` chay qua 30 phut chua xong nen BLOCKED (ha tang, khong phai loi code). Can chay lai e2e voi thoi han dai hon (khai long_running cho e2e trong evals.yaml) roi verify lai.
