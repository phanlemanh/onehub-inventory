---
schema_version: 2
feature_slug: du-lieu-thu
verdict: PENDING-JUDGMENT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: cd470f61e6d4624a2a015fb43c1553a54b2bd491
human_signoff:
---

# Evidence Report: du-lieu-thu

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-4 | test | PASS |
| E6 | AC-5 | test | PASS |
| E7 | AC-6 | test | PASS |
| E8 | AC-7 | test | PASS |
| E9 | AC-8 | script | PASS |
| E10 | AC-9 | script | PASS |
| E11 | AC-10 | script | PASS |
| E12 | AC-10 | judgment | PASS (đề xuất của hội đồng, chờ người chốt) |

## Evidence

- eval: E1
  run_id: minted-du-lieu-thu-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-14T13:42:02Z
  output: |
    kho: eight counts twice, address masked, no database

- eval: E2
  run_id: minted-du-lieu-thu-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-14T13:42:02Z
  output: |
    (không có dòng tóm tắt; lệnh thoát sạch)

- eval: E3
  run_id: minted-du-lieu-thu-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-14T13:42:02Z
  output: |
    (không có dòng tóm tắt; lệnh thoát sạch)

- eval: E4
  run_id: minted-du-lieu-thu-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-14T13:42:02Z
  output: |
    (không có dòng tóm tắt; lệnh thoát sạch)

- eval: E5
  run_id: minted-du-lieu-thu-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-14T13:42:02Z
  output: |
    (không có dòng tóm tắt; lệnh thoát sạch)

- eval: E6
  run_id: minted-du-lieu-thu-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-14T13:42:02Z
  output: |
    (không có dòng tóm tắt; lệnh thoát sạch)

- eval: E7
  run_id: minted-du-lieu-thu-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-14T13:42:02Z
  output: |
    (không có dòng tóm tắt; lệnh thoát sạch)

- eval: E8
  run_id: minted-du-lieu-thu-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-14T13:42:02Z
  output: |
    (không có dòng tóm tắt; lệnh thoát sạch)

- eval: E9
  run_id: minted-du-lieu-thu-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-14T13:42:02Z
  output: |
    cach-dung: all three refused before connecting; the control run connected

- eval: E10
  run_id: minted-du-lieu-thu-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-14T13:42:02Z
  output: |
    chi-ban-thu: another project refused before connecting

- eval: E11
  run_id: minted-du-lieu-thu-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-14T13:42:02Z
  output: |
    huong-dan: fifteen sections whole, three waiting parts named, sign-in as chosen

- eval: E12
  judged_by: judge panel (3 lens, fresh context)
  verdict: PASS
  reasoning: Hội đồng đề xuất PASS; chưa có người chốt.
  panel_proposal: PASS
  votes:
    - domain-correctness: PASS — Cả ba vế đạt. (1) Bốn vai, sáu trạng thái hàng và sáu kết quả cuộc gọi trên trang khớp từng chữ với pref trong labels.yaml. «Chủ bán nơi khác» khớp WithdrawnSoldElsewhere, vì labels.yaml không có nhãn riêng cho kết quả cuộc gọi này. (2) Mọi số trong «Kỳ vọng» khớp bảng «Dữ liệu ra» của design.md và AC-5, gồm 14 link cho Trưởng nhóm, Đã gửi rỗng cho Đầu khách mới, 6 cuộc gọi, 50 liên hệ cho Đầu khách, Quản trị sàn thấy 0 liên hệ, 3 nhãn và 3 căn chờ. 24+8+7+7+7+7 cộng đúng 60 hàng. (3) Trang chỉ dùng `[Tên]`, `0900 000 0xx`, `@example.test`, `ten+…@…` và `c***@ten-mien`, không có tên, số hay e-mail trông như của người thật.
    - operational-feasibility: PASS — Tên vai (Đầu chủ, Đầu khách, Trưởng nhóm, Quản trị sàn), sáu trạng thái hàng và sáu kết quả cuộc gọi trên trang đều trùng nhãn `pref` trong labels.yaml. Các số «Kỳ vọng» khớp design.md và AC-5: 14 link cho Trưởng nhóm, «Đã gửi» rỗng cho Đầu khách mới, 6 cuộc gọi, 50 liên hệ, Quản trị sàn không thấy Liên hệ. Trang chỉ dùng `[Tên]`, `0900 000 0xx`, `@example.test` và `ten+…@…`, không có tên, số hay e-mail thật. Một điểm lệch nhỏ nằm ngoài ba nhóm nhãn được hỏi: trang viết «Mở số», còn labels.yaml có `RevealOwnerPhone` là «Hiện số».
    - spec-alignment: PASS — Nhãn khớp labels.yaml: bốn vai, sáu trạng thái, sáu kết quả cuộc gọi, và các tên màn, nút như «Chủ nhà của căn», «Cuộc gọi chủ nhà», «Nhật ký quản trị», «Bảng quyền», «Về tay», «Giá chốt». Các số «Kỳ vọng» khớp «Dữ liệu ra» của design.md và AC-5: 14 link cho Trưởng nhóm, 0 link và «Đã gửi» rỗng cho Đầu khách mới, 6 cuộc gọi, 50 liên hệ, 11 thành viên, và Quản trị sàn không thấy Liên hệ. Trang chỉ dùng `[Tên]`, `0900 000 0xx`, `@example.test`, `ten+…@…` và e-mail dạng che `c***@ten-mien`, không có dữ liệu cá nhân thật.
  human_override:  # chi nguoi ghi

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-du-lieu-thu-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-14T13:42:02Z

- cmd: npm run build
  run_id: minted-du-lieu-thu-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-14T13:42:02Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-du-lieu-thu-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-14T13:42:02Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — mọi eval feature đều chưa đo được trên baseline (n-a), không eval nào được xác định là xanh cả hai phía.

### Baseline khong do

- bash _acceptance/du-lieu-thu/rang/chay.sh kho: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 21615a7ab85d5f2426fce23a137f7886d7b618fa — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh nap: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 21615a7ab85d5f2426fce23a137f7886d7b618fa — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh cach-ly: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 21615a7ab85d5f2426fce23a137f7886d7b618fa — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh ke-hoach: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 21615a7ab85d5f2426fce23a137f7886d7b618fa — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh ca-nhan: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 21615a7ab85d5f2426fce23a137f7886d7b618fa — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh moi-vao: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 21615a7ab85d5f2426fce23a137f7886d7b618fa — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh chu-kho: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 21615a7ab85d5f2426fce23a137f7886d7b618fa — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh mau-cu: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 21615a7ab85d5f2426fce23a137f7886d7b618fa — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh cach-dung: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 21615a7ab85d5f2426fce23a137f7886d7b618fa — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh chi-ban-thu: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 21615a7ab85d5f2426fce23a137f7886d7b618fa — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh huong-dan: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 21615a7ab85d5f2426fce23a137f7886d7b618fa — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval chạy một lần, xác định, không có eval nhiều lần mang pass_rate lẫn lộn.

## Iterations

Round 1: mọi eval máy đạt; E12 (judgment) chờ người chốt ở Cổng 2, nên verdict là PENDING-JUDGMENT.
