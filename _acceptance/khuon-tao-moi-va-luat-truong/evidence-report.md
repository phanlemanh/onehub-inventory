---
schema_version: 2
feature_slug: khuon-tao-moi-va-luat-truong
verdict: REJECT
failed_evals: ["E8","E10"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 76fbb5256af0b379f7c624af5c947c45e530c48b
human_signoff:
---

# Evidence Report: khuon-tao-moi-va-luat-truong

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | test | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | REJECT |
| E9 | AC-9 | script | PASS |
| E10 | AC-10 | script | REJECT |
| E11 | AC-3 | ui-check | PASS |
| E12 | AC-5 | ui-check | PASS |
| E13 | AC-1 | script | PASS |
| E14 | AC-2 | script | PASS |
| E15 | AC-2 | script | PASS |
| E16 | AC-3 | script | PASS |

Lệnh fail không gắn eval: không có. Hai lệnh fail đều gắn eval (E8, E10).

## Evidence

- eval: E1
  run_id: minted-khuon-tao-moi-va-luat-truong-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh
  verified_at: 2026-12-04T13:29:03Z
  output: |
    gac-hydration: 0 canh bao

- eval: E2
  run_id: minted-khuon-tao-moi-va-luat-truong-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh
  verified_at: 2026-12-04T13:29:03Z
  output: |
    gac-hydration: 0 canh bao

- eval: E3
  run_id: minted-khuon-tao-moi-va-luat-truong-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh
  verified_at: 2026-12-04T13:29:03Z
  output: |
    gac-hydration: 0 canh bao

- eval: E4
  run_id: minted-khuon-tao-moi-va-luat-truong-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh
  verified_at: 2026-12-04T13:29:03Z
  output: |
    gac-hydration: 0 canh bao

- eval: E5
  run_id: minted-khuon-tao-moi-va-luat-truong-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh
  verified_at: 2026-12-04T13:29:03Z
  output: |
    gac-hydration: 0 canh bao

- eval: E6
  run_id: minted-khuon-tao-moi-va-luat-truong-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh
  verified_at: 2026-12-04T13:29:03Z
  output: |
    gac-hydration: 0 canh bao

- eval: E7
  run_id: minted-khuon-tao-moi-va-luat-truong-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh
  verified_at: 2026-12-04T13:29:03Z
  output: |
    gac-hydration: 0 canh bao

- eval: E8
  run_id: minted-khuon-tao-moi-va-luat-truong-E8-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh
  verified_at: 2026-12-04T13:29:03Z
  output: |
    Ca «T1 · nhãn trái thẳng cột» (tests/e2e/khuon-tao-moi.spec.ts:481) hỏng ở cả bốn khổ 360, 414, 1024, 1440.
    Nguyên nhân thấy trong log: page.goto tới /proto/ho-so-can?them=1&role=ListAgent quá 30000 ms (net::ERR_ABORTED, frame bị tách) ở open() dòng 52, qua openDraft và readThenDraft.
    Tổng: 4 hỏng, 37 bỏ qua, 71 qua.

- eval: E9
  run_id: minted-khuon-tao-moi-va-luat-truong-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh
  verified_at: 2026-12-04T13:29:03Z
  output: |
    gac-hydration: 0 canh bao

- eval: E10
  run_id: minted-khuon-tao-moi-va-luat-truong-E10-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh
  verified_at: 2026-12-04T13:29:03Z
  output: |
    Ca «E2 · the parts in the template's order» (tests/e2e/ho-so-can-khuon.spec.ts:71) hỏng ở khổ 360.
    Nguyên nhân thấy trong log: page.goto tới /proto/ho-so-can?role=TeamLead&record=4d415500-0001-4000-8000-000000000003 quá 30000 ms trong openRecord, dòng 45.
    Tổng: 1 hỏng, 95 bỏ qua, 140 qua.

- eval: E11
  run_id: minted-khuon-tao-moi-va-luat-truong-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check.static
  verified_at: 2026-12-04T13:29:03Z
  screenshot: evidence/E11-step1.png
  observed: |
    Đã mở từng khung ảnh. Đầu Bảng hàng có đúng một nút «Thêm căn», không có «Nạp tệp», ở 360 và 1440, sáng và tối. Ngăn bản nháp «Căn mới» cùng cột nhãn (x khoảng 937 đến 1065 ở 1440; x16 đến x128 ở 360) và cùng tiêu đề phần như hồ sơ đọc; đáy là một nút «Lưu căn» nằm trong ngăn. Không chữ đè, không nút tràn. Giới hạn: tóm tắt bản nháp ngắn hơn hồ sơ vì chưa có dữ liệu.
  network_observed: n-a (driver)

- eval: E12
  run_id: minted-khuon-tao-moi-va-luat-truong-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check.static
  verified_at: 2026-12-04T13:29:03Z
  screenshot: evidence/E12-step1.png
  observed: |
    Trạng thái sửa hồ sơ 1101 · S1.01 ở 1440 và 360, sáng và tối: nhãn ở cột trái, các ô nhập bắt đầu đúng cột giá trị của hồ sơ đọc (x=1065 ở 1440, x=128 ở 360), mỗi ô có chú thích «Không bắt buộc». Đáy có «Thôi» và «Lưu» nằm trong ngăn. Đầu Bảng hàng thật có đúng một nút «Nạp tệp» ở 1440 và 360. Không chữ đè, không nút tràn.
  network_observed: n-a (driver)

- eval: E13
  run_id: minted-khuon-tao-moi-va-luat-truong-E13-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-04T13:29:03Z
  output: |
    27 tệp giao diện ngoài bản đồ

- eval: E14
  run_id: minted-khuon-tao-moi-va-luat-truong-E14-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-04T13:29:03Z
  output: |
    27 tệp giao diện ngoài bản đồ

- eval: E15
  run_id: minted-khuon-tao-moi-va-luat-truong-E15-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-04T13:29:03Z
  output: |
    27 tệp giao diện ngoài bản đồ

- eval: E16
  run_id: minted-khuon-tao-moi-va-luat-truong-E16-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-04T13:29:03Z
  output: |
    27 tệp giao diện ngoài bản đồ

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-khuon-tao-moi-va-luat-truong-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-04T13:29:03Z

- cmd: npm run build
  run_id: minted-khuon-tao-moi-va-luat-truong-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-04T13:29:03Z

- cmd: DATABASE_URL= make e2e
  run_id: biu1aroj0
  exit_code: 0
  verified_at: 2026-12-04T13:29:03Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên HEAD lẫn baseline, chứng minh bộ đo chứ không phải tính năng): E13, E14, E15, E16 (bước chấm khuôn design-floor-khuon). Nên viết lại để khẳng định hành vi mới, hoặc xác nhận đây là lưới hồi quy có chủ ý.

Hai lệnh fail đều là hết thời gian điều hướng trang (30000 ms) trong trình duyệt trên máy chủ dev, ở E8 (cả bốn khổ) và E10 (một khổ 360). Cùng bộ, `make e2e` toàn phần xanh, nên có dấu hiệu bài chạm quá tải máy chủ dev khi chạy song song, nhưng chưa được kiểm chứng bằng chạy lại; vòng sau cần chạy lại E8 và E10 để phân biệt lỗi hạ tầng với lỗi thật.

Baseline không đo:
- bash _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh E1: bo qua baseline: tep _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh E2: bo qua baseline: tep _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh E3: bo qua baseline: tep _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh E4: bo qua baseline: tep _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh E5: bo qua baseline: tep _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh E6: bo qua baseline: tep _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh E7: bo qua baseline: tep _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh E8: bo qua baseline: tep _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh E9: bo qua baseline: tep _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh E10: bo qua baseline: tep _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval nhiều lần chạy đều đồng đều (không eval nào có runs lớn hơn 1).

## Iterations

Round 1: E8, E10 failed — hết thời gian điều hướng trang trong bài trình duyệt (E8 ca T1 ở bốn khổ, E10 ca E2 ở khổ 360). Returned to implementation.
