---
schema_version: 2
feature_slug: nap-tep-doc-dung-hinh-dang
verdict: REJECT
failed_evals: ["E7"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 2b7e50903a117768cd70bd428606ed804f0baa7d
human_signoff:
---

# Evidence Report: nap-tep-doc-dung-hinh-dang

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-8 | test | PASS |
| E2 | AC-5 | test | PASS |
| E3 | AC-7 | test | PASS |
| E4 | AC-7 | script | PASS |
| E5 | AC-1 | script | PASS |
| E6 | AC-1 | ui-check | PASS |
| E7 | AC-5 | script | REJECT |

Bo test khong chay: eval do E7 (make check, npm run build, DATABASE_URL= make e2e).

## Evidence

- eval: E1
  run_id: minted-nap-tep-doc-dung-hinh-dang-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh
  verified_at: 2026-12-10T17:36:54Z
  output: |
    (runner khong in dong tom tat; lenh ket thuc thanh cong)

- eval: E2
  run_id: minted-nap-tep-doc-dung-hinh-dang-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh
  verified_at: 2026-12-10T17:36:54Z
  output: |
    (runner khong in dong tom tat; lenh ket thuc thanh cong)

- eval: E3
  run_id: minted-nap-tep-doc-dung-hinh-dang-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh
  verified_at: 2026-12-10T17:36:54Z
  output: |
    (runner khong in dong tom tat; lenh ket thuc thanh cong)

- eval: E4
  run_id: minted-nap-tep-doc-dung-hinh-dang-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh
  verified_at: 2026-12-10T17:36:54Z
  output: |
    (runner khong in dong tom tat; lenh ket thuc thanh cong)

- eval: E5
  run_id: minted-nap-tep-doc-dung-hinh-dang-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh
  verified_at: 2026-12-10T17:36:54Z
  output: |
    2 passed (18.6s)

- eval: E6
  run_id: minted-nap-tep-doc-dung-hinh-dang-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-10T17:36:54Z
  screenshot: evidence/E6-step1.png
  observed: |
    step1 (1440 light, nhieu-trang.xlsx 1.500 dòng): the five-step bar spans the full width with "5 Xong" at the right edge. Under the drop zone is "Đọc từ tệp" with three sheet buttons, "Quỹ hàng · 1.500 dòng" highlighted; merge sentence for «Đã bán T11» next to the button "Gộp 2 trang · 1.540 dòng". Preview shows 10 rows, rows 1 and 3 grey, row 4 carries the blue badge "Dòng tiêu đề".
    step2 (1024 dark): same layout and texts, readable on dark; nothing overlaps. step3 (1440 light, sheet Đã bán T11 · 40 dòng chosen): sheet button highlighted, merge sentence names «Quỹ hàng», rows above header dimmed.
    step4 (preview step of o-loi.csv): the line "2 ô lỗi trong tệp — để trống, giữ chữ gốc" shows under the counters, empty Giá and DT cells carry a small dot, button reads "Áp 2 dòng · 3 ô giữ chữ gốc". All matches Expected.
  network_observed: n-a (driver)

- eval: E7
  run_id: minted-nap-tep-doc-dung-hinh-dang-E7-r1
  exit_code: 1
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-10T17:36:54Z
  output: |
    lệch: src/modules/imports/ui/read-from-file.tsx · khuôn ImportWizard · nhóm luong-nhieu-buoc
    không đo được: src/modules/imports/ui/import-wizard.tsx — nhập động
    1 tệp giao diện ngoài bản đồ

Lenh fail khong gan eval: khong co. Lenh `design-floor-khuon.mjs --kiem --root .` da gan cho E7.

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Baseline khong do

- bash _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d0d53c61bf922dab978f232c1d8f670bd5fb808f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d0d53c61bf922dab978f232c1d8f670bd5fb808f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d0d53c61bf922dab978f232c1d8f670bd5fb808f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh E4: bo qua baseline: tep _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d0d53c61bf922dab978f232c1d8f670bd5fb808f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh E5: bo qua baseline: tep _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d0d53c61bf922dab978f232c1d8f670bd5fb808f — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E7 failed — bước chấm khuôn báo tệp src/modules/imports/ui/read-from-file.tsx lệch khuôn ImportWizard (nhóm luong-nhieu-buoc), và import-wizard.tsx không đo được (nhập động). Returned to implementation.
