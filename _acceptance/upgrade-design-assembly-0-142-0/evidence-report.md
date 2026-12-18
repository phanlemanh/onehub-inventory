---
schema_version: 2
feature_slug: upgrade-design-assembly-0-142-0
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: a7ef24678b2c0f0571ceef51e5331ce16fd1c650
human_signoff: Phan Le Manh 2026-12-18
---

# Evidence Report: upgrade-design-assembly-0-142-0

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

## Evidence

- eval: E1
  run_id: r1-l1-1-20261217220800
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-17T22:08:00Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E2
  run_id: r1-l2-1-20261217220800
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-142-0/rang/do.mjs
  verified_at: 2026-12-17T22:08:00Z
  output: |
    gate: the gate holds 28 decisions by 47 checks; determinism rate: 80/119 (67%) (at cd21d2818ea1)

- eval: E3
  run_id: bmjb3glt7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-142-0/rang/two-way.mjs
  verified_at: 2026-12-17T22:08:00Z
  output: |
    held: gate with theme without the release-notes check (red: gate: the gate said «design-assembly: 28 decisions held by 46 checks, each seen failing on a changed copy» ...

- eval: E4
  run_id: minted-upgrade-design-assembly-0-142-0-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-142-0/rang/do.mjs
  verified_at: 2026-12-17T22:08:00Z
  output: |
    tool: tools/design-assembly is the plugin's version 0.142.0, 77 files, tree acc559253bd3; the stamp says the same; mk/design-assembly.mk is the template's; the installed plugin is 0.142.0 and names that tree in its release ledger

- eval: E5
  run_id: minted-upgrade-design-assembly-0-142-0-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-142-0/rang/two-way.mjs
  verified_at: 2026-12-17T22:08:00Z
  output: |
    held: tool with no plugin folder (red: tool: cannot read the installed plugin at /nonexistent/design-assembly)

- eval: E6
  run_id: minted-upgrade-design-assembly-0-142-0-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-142-0/rang/do.mjs
  verified_at: 2026-12-17T22:08:00Z
  output: |
    notes: design/release-notes.md opens with «## 2026-12-12: upgraded to design-assembly 0.142.0», which names the step 0.140.2 -> 0.142.0, 1 tool file and the plugin, on top of the notes of 3b016c4a as they were (at cd21d2818ea1)

- eval: E7
  run_id: minted-upgrade-design-assembly-0-142-0-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-142-0/rang/two-way.mjs
  verified_at: 2026-12-17T22:08:00Z
  output: |
    held: notes with notes that count 2 tool files (red: notes: the top entry of design/release-notes.md does not say «- tool files: 1»)

- eval: E8
  run_id: minted-upgrade-design-assembly-0-142-0-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-142-0/rang/do.mjs
  verified_at: 2026-12-17T22:08:00Z
  output: |
    states: each of the 119 decisions has the same state at 3b016c4a (0.140.2) and at HEAD (0.142.0) (at cd21d2818ea1)

- eval: E9
  run_id: minted-upgrade-design-assembly-0-142-0-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-142-0/rang/two-way.mjs
  verified_at: 2026-12-17T22:08:00Z
  output: |
    held: states with HEAD loses the checks of raw-table (red: states: raw-table is held at BASE and claimed at HEAD)

- eval: E10
  run_id: minted-upgrade-design-assembly-0-142-0-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-142-0/rang/do.mjs
  verified_at: 2026-12-17T22:08:00Z
  output: |
    waiting: each of the 36 questions of design/waiting keeps the mark 0.140.2 gives it and has no problem at HEAD; a question of references that shows pictures is taken and its pictures are in its mark, and the tool refuses one with no picture

- eval: E11
  run_id: minted-upgrade-design-assembly-0-142-0-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-142-0/rang/two-way.mjs
  verified_at: 2026-12-17T22:08:00Z
  output: |
    held: waiting with a tool that takes a question showing the change and saying why it does not (red: waiting: the tool takes a question that shows the change and says why it does not)

- eval: E12
  run_id: minted-upgrade-design-assembly-0-142-0-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-142-0/rang/do.mjs
  verified_at: 2026-12-17T22:08:00Z
  output: |
    changes: from where it leaves main the branch changes 19 files, all in the matrix; 1 of them is the tool's, as the notes say, and the gate step is unchanged (at cd21d2818ea1)

- eval: E13
  run_id: minted-upgrade-design-assembly-0-142-0-E13-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-142-0/rang/two-way.mjs
  verified_at: 2026-12-17T22:08:00Z
  output: |
    held: changes with branch changes a file outside the matrix (red: changes: the branch changes README.md, outside the matrix)

- eval: E14
  run_id: minted-upgrade-design-assembly-0-142-0-E14-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-142-0/rang/do.mjs
  verified_at: 2026-12-17T22:08:00Z
  output: |
    audit: the installed plugin's audit says coverage: 70 of 71 core decisions answered (20 held and re-run here, 35 claimed and not re-run, 15 recorded) at 3b016c4a and at HEAD (at cd21d2818ea1)

- eval: E15
  run_id: r1-l15-1-20261217220800
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-142-0/rang/two-way.mjs
  verified_at: 2026-12-17T22:08:00Z
  output: |
    held: audit with the ledger without error-copy (red: audit: HEAD says coverage: 69 of 71 core decisions answered (20 held and re-run here, 35 claimed and not re-run, 14 recorded), not coverage: 70 of 71 ...

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-upgrade-design-assembly-0-142-0-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-17T22:08:00Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-upgrade-design-assembly-0-142-0-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-17T22:08:00Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Baseline khong do:
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- node _acceptance/upgrade-design-assembly-0-142-0/rang/do.mjs gate: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-142-0/rang/do.mjs co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-142-0/rang/two-way.mjs --only gate: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-142-0/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-142-0/rang/do.mjs tool: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-142-0/rang/do.mjs co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-142-0/rang/two-way.mjs --only tool: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-142-0/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-142-0/rang/do.mjs notes: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-142-0/rang/do.mjs co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-142-0/rang/two-way.mjs --only notes: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-142-0/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-142-0/rang/do.mjs states: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-142-0/rang/do.mjs co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-142-0/rang/two-way.mjs --only states: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-142-0/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-142-0/rang/do.mjs waiting: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-142-0/rang/do.mjs co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-142-0/rang/two-way.mjs --only waiting: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-142-0/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-142-0/rang/do.mjs changes: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-142-0/rang/do.mjs co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-142-0/rang/two-way.mjs --only changes: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-142-0/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-142-0/rang/do.mjs audit: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-142-0/rang/do.mjs co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-142-0/rang/two-way.mjs --only audit: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-142-0/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: all 15 evals passed on cd21d2818ea1; no judgment item, no variance. Findings outside the contract are listed in review-findings.md for Gate 2.

### Re-pin lần 1 — 2026-12-18, do chạy lại vì máy: origin/main trên máy phụ đã lên 40b7a75f6; main 40b7a75f6 (PR 347, 349) gộp vào nhánh sau lượt chấm
run_id: repin-20261217T234311Z-39951
sha: a7ef24678b2c0f0571ceef51e5331ce16fd1c650 · suites: 3 lệnh exit 0 · evals: 15/15 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · giữ theo phần đổi từ cd21d28 (paths không giao phần đổi, không chạy lại): E2←r1-l2-1-20261217220800, E3←bmjb3glt7, E4←minted-upgrade-design-assembly-0-142-0-E4-r1, E5←minted-upgrade-design-assembly-0-142-0-E5-r1, E6←minted-upgrade-design-assembly-0-142-0-E6-r1, E7←minted-upgrade-design-assembly-0-142-0-E7-r1, E8←minted-upgrade-design-assembly-0-142-0-E8-r1, E9←minted-upgrade-design-assembly-0-142-0-E9-r1, E10←minted-upgrade-design-assembly-0-142-0-E10-r1, E11←minted-upgrade-design-assembly-0-142-0-E11-r1, E14←minted-upgrade-design-assembly-0-142-0-E14-r1, E15←r1-l15-1-20261217220800 · chạy lại theo phần đổi: E1 (lệnh trùng một suite chung — suite luôn chạy), E12 (vùng bị chạm: _acceptance/bang-hang-cot-trai-gap/du-bao.json), E13 (vùng bị chạm: _acceptance/bang-hang-cot-trai-gap/du-bao.json)
