---
schema_version: 2
feature_slug: noi-zalo-cua-san
verdict: BLOCKED
failed_evals: ["E5"]
reason: "bash _acceptance/noi-zalo-cua-san/rang/chay.sh E12 — Lệnh chạy xong trong vài giây, không bị công cụ giết. chay.sh E12 thoát với mã 1 và báo: evidence/thu-that.jsonl chưa có (thu-that.mjs, do chủ kho chạy). Đây là điều kiện tiên quyết còn thiếu (lần thử thật của chủ kho chưa diễn ra), không phải lỗi của verifier. Không sửa code, không đổi branch, không chạy lại."
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: e77cb620d7a518a560f3625ba63068632df7617d
human_signoff:
---

# Evidence Report: noi-zalo-cua-san

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | FAIL |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-10 | script | PASS |
| E10U | AC-10 | ui-check | PASS |
| E11 | AC-10 | script | PASS |
| E12 | AC-11 | script | BLOCKED |

## Evidence

- eval: E1
  run_id: minted-noi-zalo-cua-san-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/noi-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-22T15:54:55Z
  output: |
    2 passed (44.4s)
    __EXIT=0

- eval: E2
  run_id: minted-noi-zalo-cua-san-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/noi-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-22T15:54:55Z
  output: |
    6 passed (2.2m)
    __EXIT=0

- eval: E3
  run_id: minted-noi-zalo-cua-san-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/noi-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-22T15:54:55Z
  output: |
    2 passed (1.2m)
    __EXIT=0

- eval: E4
  run_id: minted-noi-zalo-cua-san-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/noi-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-22T15:54:55Z
  output: |
    5 passed (5.0m)
    __EXIT=0

- eval: E5
  run_id: minted-noi-zalo-cua-san-E5-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/noi-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-22T15:54:55Z
  output: |
    5 passed (2.1m)
    gac-hydration: 0 canh bao
    Running 2 tests using 1 worker
    ✓  1 [1440] › _acceptance/noi-zalo-cua-san/rang/pha.pw.ts:305:3 › E5 giữ tệp chìa khi hết phiên (11.7s)
    ✘  2 [1440] › _acceptance/noi-zalo-cua-san/rang/pha.pw.ts:305:3 › E5 bỏ phép kiểm vai ở App Shell (10.5s)
    Error: the break stayed green
    Expected: not ""
    1 failed
    1 passed (40.2s)
    __EXIT=1

- eval: E6
  run_id: minted-noi-zalo-cua-san-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/noi-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-22T15:54:55Z
  output: |
    3 passed (48.2s)
    __EXIT=0

- eval: E7
  run_id: bh9ydmxps
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/noi-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-22T15:54:55Z
  output: |
    E7 the narrowing by permission is gone: red with «+   "LA channel read": 1»
    __EXIT=0

- eval: E8
  run_id: minted-noi-zalo-cua-san-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/noi-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-22T15:54:55Z
  output: |
    2 passed (31.9s)
    __EXIT=0

- eval: E9
  run_id: minted-noi-zalo-cua-san-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/noi-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-22T15:54:55Z
  output: |
    __EXIT=0

- eval: E10
  run_id: r1-l10-1-20261222155455
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/noi-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-22T15:54:55Z
  output: |
    E10 the page is not in the register of screens: red with «company-zalo»
    __EXIT=0

- eval: E10U
  run_id: 20261222155455
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/noi-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-22T15:54:55Z
  screenshot: /Users/manhphan/dev/onehub-inventory/.claude/worktrees/bh3-cot-trai-mot-kieu/.acceptance-runs/noi-zalo-cua-san/s4-ui/20261222155455/E10U-step1.png
  observed: |
    Khổ 1440 sáng: empty-1440 nằm trong Cài đặt, nhãn "Chưa nối", câu "Sàn chưa nối số Zalo nào.", một nút chính "Nối Zalo", ba dòng lưu ý. ready-1440 "Đã nối", nút phụ "Ngắt", các hàng Tên trên Zalo "[Tên] Số của sàn", Người nối, Tin gần nhất "Chưa có". expired-1440 "Hết phiên", câu "Zalo đã kết thúc phiên lúc 22:54. Quét lại mã để nối tiếp.", đúng một nút chính "Quét lại mã". disconnected-1440 "Đã ngắt", ghi người ngắt và giờ, nút "Nối Zalo". lost-1440 "Mất kết nối", "Đang tự nối lại, không cần quét lại mã.", chỉ "Ngắt". lost-service-1440 "Mất kết nối", "Dịch vụ nối Zalo không phản hồi từ 22:50.", chỉ "Ngắt". loading-1440 hộp "Quét mã để nối Zalo của sàn" với vòng xoay và "Đang lấy mã từ Zalo…". waiting-1440 mã QR lớn trên nền trắng, "Mã còn dùng được 1 phút 32 giây". scanned-1440 hình giữ chỗ mờ, "Đã quét bằng [Tên] Số của sàn...". code-expired-1440 "Mã đã hết hạn." và "Lấy mã mới". declined-1440 "Điện thoại đã từ chối đăng nhập." và "Lấy mã mới". failed-1440 "Chưa nối được với Zalo." và "Lấy mã mới". bao-1440 màn Hôm nay, dải cam dưới thanh trên "Zalo của sàn hết phiên. Từ 22:55..." với nút "Quét lại mã", nội dung nằm dưới dải, không bị che.

    Khổ 360 sáng: empty-360, ready-360, expired-360, disconnected-360, lost-360, lost-service-360 có đường dẫn "Cài đặt > Zalo của sàn", nhãn và câu giống bản 1440, nút xếp dưới câu, không cuộn ngang; expired-360 chỉ một nút "Quét lại mã"; hai ảnh lost chỉ có "Ngắt". loading-360, waiting-360, scanned-360, code-expired-360, declined-360, failed-360 có hộp thoại vừa bề ngang, câu đúng từng bước; waiting-360 mã QR lớn nền trắng; ba ảnh lỗi có "Lấy mã mới". bao-360 dải báo dưới thanh trên, nút xuống dòng, "Hôm nay" nằm dưới dải.

    Chế độ tối: empty-360-dark, empty-1440-dark, ready-360-dark, ready-1440-dark, expired-360-dark, expired-1440-dark, disconnected-360-dark, disconnected-1440-dark, lost-360-dark, lost-1440-dark, lost-service-360-dark, lost-service-1440-dark: nền tối, chữ và nhãn trạng thái đọc được, nút giống bản sáng. loading-360-dark, loading-1440-dark: hộp tối với vòng xoay. waiting-360-dark, waiting-1440-dark: mã QR đen trên ô nền trắng trong hộp tối. scanned-360-dark, scanned-1440-dark: hình giữ chỗ và câu đã quét. code-expired-360-dark, code-expired-1440-dark, declined-360-dark, declined-1440-dark, failed-360-dark, failed-1440-dark: câu lỗi đúng và nút "Lấy mã mới". bao-360-dark, bao-1440-dark: dải nâu cam dưới thanh trên, không che nội dung.

    Không ảnh nào có số điện thoại. Đối chiếu loi-chon.png và bao-chon.png: khối trạng thái và vị trí dải báo khớp.
  network_observed: n-a (driver)

