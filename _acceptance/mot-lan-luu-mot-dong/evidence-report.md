---
schema_version: 2
feature_slug: mot-lan-luu-mot-dong
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 4b79290564a92674fcf0b97180978453f0b1fb3d
human_signoff: Manh Phan 2026-12-30
---

# Evidence Report: mot-lan-luu-mot-dong

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-5 | test | PASS |
| E3 | AC-2 | test | PASS |
| E4 | AC-1 | test | PASS |
| E5 | AC-6 | script | PASS |
| E6 | AC-10 | test | PASS |
| E7 | AC-9 | test | PASS |
| E8 | AC-9 | ui-check | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-9 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-mot-lan-luu-mot-dong-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/mot-lan-luu-mot-dong/rang/chay.sh
  verified_at: 2026-12-30T10:42:22Z
  output: |
    bash _acceptance/mot-lan-luu-mot-dong/rang/chay.sh server
    Test Files  1 passed (1)
         Tests  74 passed (74)
    __EXIT=0

- eval: E2
  run_id: minted-mot-lan-luu-mot-dong-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/mot-lan-luu-mot-dong/rang/chay.sh
  verified_at: 2026-12-30T10:42:22Z
  output: |
    bash _acceptance/mot-lan-luu-mot-dong/rang/chay.sh together
    Test Files  2 passed (2)
         Tests  7 passed (7)
    __EXIT=0

- eval: E3
  run_id: minted-mot-lan-luu-mot-dong-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/mot-lan-luu-mot-dong/rang/chay.sh
  verified_at: 2026-12-30T10:42:22Z
  output: |
    bash _acceptance/mot-lan-luu-mot-dong/rang/chay.sh screen
    Test Files  3 passed (3)
         Tests  350 passed (350)
    __EXIT=0

- eval: E4
  run_id: minted-mot-lan-luu-mot-dong-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/mot-lan-luu-mot-dong/rang/chay.sh
  verified_at: 2026-12-30T10:42:22Z
  output: |
    bash _acceptance/mot-lan-luu-mot-dong/rang/chay.sh browser
    31 passed (2.0m)
    gac-hydration: 0 canh bao
    __EXIT=0

- eval: E5
  run_id: minted-mot-lan-luu-mot-dong-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/mot-lan-luu-mot-dong/rang/chay.sh
  verified_at: 2026-12-30T10:42:22Z
  output: |
    bash _acceptance/mot-lan-luu-mot-dong/rang/chay.sh isolation
    cach-ly: 87 ca đạt, vai quy_hang_app, nối bằng quy_hang_login
    __EXIT=0

- eval: E6
  run_id: minted-mot-lan-luu-mot-dong-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/mot-lan-luu-mot-dong/rang/chay.sh
  verified_at: 2026-12-30T10:42:22Z
  output: |
    bash _acceptance/mot-lan-luu-mot-dong/rang/chay.sh doors
    __EXIT=0

- eval: E7
  run_id: minted-mot-lan-luu-mot-dong-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/mot-lan-luu-mot-dong/rang/chay.sh
  verified_at: 2026-12-30T10:42:22Z
  output: |
    bash _acceptance/mot-lan-luu-mot-dong/rang/chay.sh old
    old cases: 422 on the base in 27 files, 34 changed, all listed: true
    Test Files  22 passed (22)
         Tests  1097 passed (1097)
    Test Files  4 passed (4)
         Tests  182 passed (182)
    __EXIT=0

- eval: E8
  run_id: 20261230104222
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/mot-lan-luu-mot-dong/rang/chay.sh
  verified_at: 2026-12-30T10:42:22Z
  screenshot: /Users/manhphan/dev/onehub-inventory/.claude/worktrees/nq-c-don-mot-khoi-mot-kieu-75c911/.acceptance-runs/mot-lan-luu-mot-dong/s4-ui/20261230104222/E8-step1.png
  # bản chép của các khung trong hồ sơ: evidence/E8-step1.png đến evidence/E8-step8.png
  observed: |
    Đã mở bằng Read cả 8 ảnh.
    step1 (lost, trạng thái Gọi, 1440 sáng): dưới ô «Ghi chú cuộc gọi» có câu đỏ «Chưa rõ cuộc gọi đã lưu chưa vì mất kết nối mạng. Bấm «Lưu cuộc gọi» lại là được, không bị ghi thành hai cuộc.» trên hai dòng, đọc trọn, không bị che. «Thôi» và «Lưu cuộc gọi» thấy ngay dưới câu.
    step2 (asked, 1440 sáng): «Bạn vừa ghi «Không nghe máy» cho căn này lúc 17:49. Ghi thêm một cuộc nữa?» đọc trọn, đứng dưới ô ghi chú. Nút viền «Ghi thêm cuộc này» nằm ngay dưới câu, bên trái. «Thôi» và «Lưu cuộc gọi» giữ nguyên chỗ ở đáy, bên phải. Không có nút trả lời nào nằm dưới chỗ nút Lưu. Mã call-mode cho thấy đây là cùng khối call-ask với câu hỏi giá lệch.
    step3 (lost, ngăn kết quả, 360 tối): câu đỏ «…mất kết nối mạng. Bấm «Lưu» lại là được, không bị ghi thành hai cuộc.» trên ba dòng, đọc trọn. «Thôi» và «Lưu» thấy cùng lúc.
    step4 (asked, 360 tối): câu hỏi «Không nghe máy … lúc 17:49. Ghi thêm một cuộc nữa?» đọc trọn. Hai nút xếp dọc bên trái: «Ghi thêm cuộc này» ở trên, «Thôi» ở dưới. Nút «Lưu» không còn trên màn khi câu hỏi hiện. Chỗ cũ của «Lưu» ở đáy phải (khoảng x 201-343, y 741-783) để trống, không nút nào nằm dưới. Cách bày này trùng ASK_PLACE mà câu hỏi giá lệch dùng trong ngăn (call-result.tsx).
    step5 (once, 1440): «Bạn vừa ghi «Đã cọc» cho căn này lúc 17:49.» đọc trọn, không có nút đồng ý, «Lưu cuộc gọi» còn thấy.
    step6 (once, 360 tối): câu ấy đọc trọn, «Thôi» và «Lưu» còn thấy.
    step7 (left, 1440): hồ sơ căn đã rời cuộc gọi, thông báo nổi «Chưa ghi thêm cuộc gọi của C1-1306: bạn đã ghi «Không nghe máy» lúc 17:49.» đọc trọn. Thông báo che tạm một phần nội dung hồ sơ, không che nút «Ghi cuộc gọi».
    step8 (left, 360 tối): thông báo tương tự cho S1.01-0904 đọc trọn, nằm trên nút «Ghi cuộc gọi».

    Lưu ý cho người duyệt: vế «nút Lưu còn thấy cùng lúc với câu» được hiểu là áp cho câu bảo bấm Lưu lại (mất câu trả lời). Với câu hỏi trong ngăn 360, «Lưu» được thay bằng hai nút trả lời, đúng vế «cùng cách bày nút với câu hỏi giá lệch» và «không nút nào nằm dưới chỗ vừa bấm Lưu». Nếu đọc vế đầu là áp cho cả câu hỏi thì ảnh step4 không thoả.
  network_observed: n-a (driver)

