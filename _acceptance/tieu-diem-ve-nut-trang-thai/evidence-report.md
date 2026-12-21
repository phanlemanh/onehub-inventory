---
schema_version: 2
feature_slug: tieu-diem-ve-nut-trang-thai
verdict: REJECT
failed_evals: ["E3"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: fc6ca3bf85f8c109b1f33624c782bd52f6281e04
human_signoff:
---

# Evidence Report: tieu-diem-ve-nut-trang-thai

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Round 1. Bo test khong chay: eval do E3 (make check, npm run build, DATABASE_URL= make e2e).

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-1 | test | PASS |
| E3 | AC-2 | test | REJECT |
| E4 | AC-2 | script | PASS |
| E5 | AC-3 | test | PASS |
| E6 | AC-3 | script | PASS |
| E10 | AC-3 | test | PASS |
| E7 | AC-1 | ui-check | PASS |
| E8 | AC-2 | script | PASS |
| E9 | AC-2 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-tieu-diem-ve-nut-trang-thai-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh
  verified_at: 2026-12-21T16:37:20Z
  output: |
    chay.sh don-vi: xanh

- eval: E2
  run_id: minted-tieu-diem-ve-nut-trang-thai-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh
  verified_at: 2026-12-21T16:37:20Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E3
  run_id: minted-tieu-diem-ve-nut-trang-thai-E3-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh
  verified_at: 2026-12-21T16:37:20Z
  output: |
    16 passed (1.7m), 1 skipped
    case 17 (bang-hang-mot-dong-cong-cu.spec.ts:911, bai «anh») bi bo qua
    gac-hydration: 0 canh bao
    chay.sh: not every case ran
  Nguyen nhan: bieu thuc E3 doi khong ca nao bi bo qua; mot ca bi bo qua nen chay.sh dung voi ma loi.

- eval: E4
  run_id: minted-tieu-diem-ve-nut-trang-thai-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh
  verified_at: 2026-12-21T16:37:20Z
  output: |
    hai-chieu: HEAD xanh, ba cách phá đỏ đúng chỗ và đúng lời

- eval: E5
  run_id: minted-tieu-diem-ve-nut-trang-thai-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh
  verified_at: 2026-12-21T16:37:20Z
  output: |
    nhan-cham: ca doi chung chay tren nhan cham, khong ca nao bi bo qua

- eval: E6
  run_id: minted-tieu-diem-ve-nut-trang-thai-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh
  verified_at: 2026-12-21T16:37:20Z
  output: |
    khong-noi: 12 lỗi cài sẵn đều bị bắt; bốn ca, mức chậm và hai ngưỡng còn nguyên, không chờ lâu hơn

- eval: E10
  run_id: minted-tieu-diem-ve-nut-trang-thai-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh
  verified_at: 2026-12-21T16:37:20Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E8
  run_id: minted-tieu-diem-ve-nut-trang-thai-E8-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-21T16:37:20Z
  output: |
    1 tệp giao diện ngoài bản đồ

- eval: E9
  run_id: minted-tieu-diem-ve-nut-trang-thai-E9-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-21T16:37:20Z
  output: |
    design-floor-s4: khong co ma mau tho

- eval: E7
  run_id: minted-tieu-diem-ve-nut-trang-thai-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-21T16:37:20Z
  screenshot: evidence/E7-step2.png
  observed: |
    E7-step2.png (read): sau khi chon «Đang bán», nut o hang cong cu ghi «Đang bán», co vien tieu diem xanh dam quanh nut (focus ring); luoi ve lai 24/60 dong, tat ca «Đang bán». Dia chi (doc tu page.url) = /inventory?status=Active. E7-step3.png (read): sau Enter lan nua khong chuot, danh sach trang thai mo ngay duoi chinh nut «Đang bán» (Moi trang thai 60, Chua du de rao 8, Đang ban 24 co dau tick, Đang giao dich 7, Đã ban 7, Tam ngung 7, Ngung han 7); «Đang bán» duoc danh dau bang dau tick (aria-checked=true); highlight ban phim nam o dong dau «Moi trang thai». Khop Expected. E7-step1-open.png la khung phu (danh sach vua mo lan dau).
  network_observed: clean

## Known limits

## Ngoài hợp đồng

## Analyst

Eval khong phan biet (xanh ca tren HEAD lan baseline): E8, E9. Hai eval nay la regression-guard cua khuon thiet ke va san mau, khong chung minh hanh vi moi cua feature.

Baseline khong do
- bash _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh don-vi: bo qua baseline: tep _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 51ea28c0a5a16d0fb80d84f5594b30cf7a4a19c9 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh trinh-duyet: bo qua baseline: tep _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 51ea28c0a5a16d0fb80d84f5594b30cf7a4a19c9 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh bh4: bo qua baseline: tep _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 51ea28c0a5a16d0fb80d84f5594b30cf7a4a19c9 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh hai-chieu: bo qua baseline: tep _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 51ea28c0a5a16d0fb80d84f5594b30cf7a4a19c9 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh nhan-cham: bo qua baseline: tep _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 51ea28c0a5a16d0fb80d84f5594b30cf7a4a19c9 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh khong-noi: bo qua baseline: tep _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 51ea28c0a5a16d0fb80d84f5594b30cf7a4a19c9 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh ca-tep: bo qua baseline: tep _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 51ea28c0a5a16d0fb80d84f5594b30cf7a4a19c9 — eval moi, chay tren code cu khong phan biet gi

Lenh fail khong gan eval: khong co. Lenh fail duy nhat (bash _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh bh4) gan voi E3.

Judge panels: khong co panel nao duoc de xuat round nay.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E3 failed — bai BH-4 chay 16 passed nhung 1 ca (bai «anh», chup anh) bi bo qua, nen chay.sh bao «not every case ran». Returned to implementation.