- eval: E11
  run_id: minted-noi-zalo-cua-san-E11-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-22T15:54:55Z
  output: |
    22 tệp giao diện ngoài bản đồ
    __EXIT=0

- eval: E12
  run_id: minted-noi-zalo-cua-san-E12-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/noi-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-22T15:54:55Z
  output: |
    no trial yet: evidence/thu-that.jsonl is missing (thu-that.mjs, by the owner)
    __EXIT=1

Bộ test không chạy: eval đỏ E5 (`make check`, `npm run build`, `DATABASE_URL= make e2e`).

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên nhánh lẫn trên baseline):

- E11 (`design-floor-khuon.mjs --kiem`): chứng minh bộ đo chạy, không chứng minh tính năng. Cần xác nhận đây là phép giữ hồi quy có chủ ý, hoặc viết lại để khẳng định hành vi mới.

Baseline khong do:

- bash _acceptance/noi-zalo-cua-san/rang/chay.sh E1: bo qua baseline: tep _acceptance/noi-zalo-cua-san/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d751a4f5bdfba9aaef12afc9074bbd361489b7e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/noi-zalo-cua-san/rang/chay.sh E2: bo qua baseline: tep _acceptance/noi-zalo-cua-san/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d751a4f5bdfba9aaef12afc9074bbd361489b7e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/noi-zalo-cua-san/rang/chay.sh E3: bo qua baseline: tep _acceptance/noi-zalo-cua-san/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d751a4f5bdfba9aaef12afc9074bbd361489b7e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/noi-zalo-cua-san/rang/chay.sh E4: bo qua baseline: tep _acceptance/noi-zalo-cua-san/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d751a4f5bdfba9aaef12afc9074bbd361489b7e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/noi-zalo-cua-san/rang/chay.sh E5: bo qua baseline: tep _acceptance/noi-zalo-cua-san/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d751a4f5bdfba9aaef12afc9074bbd361489b7e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/noi-zalo-cua-san/rang/chay.sh E6: bo qua baseline: tep _acceptance/noi-zalo-cua-san/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d751a4f5bdfba9aaef12afc9074bbd361489b7e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/noi-zalo-cua-san/rang/chay.sh E7: bo qua baseline: tep _acceptance/noi-zalo-cua-san/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d751a4f5bdfba9aaef12afc9074bbd361489b7e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/noi-zalo-cua-san/rang/chay.sh E8: bo qua baseline: tep _acceptance/noi-zalo-cua-san/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d751a4f5bdfba9aaef12afc9074bbd361489b7e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/noi-zalo-cua-san/rang/chay.sh E9: bo qua baseline: tep _acceptance/noi-zalo-cua-san/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d751a4f5bdfba9aaef12afc9074bbd361489b7e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/noi-zalo-cua-san/rang/chay.sh E10: bo qua baseline: tep _acceptance/noi-zalo-cua-san/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d751a4f5bdfba9aaef12afc9074bbd361489b7e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/noi-zalo-cua-san/rang/chay.sh E12: bo qua baseline: tep _acceptance/noi-zalo-cua-san/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d751a4f5bdfba9aaef12afc9074bbd361489b7e — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E5 failed — phép phá «bỏ phép kiểm vai ở App Shell» không làm bài đỏ («the break stayed green»), còn lượt chạy chính và phép phá «giữ tệp chìa khi hết phiên» đạt. E12 không đo được vì chưa có lần thử Zalo thật của chủ kho (evidence/thu-that.jsonl chưa có). Bộ test không chạy: eval đỏ E5.
