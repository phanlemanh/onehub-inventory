---
schema_version: 2
feature_slug: du-lieu-thu
verdict: PENDING-JUDGMENT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 6614fed6c99912319a1676ab1691d755884c442a
human_signoff:
---

# Evidence Report: du-lieu-thu

Round 2. Mọi eval máy đạt; còn một mục judgment (E12) có một phiếu chống, cần người quyết ở Cổng 2.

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
| E12 | AC-10 | judgment | UNCERTAIN |
| E13 | AC-11 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-du-lieu-thu-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-14T22:00:16Z
  output: |
    kho: eight counts twice, address masked, no database

- eval: E2
  run_id: minted-du-lieu-thu-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-14T22:00:16Z
  output: |
    (lệnh không in dòng tóm tắt; ca «loads every planned row once, through the door, and a second run adds nothing» xanh)

- eval: E3
  run_id: minted-du-lieu-thu-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-14T22:00:16Z
  output: |
    (lệnh không in dòng tóm tắt; ba ca cô lập công ty xanh)

- eval: E4
  run_id: minted-du-lieu-thu-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-14T22:00:16Z
  output: |
    (lệnh không in dòng tóm tắt; kỳ vọng sáu ca đạt)

- eval: E5
  run_id: minted-du-lieu-thu-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-14T22:00:16Z
  output: |
    (lệnh không in dòng tóm tắt; ca dữ liệu mẫu xanh)

- eval: E6
  run_id: minted-du-lieu-thu-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-14T22:00:16Z
  output: |
    (lệnh không in dòng tóm tắt; ca thành viên mới mời xanh)

- eval: E7
  run_id: minted-du-lieu-thu-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-14T22:00:16Z
  output: |
    (lệnh không in dòng tóm tắt; ba ca địa chỉ chủ kho xanh)

- eval: E8
  run_id: minted-du-lieu-thu-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-14T22:00:16Z
  output: |
    (lệnh không in dòng tóm tắt; ba ca mẫu cũ xanh)

- eval: E9
  run_id: minted-du-lieu-thu-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-14T22:00:16Z
  output: |
    cach-dung: all three refused before connecting; the control run connected

- eval: E10
  run_id: minted-du-lieu-thu-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-14T22:00:16Z
  output: |
    chi-ban-thu: another project refused before connecting

- eval: E11
  run_id: minted-du-lieu-thu-E11-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-14T22:00:16Z
  output: |
    huong-dan: fifteen sections whole, three waiting parts named, sign-in as chosen

- eval: E13
  run_id: minted-du-lieu-thu-E13-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-14T22:00:16Z
  output: |
    ma-ngau-nhien: every link code random

### Judgment

