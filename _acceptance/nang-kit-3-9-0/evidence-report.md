---
schema_version: 2
feature_slug: nang-kit-3-9-0
verdict: BLOCKED
failed_evals: ["E10"]
reason: "Lệnh node _acceptance/nang-kit-3-9-0/rang/kit-diff.mjs (eval E5) chạy xong với mã thoát 1 do không kết nối được github.com (không fetch được tag refs/tags/v3.7.0 của phanlemanh/delivery-loop). Không phải do công cụ giết và không có dấu hiệu timeout. Không chạy lại để chờ pass; không đoán PASS/FAIL của kit-diff."
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 4d8318cf96ec365d5cfd573fddc0986f1e336bda
human_signoff:
---

# Evidence Report: nang-kit-3-9-0

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | BLOCKED |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E11 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-10 | script | FAIL |
| E12 | AC-11 | script | PASS |
| E13 | AC-11 | script | PASS |
| E14 | AC-11 | script | PASS |

Bộ test không chạy: eval đỏ E10 (các lệnh suite `npm run build` và `DATABASE_URL= make e2e` bị bỏ qua vòng này).

Lệnh fail có gắn eval: `node --test _acceptance/nang-kit-3-9-0/rang/two-way.mjs` (E10, mã thoát 1). Không có lệnh fail nào không gắn eval.

## Evidence

- eval: E1
  run_id: minted-nang-kit-3-9-0-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-9-0/rang/settings.mjs
  verified_at: 2026-12-16T13:56:19Z
  output: |
    settings: marketplace delivery-loop (phanlemanh/delivery-loop) at ref v3.9.0; the only line changed from origin/main; 6 plugins on, equal to the kit v3.9.0 marketplace

- eval: E2
  run_id: minted-nang-kit-3-9-0-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-9-0/rang/tag.mjs
  verified_at: 2026-12-16T13:56:19Z
  output: |
    tag: v3.9.0 on phanlemanh/delivery-loop peels to ed50752f; 6 plugin versions as in the matrix (5 at 3.9.0)

- eval: E3
  run_id: minted-nang-kit-3-9-0-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-9-0/rang/ci-line.mjs
  verified_at: 2026-12-16T13:56:19Z
  output: |
    ci-line: ci.yml differs from origin/main only in KIT_TAG of the gate job, v3.7.0 -> v3.9.0; ci-kit-tag.patch applied to the base gives HEAD

- eval: E4
  run_id: r1-l4-1-20261216135619
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-9-0/rang/kiem-ban-cai.mjs
  verified_at: 2026-12-16T13:56:19Z
  output: |
    kiem-ban-cai: kiem-ban-cai.mjs of v3.9.0 --ref v3.9.0 exit 0: TỔNG KẾT: ĐẠT 8/8 — v3.9.0 (ed50752f) cài đúng tag

- eval: E5
  run_id: minted-nang-kit-3-9-0-E5-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/nang-kit-3-9-0/rang/kit-diff.mjs
  verified_at: 2026-12-16T13:56:19Z
  output: |
    BLOCKED (ha tang, khong phai ket qua cua code): khong ket noi duoc github.com port 443,
    khong fetch duoc refs/tags/v3.7.0 cua phanlemanh/delivery-loop.
    Khong phai do cong cu giet, khong co dau hieu timeout. Khong chay lai; khong doan PASS/FAIL cua kit-diff.

- eval: E6
  run_id: minted-nang-kit-3-9-0-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-9-0/rang/gate-control.mjs
  verified_at: 2026-12-16T13:56:19Z
  output: |
    gate-control: on HEAD against origin/main both kits print the same 179 verdict lines

- eval: E7
  run_id: r1-l7-1-20261216135619
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-9-0/rang/signed-cards.mjs
  verified_at: 2026-12-16T13:56:19Z
  output: |
    signed-cards: 178 records signed-off or machine-cleared at 83c53424 (merge-base); gate cards of kit v3.7.0 and v3.9.0 byte-identical for 166, and for the 12 pinned identical outside the new blocks (bang-dieu-kien 9, trong-hop-dong 3)

- eval: E8
  run_id: minted-nang-kit-3-9-0-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-9-0/rang/gate-branch.mjs
  verified_at: 2026-12-16T13:56:19Z
  output: |
    gate-branch: kit v3.9.0 (KIT_TAG of ci.yml) ran 4 rules on HEAD against origin/main; 1 VIOLATION lines, all naming nang-kit-3-9-0

- eval: E11
  run_id: 49813698230
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-9-0/rang/ci-run.mjs
  verified_at: 2026-12-16T13:56:19Z
  output: |
    ci-run: gate job of run 49813698230 on 4d8318cf ran with KIT_TAG v3.9.0; pre-merge-check rules ran=4

