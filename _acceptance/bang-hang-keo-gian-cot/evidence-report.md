---
schema_version: 2
feature_slug: bang-hang-keo-gian-cot
verdict: PENDING-JUDGMENT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 849be98c31fcc8750ba1fb55d23b1a3cc6d2e58a
human_signoff:
---

# Evidence Report: bang-hang-keo-gian-cot

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

còn 4 mục trong hợp đồng chưa định đoạt — người quyết ở Cổng Bằng chứng

Vòng 3. Mọi eval máy đều đạt; verdict là PENDING-JUDGMENT vì còn các phát hiện trong `review-findings.md` (bốn mục trong hợp đồng, hai mục ngoài hợp đồng) cần người đọc ở Cổng 2.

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
| E12 | AC-10 | script | PASS |
| E10 | AC-1 | ui-check | PASS |
| E11 | AC-1 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-bang-hang-keo-gian-cot-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-19T21:41:33Z
  output: |
    đạt: E1 kéo bằng chuột, ngón tay, ít cột; chiều đỏ

- eval: E2
  run_id: minted-bang-hang-keo-gian-cot-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-19T21:41:33Z
  output: |
    đạt: E2 bàn phím; chiều đỏ

- eval: E3
  run_id: minted-bang-hang-keo-gian-cot-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-19T21:41:33Z
  output: |
    đạt: E3 trả một cột; chiều đỏ

- eval: E4
  run_id: minted-bang-hang-keo-gian-cot-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-19T21:41:33Z
  output: |
    đạt: E4 trả mọi cột bằng chuột và bàn phím; chiều đỏ

- eval: E5
  run_id: minted-bang-hang-keo-gian-cot-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-19T21:41:33Z
  output: |
    đạt: E5 tải lại, thẻ mới, nơi, trạng thái, giá trị hỏng, chặn chỗ nhớ; chiều đỏ

- eval: E6
  run_id: minted-bang-hang-keo-gian-cot-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-19T21:41:33Z
  output: |
    đạt: E6 tám ca, 640 px, hẹp nhất; chiều đỏ

- eval: E7
  run_id: minted-bang-hang-keo-gian-cot-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-19T21:41:33Z
  output: |
    đạt: E7 bài cũ inventory-width

- eval: E8
  run_id: minted-bang-hang-keo-gian-cot-E8-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-19T21:41:33Z
  output: |
    đạt: E8 tám việc, đầu cột thẳng ô, axe; chiều đỏ

- eval: E9
  run_id: minted-bang-hang-keo-gian-cot-E9-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-19T21:41:33Z
  output: |
    đạt: E9 mốc sai đỏ với «cannot read tests/e2e/bang-hang-mot-dong-cong-cu.spec.ts at 0000000»

- eval: E12
  run_id: minted-bang-hang-keo-gian-cot-E12-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-19T21:41:33Z
  output: |
    đạt: E12 hai bảng thử trên một trang; chiều đỏ

- eval: E11
  run_id: minted-bang-hang-keo-gian-cot-E11-r3
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-19T21:41:33Z
  output: |
    7 tệp giao diện ngoài bản đồ

- eval: E10
  run_id: 20261219214133
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-19T21:41:33Z
  screenshot: evidence/E10-step1-sau-1440-re-mep.png
  observed: |
    Cac frame da mo bang Read. SAU/1440-re-mep: vach xanh chinh o mep phai cot Du an, chi o hang dau cot (header+o loc), ten du an con cat "Vinhomes Ocean Pa...". SAU/1440-dang-keo: mot vach doc xanh suot tu header den chan bang tai x~865 (cho se dung), cot chua doi (Du an van 585-755, Phan khu cu), khong con vach thu hai; ban-thu cung vach nay nhung con them vach hover o 755. SAU/1440-da-keo: Du an rong, "Vinhomes Ocean Park 1" doc tron, cac cot khac (Can, Toa, Phan khu, Trang thai, Gia chao) giu nguyen rong, dau cot "Du an" x595 thang voi o x594. SAU/1440-hien-thi-mo: menu Hien thi co "Nhom theo Toa" va "Tra be rong cot ve mac dinh" cung mot nhom tren, roi nhom "Hien cot"; giong ban-thu. SAU/1440-tieu-diem-phim: khung xanh bao quanh mep phai cot Du an o header, thay ro. SAU/1440-dung-yen-het-muc: Can va Toa keo rong het muc (~375px moi cot), Du an van thay mot phan, thanh cuon ngang con thumb ngan => con cho cuon; khung tieu diem o mep phai. SAU/1440-da-keo-toi: che do toi doc duoc, chu sang tren nen toi, vach xanh o mep Du an, nut Hien thi co vong tieu diem ro. SAU/1024-da-keo: Du an rong, "Vinhomes Ocean Park 1" doc tron, thanh cuon ngang con. TRUOC/1440-mo-trang: khong co vach, "Vinhomes Ocean Pa..." bi cat. Ban-thu (re-mep, dang-keo, da-keo, hien-thi-mo) khop sau; khac biet nho: sau khong ve vach hover thua luc dang keo (tot hon), va frame dung-yen-het-muc cua ban-thu o trang thai cot Du an cat con sau o trang thai khac, khong mau thuan.
  network_observed: n-a (driver)

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-bang-hang-keo-gian-cot-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-19T21:41:33Z

- cmd: npm run build
  run_id: minted-bang-hang-keo-gian-cot-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-19T21:41:33Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-bang-hang-keo-gian-cot-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-12-19T21:41:33Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên HEAD lẫn baseline, chứng minh harness chứ không phải tính năng):
- E11 (`node "$R/scripts/design-floor-khuon.mjs" --kiem --root .`): xanh ở cả hai phía; xác nhận là regression-guard có chủ ý của bước chấm khuôn, không assert hành vi mới.

Baseline khong do
- bash _acceptance/bang-hang-keo-gian-cot/rang/chay.sh E1: bo qua baseline: tep _acceptance/bang-hang-keo-gian-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-keo-gian-cot/rang/chay.sh E2: bo qua baseline: tep _acceptance/bang-hang-keo-gian-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-keo-gian-cot/rang/chay.sh E3: bo qua baseline: tep _acceptance/bang-hang-keo-gian-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-keo-gian-cot/rang/chay.sh E4: bo qua baseline: tep _acceptance/bang-hang-keo-gian-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-keo-gian-cot/rang/chay.sh E5: bo qua baseline: tep _acceptance/bang-hang-keo-gian-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-keo-gian-cot/rang/chay.sh E6: bo qua baseline: tep _acceptance/bang-hang-keo-gian-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-keo-gian-cot/rang/chay.sh E7: bo qua baseline: tep _acceptance/bang-hang-keo-gian-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-keo-gian-cot/rang/chay.sh E8: bo qua baseline: tep _acceptance/bang-hang-keo-gian-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-keo-gian-cot/rang/chay.sh E9: bo qua baseline: tep _acceptance/bang-hang-keo-gian-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-keo-gian-cot/rang/chay.sh E12: bo qua baseline: tep _acceptance/bang-hang-keo-gian-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: bốn phát hiện, trả về cho bên làm (xem commit 65d0b0f8).
Round 2: năm phát hiện, trả về cho bên làm (xem commit ea341e6d).
Round 3: mọi eval máy đạt trên 849be98c; còn phát hiện trong hợp đồng và ngoài hợp đồng chờ người quyết ở Cổng 2, verdict PENDING-JUDGMENT.