- eval: E9
  run_id: minted-mot-lan-luu-mot-dong-E9-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-30T10:42:22Z
  output: |
    5 tệp giao diện ngoài bản đồ
    __EXIT=0

- eval: E10
  run_id: minted-mot-lan-luu-mot-dong-E10-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-30T10:42:22Z
  output: |
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-mot-lan-luu-mot-dong-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-30T10:42:22Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- cmd: npm run build
  run_id: minted-mot-lan-luu-mot-dong-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-30T10:42:22Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-mot-lan-luu-mot-dong-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-30T10:42:22Z
  output: |
    3740 skipped
    3516 passed (51.7m)
    gac-hydration: 0 canh bao
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

## Known limits

## Ngoài hợp đồng

5 mục ngoài phạm vi đã duyệt đang chờ người quyết, ghi ở review-findings.md.

## Analyst

Eval không phân biệt (đạt trên cả nhánh lẫn baseline):

- E9: bước chấm khuôn đạt cả trên code cũ; đây là lưới giữ hồi quy, không chứng minh riêng cho tính năng.
- E10: lưới mã màu thô đạt cả trên code cũ; evals.yaml đã ghi đây là lưới chung của kho, không phải bằng chứng riêng cho AC-9.

### Baseline khong do

- bash _acceptance/mot-lan-luu-mot-dong/rang/chay.sh server: bo qua baseline: tep _acceptance/mot-lan-luu-mot-dong/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9f1141ce34165ff5d18da7a79dbc2780528ae2fe — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/mot-lan-luu-mot-dong/rang/chay.sh together: bo qua baseline: tep _acceptance/mot-lan-luu-mot-dong/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9f1141ce34165ff5d18da7a79dbc2780528ae2fe — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/mot-lan-luu-mot-dong/rang/chay.sh screen: bo qua baseline: tep _acceptance/mot-lan-luu-mot-dong/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9f1141ce34165ff5d18da7a79dbc2780528ae2fe — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/mot-lan-luu-mot-dong/rang/chay.sh browser: bo qua baseline: tep _acceptance/mot-lan-luu-mot-dong/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9f1141ce34165ff5d18da7a79dbc2780528ae2fe — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/mot-lan-luu-mot-dong/rang/chay.sh isolation: bo qua baseline: tep _acceptance/mot-lan-luu-mot-dong/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9f1141ce34165ff5d18da7a79dbc2780528ae2fe — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/mot-lan-luu-mot-dong/rang/chay.sh doors: bo qua baseline: tep _acceptance/mot-lan-luu-mot-dong/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9f1141ce34165ff5d18da7a79dbc2780528ae2fe — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/mot-lan-luu-mot-dong/rang/chay.sh old: bo qua baseline: tep _acceptance/mot-lan-luu-mot-dong/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9f1141ce34165ff5d18da7a79dbc2780528ae2fe — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: mọi eval E1 đến E10 và ba lệnh suite đạt; không eval nào hỏng.

### Re-pin lần 1 — 2026-12-30, do row ZL-8a (PR 480) makes rows in four more places, declared in tests/mot-lan-luu/doors.yaml
run_id: repin-20261230T174450Z-38494
sha: 4b79290564a92674fcf0b97180978453f0b1fb3d · suites: 3 lệnh exit 0 · evals: 9/9 eval máy đạt kỳ vọng · ngoài làn máy: E8 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · giữ theo phần đổi từ 4121e45 (paths không giao phần đổi, không chạy lại): E1←minted-mot-lan-luu-mot-dong-E1-r1, E2←minted-mot-lan-luu-mot-dong-E2-r1, E3←minted-mot-lan-luu-mot-dong-E3-r1, E4←minted-mot-lan-luu-mot-dong-E4-r1, E5←minted-mot-lan-luu-mot-dong-E5-r1, E7←minted-mot-lan-luu-mot-dong-E7-r1 · chạy lại theo phần đổi: E6 (vùng bị chạm: tests/mot-lan-luu/doors.yaml), E9 (lệnh mang biến shell — không biết lệnh đọc tệp nào), E10 (lệnh mang biến shell — không biết lệnh đọc tệp nào)