- eval: E12
  judged_by: hội đồng ba lens (fresh context), đề xuất PASS
  verdict: UNCERTAIN
  rationale: Hai lens cho điểm đạt, một lens chống; ba vế dữ liệu cá nhân, số liệu «Kỳ vọng» và nhãn vai/trạng thái/kết quả cuộc gọi đạt, nhưng còn hai chỗ lệch nhãn do lens spec-alignment nêu.
  panel:
    - domain-correctness: PASS — Bốn vai, sáu trạng thái hàng và sáu kết quả cuộc gọi đúng nguyên văn `pref` trong labels.yaml; «Chủ bán nơi khác» lấy từ nhãn WithdrawnSoldElsewhere vì labels.yaml không có nhãn riêng. Các «Kỳ vọng» (11, 90, 50, 60, 6, 14, 3, 3, 14 link cho Trưởng nhóm, Đã gửi rỗng cho Đầu khách mới, 6 cuộc gọi, Quản trị sàn thấy 0 liên hệ) khớp bảng «Dữ liệu ra» của design.md và AC-5. Trang chỉ dùng `[Tên]`, `0900 000 0xx`, `@example.test`, `ten+…@…` và `c***@ten-mien`. Hai điểm nhỏ ngoài ba nhóm nhãn không đổi kết luận. Mục 4 viết «mở số» trong khi labels.yaml là «Hiện số». Các chữ «Gọi» và «Chép cho khách» không có trong labels.yaml. Trang không nêu con số 50 liên hệ cho Đầu khách, nhưng không mâu thuẫn với bảng.
    - operational-feasibility: PASS — Ba vế đều đạt. Nhãn khớp labels.yaml: 4 vai, 6 trạng thái hàng (Đang bán, Chưa đủ để rao, Đang giao dịch, Tạm ngừng, Đã bán, Ngừng hẳn) và 6 kết quả cuộc gọi. Điều «Kỳ vọng» khớp bảng «Dữ liệu ra» của design.md (11/90/50/60/6/14/3/3, trạng thái 24+8+7×4=60) và các số AC-5. Trang chỉ dùng dữ liệu giả, không có tên, số hay e-mail thật.
    - spec-alignment: FAIL — Vế dữ liệu cá nhân đạt, các số 14, 0, 6, 50, 60 khớp design.md và AC-5, nhãn vai/trạng thái/kết quả cuộc gọi đúng labels.yaml. Vế nhãn vẫn lệch ở hai chỗ: «Chép cho khách» không có trong labels.yaml (grep «Chép|chép» ra 0 dòng), và tiêu đề «### 10. Lớp riêng của sàn» dùng chữ nằm trong `avoid`.
  required_evidence:
    - Trong ontology/labels.yaml phải có một mục với `pref: Chép cho khách`, hoặc docs/van-hanh/du-lieu-thu.md (mục 9 và ghi chú mục 9) phải đổi sang nhãn đang có. Hiện grep «Chép|chép» trong labels.yaml ra 0 dòng. Nhãn gần nhất là «Trang khách» ở dòng 364, mà trang đã bỏ.
    - Tiêu đề mục 10 («### 10. Lớp riêng của sàn») phải đổi sang `pref: Tuỳ chỉnh của sàn` (labels.yaml dòng 925-930, CompanyLayer, `avoid: [Lớp riêng, Cài đặt sàn]`), hoặc có chỗ nói rõ đây không phải chữ người dùng thấy. Nhìn lại docs/van-hanh/du-lieu-thu.md dòng 221.
  human_override:  # chi nguoi ghi

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-du-lieu-thu-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-14T22:00:16Z

- cmd: npm run build
  run_id: minted-du-lieu-thu-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-14T22:00:16Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-du-lieu-thu-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-14T22:00:16Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Ghi chú: baseline của mọi eval máy đều là n-a (không đo), nên dòng trên là mặc định theo quy ước chứ chưa được baseline chứng minh.

### Baseline khong do

- bash _acceptance/du-lieu-thu/rang/chay.sh kho: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 849856e53383cfa944a76b9c1ccaab1ff9573343 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh nap: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 849856e53383cfa944a76b9c1ccaab1ff9573343 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh cach-ly: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 849856e53383cfa944a76b9c1ccaab1ff9573343 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh ke-hoach: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 849856e53383cfa944a76b9c1ccaab1ff9573343 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh ca-nhan: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 849856e53383cfa944a76b9c1ccaab1ff9573343 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh moi-vao: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 849856e53383cfa944a76b9c1ccaab1ff9573343 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh chu-kho: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 849856e53383cfa944a76b9c1ccaab1ff9573343 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh mau-cu: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 849856e53383cfa944a76b9c1ccaab1ff9573343 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh cach-dung: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 849856e53383cfa944a76b9c1ccaab1ff9573343 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh chi-ban-thu: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 849856e53383cfa944a76b9c1ccaab1ff9573343 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh huong-dan: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 849856e53383cfa944a76b9c1ccaab1ff9573343 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh ma-ngau-nhien: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 849856e53383cfa944a76b9c1ccaab1ff9573343 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 2: mọi eval máy đạt (E1-E11, E13) và ba lệnh suite xanh; E12 còn một phiếu chống về nhãn nên verdict là PENDING-JUDGMENT, chờ người quyết ở Cổng 2. Lịch sử round 1 nằm trong run-log.jsonl.
