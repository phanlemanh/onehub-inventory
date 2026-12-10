---
schema_version: 2
feature_slug: nap-tep-khai-niem-moi
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 548d44eadce32b88f826b2f0d49d0bf8f95fcabf
human_signoff: Phan Le Manh 2026-12-10
---

# Evidence Report: nap-tep-khai-niem-moi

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
| E10 | AC-10 | judgment | PENDING-JUDGMENT (hội đồng đề xuất PASS, chờ người chốt) |
| E11 | AC-1 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-nap-tep-khai-niem-moi-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs
  verified_at: 2026-12-10T10:23:42Z
  output: |
    on1: 3/3 khái niệm của lần nhập có ở glossary và nhãn, đều own: true; CompanyWorkArea là thực thể, companyId bắt buộc; ImportContext nói ba tầm áp, ImportRun chưa có contexts (NT-D thêm cùng cột); Supplem

- eval: E2
  run_id: minted-nap-tep-khai-niem-moi-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs
  verified_at: 2026-12-10T10:23:42Z
  output: |
    on2: 6/6 khái niệm thấp tầng có ở glossary, nhãn và thực thể; reso đúng 2/2 (Stories, ListingContractDate), own 4/4; Unit 4/4 thuộc tính, Listing 6/6 thuộc tính và 4/4 nguồn; 10/10 thuộc tính mới không bắt

- eval: E3
  run_id: minted-nap-tep-khai-niem-moi-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs
  verified_at: 2026-12-10T10:23:42Z
  output: |
    on3: 0 khái niệm mới mang tên RESO cấm (OriginalListPrice, Furnished, PropertyCondition, Duplex, Quadruplex); LowRiseType không có giá trị Duplex hay Quadruplex

- eval: E4
  run_id: minted-nap-tep-khai-niem-moi-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs
  verified_at: 2026-12-10T10:23:42Z
  output: |
    day: Building nói dãy ở glossary và nhãn (alt Dãy); Unit.buildingKey bắt buộc; không thực thể dãy riêng

- eval: E5
  run_id: minted-nap-tep-khai-niem-moi-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs
  verified_at: 2026-12-10T10:23:42Z
  output: |
    kieu-sinh: src/generated/ontology.ts trùng đầu ra của bộ sinh; xuất đủ 11/11 kiểu mới; 5/5 kiểu nguồn cũ có Supplemented

- eval: E6
  run_id: minted-nap-tep-khai-niem-moi-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-10T10:23:42Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E7
  run_id: minted-nap-tep-khai-niem-moi-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs
  verified_at: 2026-12-10T10:23:42Z
  output: |
    khong-cham: 0 tệp đổi trong db/migrations/, src/app/, src/modules/, src/components/, design/screens/, tests/ ngoài ngoại lệ; events.ts chỉ thêm 10/10 dòng xếp loại value, 0 dòng cũ đổi (nền f95ee7c0)

- eval: E8
  run_id: minted-nap-tep-khai-niem-moi-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs
  verified_at: 2026-12-10T10:23:42Z
  output: |
    nhan-giu: 235/235 mục cũ giữ pref, en, reso, own, kind; alt chỉ thêm; 21 mục mới

- eval: E9
  run_id: minted-nap-tep-khai-niem-moi-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs
  verified_at: 2026-12-10T10:23:42Z
  output: |
    wiki: company-work-area.md có đủ mục bắt buộc của khuôn entity; unit, listing, building, import-run nói 4/4 nhóm thuộc tính mới

- eval: E11
  run_id: minted-nap-tep-khai-niem-moi-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs
  verified_at: 2026-12-10T10:23:42Z
  output: |
    hai-chieu: 10/10 ca phá đỏ đúng thông điệp ghim; vật lành xanh ở 8/8 phép đo

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-nap-tep-khai-niem-moi-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-10T10:23:42Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-nap-tep-khai-niem-moi-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-10T10:23:42Z

### Judgment

- eval: E10
  judged_by: judge panel (3 lens, fresh context) — đề xuất panel, chưa có người chốt
  proposal: PASS
  votes:
    - domain-correctness: PASS — Cả mười khái niệm đối chiếu với glossary.md đều đạt: có định nghĩa tiếng Việt một câu; dòng «của ta» đều ghi «Riêng của ta» (FinishLevel, LotPosition, LowRiseType, PurchaseContractPrice, CompanyWorkArea, ImportContext, AttributeSource); Stories và ListingContractDate dùng đúng tên RESO; dãy dùng lại dòng Building; cột «Not to be confused with» nêu đúng trường RESO gần mà khác nghĩa.
    - operational-feasibility: PASS — Cả mười khái niệm có dòng glossary khớp bảng kết luận, cột «Not to be confused with» đúng. Một chỗ chưa trọn: dãy dùng lại dòng Building, nghĩa «dãy» chỉ là một vế thêm vào định nghĩa toà (dòng dài hơn một câu) và không có dòng riêng; judge coi là đạt vì bảng kết luận là dùng lại cấp toà.
    - spec-alignment: PASS — Cả mười khái niệm có dòng glossary với một câu định nghĩa tiếng Việt, khớp kết luận của bảng (tên RESO cho Stories, ListingContractDate; «Riêng của ta» cho phần còn lại; dãy ghi vào dòng Building); cột «Not to be confused with» nêu đúng các trường gần mà khác nghĩa.
  human_override: Phan Le Manh 2026-12-10 — Đạt

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

### Baseline khong do

- node _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs on1: bo qua baseline: tep _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base f95ee7c0dbc1b62d4b8e59a30c1166cbe0238853 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs on2: bo qua baseline: tep _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base f95ee7c0dbc1b62d4b8e59a30c1166cbe0238853 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs on3: bo qua baseline: tep _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base f95ee7c0dbc1b62d4b8e59a30c1166cbe0238853 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs day: bo qua baseline: tep _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base f95ee7c0dbc1b62d4b8e59a30c1166cbe0238853 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs kieu-sinh: bo qua baseline: tep _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base f95ee7c0dbc1b62d4b8e59a30c1166cbe0238853 — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- node _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs khong-cham: bo qua baseline: tep _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base f95ee7c0dbc1b62d4b8e59a30c1166cbe0238853 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs nhan-giu: bo qua baseline: tep _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base f95ee7c0dbc1b62d4b8e59a30c1166cbe0238853 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs wiki: bo qua baseline: tep _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base f95ee7c0dbc1b62d4b8e59a30c1166cbe0238853 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs hai-chieu: bo qua baseline: tep _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base f95ee7c0dbc1b62d4b8e59a30c1166cbe0238853 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: mọi eval máy xanh; E10 (judgment) chờ người chốt ở Gate 2 nên verdict là PENDING-JUDGMENT.
