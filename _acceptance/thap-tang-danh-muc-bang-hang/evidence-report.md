---
schema_version: 2
feature_slug: thap-tang-danh-muc-bang-hang
verdict: REJECT
failed_evals: ["E4"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 59381991340eecb64476faa9f93653a2ccceddac
human_signoff:
---

# Evidence Report: thap-tang-danh-muc-bang-hang

**AC-9 chưa có bằng chứng: E6 chờ tệp danh mục thật của chủ kho.** Lượt chấm này đi trước theo quyết định xếp lượt của giám sát (G-1012-80), không phải lời chủ kho; E6 giữ `status: not-run`, không chạy bằng tệp mẫu hay tệp tự dựng. Hồ sơ không xin chữ ký trọn tới khi E6 chạy.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-3 | script | PASS |
| E3 | AC-6 | script | PASS |
| E4 | AC-5 | script | FAIL |
| E5 | AC-5 | ui-check | PASS |

không chạy theo hồ sơ: E6

bo test khong chay: eval do E4 (make check, npm run build, DATABASE_URL= make e2e).

Lenh fail khong gan eval: khong co. Lenh fail duy nhat la `bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E4`, gan cho E4.

## Evidence

- eval: E1
  run_id: minted-thap-tang-danh-muc-bang-hang-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-10T20:06:00Z
  output: |
    chay.sh: 4 passed case(s) named «nap:»

- eval: E2
  run_id: minted-thap-tang-danh-muc-bang-hang-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-10T20:06:00Z
  output: |
    chay.sh: 8 passed case(s) named «lenh:»

- eval: E3
  run_id: minted-thap-tang-danh-muc-bang-hang-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-10T20:06:00Z
  output: |
    chay.sh: 5 passed case(s) named «khop:»

- eval: E4
  run_id: minted-thap-tang-danh-muc-bang-hang-E4-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-10T20:06:00Z
  output: |
    4 ca «loc: phan-khu-day» chay xong o 4 kho (360, 414, 1024, 1440), ca nao cung qua.
    Sau do teardown (tests/e2e-db/canh-ho-so.ts:75) nem loi: bo test dang nhap da ghi vao _acceptance/ (4 tep:
    evidence/E5-network.txt, E5-step1.png, E5-step2.png, E5-step3.png).
    4 passed (24.7s); 1 error was not a part of any test.
    Nguyen nhan tho: canh ho so cam bo test ghi vao _acceptance/, nen lenh chay.sh E4 thoat khac 0 du ca ca deu qua.

- eval: E5
  run_id: minted-thap-tang-danh-muc-bang-hang-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-10T20:06:00Z
  screenshot: evidence/E5-step1.png
  observed: |
    E5-step1.png (1440): cot thu hai nen "[Du an thap tang thu]" voi "Tat ca", "[Phan khu 1]" sang (con Day LK1, Day LD1) va "[Phan khu 2]" (con Day BT1); luoi 4 dong, "4 / 7 dong". E5-step2.png (360): ngan keo cung cay, ten day nguyen chu. E5-step3.png (360): 4 the, khong khung loi, khong trang thai rong. O loc Block o 1440 cat gia tri thanh "Day LK" (o loc, khong phai ten day).
  network_observed: n-a (driver)

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Baseline khong do
- bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E1: bo qua baseline: tep _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d0d53c61bf922dab978f232c1d8f670bd5fb808f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E2: bo qua baseline: tep _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d0d53c61bf922dab978f232c1d8f670bd5fb808f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E3: bo qua baseline: tep _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d0d53c61bf922dab978f232c1d8f670bd5fb808f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E4: bo qua baseline: tep _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d0d53c61bf922dab978f232c1d8f670bd5fb808f — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E4 failed — 4 ca loc: phan-khu-day deu qua, nhung teardown cua bo test dang nhap bao da ghi 4 tep E5 vao _acceptance/ nen lenh chay.sh E4 thoat khac 0. Returned to implementation.