- eval: E9
  run_id: minted-nang-kit-3-9-0-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-16T13:56:19Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E10
  run_id: r1-l11-1-20261216135619
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/nang-kit-3-9-0/rang/two-way.mjs
  verified_at: 2026-12-16T13:56:19Z
  output: |
    tests 77, pass 76, fail 1.
    Bài đỏ duy nhất: "E5 kit-diff (a): red when the changed files are not the matrix's" (two-way.mjs:228).
    Nguyên nhân hiển thị: git fetch --depth 1 refs/tags/v3.7.0 của phanlemanh/delivery-loop lỗi
    ("remote did not send all necessary objects", "Failed to traverse parents of commit") khi dựng cặp kit
    trong kit.mjs fetchTag, gọi từ kit-diff.mjs kitPair. Lỗi nằm ở bước lấy kit qua mạng, cùng gốc với E5.

- eval: E12
  run_id: minted-nang-kit-3-9-0-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-9-0/rang/keys-kiem.mjs
  verified_at: 2026-12-16T13:56:19Z
  output: |
    keys-kiem: so-khoa.cjs --kiem of v3.7.0 (76 keys) and v3.9.0 (80): 0 red, 0 yellow, route_out_of_contract, merge_on_signoff, red_on_base, suites_after_evals, pre_push_premerge «bật» and repin_scope «diff» in both; v3.9.0 adds only dev

- eval: E13
  run_id: minted-nang-kit-3-9-0-E13-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-9-0/rang/key-reads.mjs
  verified_at: 2026-12-16T13:56:19Z
  output: |
    key-reads: the 4 config keys of 3.8.0 and 3.9.0 and the 4 of 3.6.0 and 3.5.0 read absent; scripts/doc-ci-trang-thai.cjs reads suites_from_ci as off; scripts/truoc-khi-day.mjs reads pre_push_premerge as on and scripts/lib/lan-khoa.mjs reads

- eval: E14
  run_id: minted-nang-kit-3-9-0-E14-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-9-0/rang/dot-and-scope.mjs
  verified_at: 2026-12-16T13:56:19Z
  output: |
    dot-and-scope: scripts/vung-phu-kho.cjs of v3.9.0 --base 83c53424 (merge-base) exit 0 with the rule on (risk_tiers.stale_scope: paths): vung-phu-kho: 179 hồ sơ · 0 eval mới phủ cả kho (so 83c53424)

## Known limits

## Ngoài hợp đồng

## Analyst

none — mọi eval feature đều red trên baseline (có phân biệt). Lưu ý: không eval nào có baseline đo được (cột baseline đều n-a), nên chưa có bằng chứng phân biệt nào từ baseline; xem mục dưới.

Baseline không đo:

- node _acceptance/nang-kit-3-9-0/rang/settings.mjs: bo qua baseline: tep _acceptance/nang-kit-3-9-0/rang/settings.mjs co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-9-0/rang/tag.mjs: bo qua baseline: tep _acceptance/nang-kit-3-9-0/rang/tag.mjs co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-9-0/rang/ci-line.mjs: bo qua baseline: tep _acceptance/nang-kit-3-9-0/rang/ci-line.mjs co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-9-0/rang/kiem-ban-cai.mjs: bo qua baseline: tep _acceptance/nang-kit-3-9-0/rang/kiem-ban-cai.mjs co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-9-0/rang/kit-diff.mjs: bo qua baseline: tep _acceptance/nang-kit-3-9-0/rang/kit-diff.mjs co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-9-0/rang/gate-control.mjs: bo qua baseline: tep _acceptance/nang-kit-3-9-0/rang/gate-control.mjs co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-9-0/rang/signed-cards.mjs: bo qua baseline: tep _acceptance/nang-kit-3-9-0/rang/signed-cards.mjs co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-9-0/rang/gate-branch.mjs: bo qua baseline: tep _acceptance/nang-kit-3-9-0/rang/gate-branch.mjs co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-9-0/rang/ci-run.mjs: bo qua baseline: tep _acceptance/nang-kit-3-9-0/rang/ci-run.mjs co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- node --test _acceptance/nang-kit-3-9-0/rang/two-way.mjs: bo qua baseline: tep _acceptance/nang-kit-3-9-0/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-9-0/rang/keys-kiem.mjs: bo qua baseline: tep _acceptance/nang-kit-3-9-0/rang/keys-kiem.mjs co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-9-0/rang/key-reads.mjs: bo qua baseline: tep _acceptance/nang-kit-3-9-0/rang/key-reads.mjs co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-9-0/rang/dot-and-scope.mjs: bo qua baseline: tep _acceptance/nang-kit-3-9-0/rang/dot-and-scope.mjs co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval nhiều lượt đều đồng nhất (không eval nào có runs lớn hơn 1).

## Iterations

Round 1: E10 fail và E5 BLOCKED — cùng gốc là không fetch được tag v3.7.0 của phanlemanh/delivery-loop từ github.com (lỗi mạng khi dựng cặp kit). Chưa quay lại implementation; cần chạy lại E5 và E10 khi mạng tới github.com ổn định.
