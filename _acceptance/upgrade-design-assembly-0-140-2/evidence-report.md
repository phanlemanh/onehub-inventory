---
schema_version: 2
feature_slug: upgrade-design-assembly-0-140-2
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 2953217327ec98f25d745a33aa1e43e198140e5e
human_signoff: Phan Le Manh 2026-12-11
---

# Evidence Report: upgrade-design-assembly-0-140-2

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-2 | script | PASS |
| E4 | AC-3 | script | PASS |
| E5 | AC-3 | script | PASS |
| E6 | AC-4 | script | PASS |
| E7 | AC-4 | script | PASS |
| E8 | AC-5 | script | PASS |
| E9 | AC-5 | script | PASS |
| E10 | AC-6 | script | PASS |
| E11 | AC-6 | script | PASS |
| E12 | AC-7 | script | PASS |
| E13 | AC-7 | script | PASS |
| E14 | AC-8 | script | PASS |
| E15 | AC-8 | script | PASS |
| E16 | AC-9 | script | PASS |
| E17 | AC-9 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-upgrade-design-assembly-0-140-2-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-11T10:26:08Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E2
  run_id: r1-l2-1-20261211102608
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-140-2/rang/do.mjs
  verified_at: 2026-12-11T10:26:08Z
  output: |
    gate: the gate holds 28 decisions by 47 checks; determinism rate: 79/115 (69%) (at a01f1df221c4)

