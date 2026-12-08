---
schema_version: 2
feature_slug: them-can-tren-luoi
verdict: REJECT
failed_evals: [E2, E16]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: bae80ec0056deeba8308e15dd802b47630bfe733
human_signoff:
---

# Evidence Report: them-can-tren-luoi

Vòng 1. Hai eval không đạt: E2 (dòng trống theo vai, 1440) và E16 (ảnh trạng thái, khung no-results không đúng trạng thái đã hứa). Mọi lệnh fail đều đã gán eval; không có lệnh fail nào ngoài E2 và E16.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-1 | script | FAIL |
| E3 | AC-2 | script | PASS |
| E4 | AC-2 | script | PASS |
| E5 | AC-3 | script | PASS |
| E6 | AC-4 | script | PASS |
| E7 | AC-5 | script | PASS |
| E8 | AC-5 | script | PASS |
| E9 | AC-6 | script | PASS |
| E10 | AC-7 | script | PASS |
| E11 | AC-8 | script | PASS |
| E12 | AC-9 | script | PASS |
| E13 | AC-10 | script | PASS |
| E17 | AC-11 | script | PASS |
| E14 | AC-1 | script | PASS |
| E18 | AC-5 | script | PASS |
| E15 | AC-5 | script | PASS |
| E16 | AC-3 | ui-check | FAIL |

## Evidence

- eval: E1
  run_id: minted-them-can-tren-luoi-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T14:18:21Z
  output: |
    Lệnh chạy xong, không có dòng tóm tắt nào ngoài mã thoát 0.

- eval: E2
  run_id: r1-l2-1-20261208141821
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T14:18:21Z
  output: |
    chay.sh: chờ khoá của phép đo cơ sở dữ liệu khác, rồi chạy.
    Running 4 tests using 1 worker
    [1024] dong trong theo vai: passed (13.5s)
    [1440] dong trong theo vai: failed (7.8s)
    TypeError: Cannot read properties of null (reading 'y')
      tests/e2e-db/them-can-tren-luoi.spec.ts:237 — lastBox!.y, với lastBox là boundingBox() của dòng cuối, trả về null
    1 failed, 2 skipped, 1 passed (31.5s)

- eval: E3
  run_id: bbbs0p44w
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T14:18:21Z
  output: |
    Lệnh chạy xong, không có dòng tóm tắt nào ngoài mã thoát 0.

- eval: E4
  run_id: minted-them-can-tren-luoi-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T14:18:21Z
  output: |
    1 passed (19.7s)

- eval: E5
  run_id: minted-them-can-tren-luoi-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T14:18:21Z
  output: |
    1 passed (16.6s)

- eval: E6
  run_id: minted-them-can-tren-luoi-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T14:18:21Z
  output: |
    1 passed (35.7s)

- eval: E7
  run_id: minted-them-can-tren-luoi-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T14:18:21Z
  output: |
    Lệnh chạy xong, không có dòng tóm tắt nào ngoài mã thoát 0.

- eval: E8
  run_id: minted-them-can-tren-luoi-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T14:18:21Z
  output: |
    1 passed (37.5s)

- eval: E9
  run_id: minted-them-can-tren-luoi-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T14:18:21Z
  output: |
    2 passed (22.2s)

- eval: E10
  run_id: minted-them-can-tren-luoi-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T14:18:21Z
  output: |
    1 passed (18.9s)

- eval: E11
  run_id: minted-them-can-tren-luoi-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T14:18:21Z
  output: |
    1 passed (16.3s)

- eval: E12
  run_id: r1-l12-1-20261208141821
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T14:18:21Z
  output: |
    2 passed (15.5s)

- eval: E13
  run_id: minted-them-can-tren-luoi-E13-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T14:18:21Z
  output: |
    Lệnh chạy xong, không có dòng tóm tắt nào ngoài mã thoát 0.

- eval: E17
  run_id: minted-them-can-tren-luoi-E17-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T14:18:21Z
  output: |
    1 passed (19.6s)

- eval: E14
  run_id: minted-them-can-tren-luoi-E14-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-08T14:18:21Z
  output: |
    34 tệp giao diện ngoài bản đồ

- eval: E18
  run_id: minted-them-can-tren-luoi-E18-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-08T14:18:21Z
  output: |
    34 tệp giao diện ngoài bản đồ

- eval: E15
  run_id: minted-them-can-tren-luoi-E15-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-08T14:18:21Z
  output: |
    Không có mã màu hex thô trên tệp giao diện vòng này chạm.

