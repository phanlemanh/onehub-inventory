---
schema_version: 2
feature_slug: du-lieu-thu
verdict: PENDING-JUDGMENT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: da5edd77cfae25574561ae0272c81c32597d7729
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
| E13 | AC-11 | script | PASS |
| E14 | AC-7 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-du-lieu-thu-E1-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T03:18:12Z
  output: |
    kho: eight counts twice, address masked, no database

- eval: E2
  run_id: minted-du-lieu-thu-E2-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T03:18:12Z
  output: |
    Duration  10.34s (tests 98%, transform 2%, import 1%)

- eval: E3
  run_id: minted-du-lieu-thu-E3-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T03:18:12Z
  output: |
    Duration  13.87s (tests 98%, transform 1%, import 1%)

- eval: E4
  run_id: minted-du-lieu-thu-E4-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T03:18:12Z
  output: |
    (không có dòng tóm tắt riêng; lệnh kết thúc thành công)

- eval: E5
  run_id: minted-du-lieu-thu-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T03:18:12Z
  output: |
    Duration  338ms (import 39%, transform 36%, tests 24%, worker 1%)

- eval: E6
  run_id: minted-du-lieu-thu-E6-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T03:18:12Z
  output: |
    moi-vao: newly invited members read the guide's numbers, and the guide's numbers are the plan's

- eval: E7
  run_id: minted-du-lieu-thu-E7-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T03:18:12Z
  output: |
    (không có dòng tóm tắt riêng; lệnh kết thúc thành công)

- eval: E8
  run_id: minted-du-lieu-thu-E8-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T03:18:12Z
  output: |
    (không có dòng tóm tắt riêng; lệnh kết thúc thành công)

- eval: E9
  run_id: minted-du-lieu-thu-E9-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T03:18:12Z
  output: |
    cach-dung: all four refused before connecting, by script and make; so did tin-rao-doc-lai naming both; the control run connected

- eval: E10
  run_id: minted-du-lieu-thu-E10-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T03:18:12Z
  output: |
    chi-ban-thu: another project refused before connecting

- eval: E11
  run_id: minted-du-lieu-thu-E11-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T03:18:12Z
  output: |
    huong-dan: fifteen sections whole, 14b and 18a on their real screens, 18b waits for #316, sign-in as chosen

- eval: E12
  judged_by: hội đồng ba lăng kính (fresh context)
  verdict: PASS
  rationale: Cả ba vế đạt; ba lăng kính cùng đề xuất PASS. Mục này là judgment nên người chốt ở Cổng 2.
  votes:
    - domain-correctness: PASS — Ba vế đều đạt. (1) Tên vai (Đầu chủ, Đầu khách, Trưởng nhóm, Quản trị sàn), sáu trạng thái hàng và sáu kết quả cuộc gọi (Hạ giá, Giữ giá, Đã cọc, Không nghe máy, Sàn mình bán, Chủ bán nơi khác) đều khớp `pref` trong labels.yaml. (2) Các số khớp bảng «Dữ liệu ra» của design.md và AC-5: 14 link cho Trưởng nhóm, «Đã gửi» rỗng cho Đầu khách mới, 6 cuộc gọi, 50 liên hệ, Quản trị sàn không thấy Liên hệ, trạng thái 24/8/7/7/7/7 cộng đủ 60. (3) Trang chỉ dùng `[Tên]`, `0900 000 0xx`, `@example.test`, `ten+…@…` và dạng che `c***@ten-mien`, không có dữ liệu cá nhân thật. Một số chữ nút hay tab (So giá, Gửi cho khách, Chép tất cả, Gọi) không có trong labels.yaml. Câu hỏi không hỏi các chữ đó, và chúng có thể nằm ở nguồn khác.
    - operational-feasibility: PASS — Ba vế đạt. (1) Bốn vai (Đầu chủ, Đầu khách, Trưởng nhóm, Quản trị sàn), sáu trạng thái hàng và sáu kết quả cuộc gọi trên trang khớp từng chữ với `pref` trong labels.yaml. Kết quả «Chủ bán nơi khác» mượn nhãn WithdrawnSoldElsewhere, vì OwnerCall không có giá trị riêng cho nó. (2) Các số «Kỳ vọng» khớp «Dữ liệu ra» của design.md và AC-5: 11, 90, 50, 60, 6, 14, 3, 3. Trưởng nhóm thấy 14 link, Đầu khách mới thấy Đã gửi rỗng, Đầu khách thấy Liên hệ nhưng không mở được số chủ nhà. 24+8+7+7+7+7 cộng đúng 60. (3) Trang chỉ dùng `[Tên]`, `0900 000 0xx`, `@example.test`, `ten+…@…` và `c***@ten-mien`, không có dữ liệu cá nhân thật.
    - spec-alignment: PASS — Cả ba vế đạt. (1) Vai (Đầu chủ, Đầu khách, Trưởng nhóm, Quản trị sàn), sáu trạng thái hàng (Đang bán, Chưa đủ để rao, Đang giao dịch, Tạm ngừng, Đã bán, Ngừng hẳn) và sáu kết quả cuộc gọi (Hạ giá, Giữ giá, Đã cọc, Không nghe máy, Sàn mình bán, Chủ bán nơi khác) đúng `pref` trong labels.yaml. Kết quả thứ sáu lấy từ nhãn `WithdrawnSoldElsewhere`, vì labels.yaml không có giá trị riêng cho cuộc gọi. (2) Các «Kỳ vọng» khớp bảng «Dữ liệu ra» của design.md và các số ở AC-5: 14 link cho Trưởng nhóm, «Đã gửi» rỗng cho Đầu khách mới, 6 cuộc gọi, 50 liên hệ, 60 chủ nhà, 11 thành viên, 3 nhãn riêng, 3 căn chờ, 24/8/7/7/7/7 hàng. Không có số nào lệch. (3) Trang chỉ có `[Tên]`, `0900 000 0xx`, `@example.test`, `ten+…@…` và `c***@ten-mien`, không có tên, số hay e-mail trông như của người thật.
  human_override:  # chi nguoi ghi

- eval: E13
  run_id: minted-du-lieu-thu-E13-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T03:18:12Z
  output: |
    ma-ngau-nhien: every link code random

- eval: E14
  run_id: minted-du-lieu-thu-E14-r4
  exit_code: 0
  baseline: red
  verifier: không có nguồn
  verified_at: 2026-12-15T03:18:12Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-du-lieu-thu-SUITE-make_check-r4
  exit_code: 0
  verified_at: 2026-12-15T03:18:12Z

- cmd: npm run build
  run_id: minted-du-lieu-thu-SUITE-build-r4
  exit_code: 0
  verified_at: 2026-12-15T03:18:12Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Baseline khong do:
- bash _acceptance/du-lieu-thu/rang/chay.sh kho: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh nap: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh cach-ly: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh ke-hoach: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh ca-nhan: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh moi-vao: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh chu-kho: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh mau-cu: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh cach-dung: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh chi-ban-thu: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh huong-dan: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh ma-ngau-nhien: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 3: BLOCKED — bộ e2e chờ quá 30 phút (commit b2179c6a4); vòng 4 sửa theo thẻ Cổng 1 đã duyệt lại.
Round 4: mọi eval máy xanh trên commit da5edd77cfae25574561ae0272c81c32597d7729; E12 là judgment, chờ người chốt ở Cổng 2 nên verdict là PENDING-JUDGMENT.