- eval: E3
  run_id: minted-upgrade-design-assembly-0-140-2-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-140-2/rang/two-way.mjs
  verified_at: 2026-12-11T10:26:08Z
  output: |
    held: gate with theme without the release-notes check (red: gate: the gate said «design-assembly: 28 decisions held by 46 checks, each seen failing on a changed copy»

- eval: E4
  run_id: minted-upgrade-design-assembly-0-140-2-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-140-2/rang/do.mjs
  verified_at: 2026-12-11T10:26:08Z
  output: |
    tool: tools/design-assembly is the plugin's version 0.140.2, 77 files, tree 9e5c82443e94; the stamp says the same; mk/design-assembly.mk is the template's; the installed plugin is 0.140.2 and names that tree in its release ledger

- eval: E5
  run_id: minted-upgrade-design-assembly-0-140-2-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-140-2/rang/two-way.mjs
  verified_at: 2026-12-11T10:26:08Z
  output: |
    held: tool with no plugin folder (red: tool: cannot read the installed plugin at /nonexistent/design-assembly)

- eval: E6
  run_id: minted-upgrade-design-assembly-0-140-2-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-140-2/rang/do.mjs
  verified_at: 2026-12-11T10:26:08Z
  output: |
    notes: design/theme.json lays release-notes once; design/release-notes.md opens with «## 2026-12-11: upgraded to design-assembly 0.140.2», which names the step 0.112.0 -> 0.140.2, 40 tool files and the plugin (at a01f1df221c4)

- eval: E7
  run_id: r1-l7-1-20261211102608
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-140-2/rang/two-way.mjs
  verified_at: 2026-12-11T10:26:08Z
  output: |
    held: the gate with a shallow checkout that cannot reach main (red: ledger-shapes: what this branch adds cannot be read, so a component file or a row made by hand it adds would pass unseen: a shallow checkout, and git could not fetch its br

- eval: E8
  run_id: r1-l8-1-20261211102608
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-140-2/rang/do.mjs
  verified_at: 2026-12-11T10:26:08Z
  output: |
    states: each of the 115 decisions has the same state at 1c411a0d (0.112.0) and at HEAD (0.140.2) (at a01f1df221c4)

- eval: E9
  run_id: minted-upgrade-design-assembly-0-140-2-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-140-2/rang/two-way.mjs
  verified_at: 2026-12-11T10:26:08Z
  output: |
    held: states with HEAD loses the checks of raw-table (red: states: raw-table is held at BASE and claimed at HEAD)

- eval: E10
  run_id: minted-upgrade-design-assembly-0-140-2-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-140-2/rang/do.mjs
  verified_at: 2026-12-11T10:26:08Z
  output: |
    changes: from where it leaves main the branch changes 63 files, all in the matrix; 40 of them are the tool's, as the notes say, and the gate step is unchanged (at a01f1df221c4)

- eval: E11
  run_id: bmno5gi7q
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-140-2/rang/two-way.mjs
  verified_at: 2026-12-11T10:26:08Z
  output: |
    held: changes with branch changes a file outside the matrix (red: changes: the branch changes README.md, outside the matrix)

- eval: E12
  run_id: minted-upgrade-design-assembly-0-140-2-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-140-2/rang/do.mjs
  verified_at: 2026-12-11T10:26:08Z
  output: |
    audit: the installed plugin's audit says coverage: 70 of 71 core decisions answered (20 held and re-run here, 35 claimed and not re-run, 15 recorded) at 1c411a0d and at HEAD (at a01f1df221c4)

- eval: E13
  run_id: minted-upgrade-design-assembly-0-140-2-E13-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-140-2/rang/two-way.mjs
  verified_at: 2026-12-11T10:26:08Z
  output: |
    held: audit with the ledger without error-copy (red: audit: HEAD says coverage: 69 of 71 core decisions answered (20 held and re-run here, 35 claimed and not re-run, 14 recorded), not coverage: 70 of 71 core decisions answered (20 held and

- eval: E14
  run_id: minted-upgrade-design-assembly-0-140-2-E14-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-140-2/rang/do.mjs
  verified_at: 2026-12-11T10:26:08Z
  output: |
    lengths: src/app/globals.css sets --list-row 2.75rem (design/defaults.json: owner-verdicts-2026-12-04) and --focus-ring-width 3px; none of 571 files of src/ and 11685 files of 29 packages carries data-slot="table-row" or uses either length,

- eval: E15
  run_id: r1-l15-1-20261211102608
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-140-2/rang/two-way.mjs
  verified_at: 2026-12-11T10:26:08Z
  output: |
    held: lengths with a stylesheet the page imports reads the list row's height (red: lengths: node_modules/probe-sheet/rows.css uses a length of the block, so the block changes what it draws)

- eval: E16
  run_id: minted-upgrade-design-assembly-0-140-2-E16-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-11T10:26:08Z
  output: |
    design floor: no raw hex on the interface files the branch touches

- eval: E17
  run_id: minted-upgrade-design-assembly-0-140-2-E17-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-140-2/rang/two-way.mjs
  verified_at: 2026-12-11T10:26:08Z
  output: |
    held: floor with a raw hex in a component (red: design-floor S4: hex thô src/app/probe-hex.tsx:1 #ff0000)

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-upgrade-design-assembly-0-140-2-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-11T10:26:08Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-upgrade-design-assembly-0-140-2-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-11T10:26:08Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh trên cả HEAD lẫn baseline):
- E16 (R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-s4.mjs" --root .): đây là regression-guard có chủ ý của sàn thiết kế; chiều đỏ của nó do E17 giữ.

Baseline khong do:
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- node _acceptance/upgrade-design-assembly-0-140-2/rang/do.mjs gate: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-140-2/rang/do.mjs co o cay dang kiem nhung chua co o merge-base 1c411a0df92d3dda8a89454f21b03f6b77d6dfb5 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-140-2/rang/two-way.mjs --only gate: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-140-2/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 1c411a0df92d3dda8a89454f21b03f6b77d6dfb5 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-140-2/rang/do.mjs tool: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-140-2/rang/do.mjs co o cay dang kiem nhung chua co o merge-base 1c411a0df92d3dda8a89454f21b03f6b77d6dfb5 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-140-2/rang/two-way.mjs --only tool: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-140-2/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 1c411a0df92d3dda8a89454f21b03f6b77d6dfb5 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-140-2/rang/do.mjs notes: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-140-2/rang/do.mjs co o cay dang kiem nhung chua co o merge-base 1c411a0df92d3dda8a89454f21b03f6b77d6dfb5 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-140-2/rang/two-way.mjs --only notes: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-140-2/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 1c411a0df92d3dda8a89454f21b03f6b77d6dfb5 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-140-2/rang/do.mjs states: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-140-2/rang/do.mjs co o cay dang kiem nhung chua co o merge-base 1c411a0df92d3dda8a89454f21b03f6b77d6dfb5 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-140-2/rang/two-way.mjs --only states: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-140-2/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 1c411a0df92d3dda8a89454f21b03f6b77d6dfb5 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-140-2/rang/do.mjs changes: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-140-2/rang/do.mjs co o cay dang kiem nhung chua co o merge-base 1c411a0df92d3dda8a89454f21b03f6b77d6dfb5 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-140-2/rang/two-way.mjs --only changes: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-140-2/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 1c411a0df92d3dda8a89454f21b03f6b77d6dfb5 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-140-2/rang/do.mjs audit: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-140-2/rang/do.mjs co o cay dang kiem nhung chua co o merge-base 1c411a0df92d3dda8a89454f21b03f6b77d6dfb5 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-140-2/rang/two-way.mjs --only audit: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-140-2/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 1c411a0df92d3dda8a89454f21b03f6b77d6dfb5 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-140-2/rang/do.mjs lengths: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-140-2/rang/do.mjs co o cay dang kiem nhung chua co o merge-base 1c411a0df92d3dda8a89454f21b03f6b77d6dfb5 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-140-2/rang/two-way.mjs --only lengths: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-140-2/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 1c411a0df92d3dda8a89454f21b03f6b77d6dfb5 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-140-2/rang/two-way.mjs --only floor: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-140-2/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 1c411a0df92d3dda8a89454f21b03f6b77d6dfb5 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: tất cả 17 eval đạt; không có eval nào thất bại.

### Re-pin lần 1 — 2026-12-11, do ghim một lần ở đầu hàng gộp sau chữ ký Cổng Bằng chứng, main 0b1cc7c4
run_id: repin-20261211T145522Z-39063
sha: 2953217327ec98f25d745a33aa1e43e198140e5e · suites: 3 lệnh exit 0 · evals: 17/17 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · giữ theo phần đổi từ a01f1df (paths không giao phần đổi, không chạy lại): E3←minted-upgrade-design-assembly-0-140-2-E3-r1, E4←minted-upgrade-design-assembly-0-140-2-E4-r1, E5←minted-upgrade-design-assembly-0-140-2-E5-r1, E6←minted-upgrade-design-assembly-0-140-2-E6-r1, E7←r1-l7-1-20261211102608, E9←minted-upgrade-design-assembly-0-140-2-E9-r1, E13←minted-upgrade-design-assembly-0-140-2-E13-r1 · chạy lại theo phần đổi: E1 (lệnh trùng một suite chung — suite luôn chạy), E2 (vùng bị chạm: design/export/system/README.md), E8 (vùng bị chạm: design/export/system/README.md), E10 (vùng bị chạm: DESIGN.md), E11 (vùng bị chạm: DESIGN.md), E12 (vùng bị chạm: design/export/system/README.md), E14 (vùng bị chạm: src/app/(app)/inventory-view.ts), E15 (vùng bị chạm: src/app/(app)/inventory-view.ts), E16 (lệnh mang biến shell — không biết lệnh đọc tệp nào), E17 (vùng bị chạm: _acceptance/config.yaml)