- eval: E16
  run_id: minted-them-can-tren-luoi-E16-r1
  exit_code: 1
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-08T14:18:21Z
  screenshot: evidence/ui/them-can-tren-luoi-empty-1440.png
  observed: |
    empty: sàn trống hiện «Chưa có dữ liệu ở đây» và câu về Excel/«Nạp tệp», dòng trống «Gõ mã căn hoặc dán nhiều dòng» nằm dưới câu. Khớp.
    no-results: SAI TRẠNG THÁI. Bộ lọc «Trạng thái: Ngừng hẳn» còn 7/66 dòng, dòng trống nằm dưới dòng thứ 7, không có câu «không có kết quả». Dữ liệu mẫu có 7 căn Ngừng hẳn nên bộ lọc không trả về rỗng. Khung no-results-da-them (7/67) cùng lỗi này.
    dong-trong, dang-go, nhieu-toa, vua-them, khong-co, da-co-tin, xem-truoc-dan, da-ap, tran-day, loi, dien-thoai-360: hiện đúng chữ đã hứa. Khung xem-truoc-dan có nhãn «Sẽ tạo căn chờ khớp» đè lên chữ mã «KHONG-CO-I...» (nhẹ, không tính là lỗi). Khung vua-them có toast «dòng đang bị lọc ẩn» dù dòng 1203 đang hiện trong lưới (xem review-findings).
  network_observed: n-a (driver)
  output: |
    Bước 1: chay.sh E16-chup chạy sau khi chờ khoá cơ sở dữ liệu, 2 passed (33.3s). Không đọc được mạng vì driver là spec Playwright.
    Bước 2: 14/14 ảnh tồn tại, không rỗng, đều được ghi lại trong lượt này.
    Bước 3: đã mở cả 14 khung bằng Read.
    Điểm lệch: khung no-results không phải bộ lọc trả về không dòng nào; spec tests/e2e-db/them-can-tren-luoi.spec.ts quanh dòng 920 dùng ?status=Withdrawn nhưng dữ liệu mẫu có 7 căn Withdrawn.

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-them-can-tren-luoi-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-08T14:18:21Z

- cmd: npm run build
  run_id: minted-them-can-tren-luoi-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-08T14:18:21Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-them-can-tren-luoi-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-08T14:18:21Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không-phân-biệt (xanh cả trên HEAD lẫn baseline, chứng minh harness chứ không phải feature; nên viết lại để assert hành vi mới hoặc xác nhận là regression-guard có chủ ý):
- E14 và E18: lệnh `node "$R/scripts/design-floor-khuon.mjs" --kiem --root .` xanh trên baseline.
- E15: lệnh `node "$R/scripts/design-floor-s4.mjs" --root .` xanh trên baseline.

Baseline khong do:
- bash _acceptance/them-can-tren-luoi/rang/chay.sh E1: bo qua baseline: tep _acceptance/them-can-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 377800f41a56157481e69af1886e7bf941300969 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-tren-luoi/rang/chay.sh E2: bo qua baseline: tep _acceptance/them-can-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 377800f41a56157481e69af1886e7bf941300969 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-tren-luoi/rang/chay.sh E3: bo qua baseline: tep _acceptance/them-can-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 377800f41a56157481e69af1886e7bf941300969 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-tren-luoi/rang/chay.sh E4: bo qua baseline: tep _acceptance/them-can-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 377800f41a56157481e69af1886e7bf941300969 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-tren-luoi/rang/chay.sh E5: bo qua baseline: tep _acceptance/them-can-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 377800f41a56157481e69af1886e7bf941300969 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-tren-luoi/rang/chay.sh E6: bo qua baseline: tep _acceptance/them-can-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 377800f41a56157481e69af1886e7bf941300969 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-tren-luoi/rang/chay.sh E7: bo qua baseline: tep _acceptance/them-can-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 377800f41a56157481e69af1886e7bf941300969 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-tren-luoi/rang/chay.sh E8: bo qua baseline: tep _acceptance/them-can-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 377800f41a56157481e69af1886e7bf941300969 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-tren-luoi/rang/chay.sh E9: bo qua baseline: tep _acceptance/them-can-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 377800f41a56157481e69af1886e7bf941300969 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-tren-luoi/rang/chay.sh E10: bo qua baseline: tep _acceptance/them-can-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 377800f41a56157481e69af1886e7bf941300969 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-tren-luoi/rang/chay.sh E11: bo qua baseline: tep _acceptance/them-can-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 377800f41a56157481e69af1886e7bf941300969 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-tren-luoi/rang/chay.sh E12: bo qua baseline: tep _acceptance/them-can-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 377800f41a56157481e69af1886e7bf941300969 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-tren-luoi/rang/chay.sh E13: bo qua baseline: tep _acceptance/them-can-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 377800f41a56157481e69af1886e7bf941300969 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can-tren-luoi/rang/chay.sh E17: bo qua baseline: tep _acceptance/them-can-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 377800f41a56157481e69af1886e7bf941300969 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval chạy một lần, kết quả đồng nhất

## Iterations

Round 1: E2 và E16 không đạt. E2: ở 1440, ca dòng trống theo vai không tìm được hộp bao của dòng cuối nên phép so vị trí dòng trống dừng bằng lỗi; ở 1024 vẫn đạt. E16: khung no-results (và no-results-da-them) chụp bộ lọc vẫn còn dòng, không phải bộ lọc trả về rỗng như đã hứa. Trả về bước triển khai.
