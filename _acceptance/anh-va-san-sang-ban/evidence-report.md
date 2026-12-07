---
schema_version: 2
feature_slug: anh-va-san-sang-ban
verdict: REJECT
failed_evals: ["E1","E3","E5","E6","E7","E10"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 8111ef1bedb702e3ed9af66f2fa1d8469f54627e
human_signoff:
---

# Evidence Report: anh-va-san-sang-ban

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | FAIL |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | FAIL |
| E4 | AC-4 | ui-check | PASS |
| E5 | AC-5 | script | FAIL |
| E6 | AC-6 | script | FAIL |
| E7 | AC-7 | script | FAIL |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | test | PASS |
| E10 | AC-10 | script | FAIL |
| E11 | AC-4 | ui-check | PASS |
| E12 | AC-4 | script | PASS |
| E13 | AC-4 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-anh-va-san-sang-ban-E1-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/anh-va-san-sang-ban/rang/chay.sh
  verified_at: 2026-12-07T02:39:27Z
  output: |
    Ở 1440 các ca E1 (keeper, teamLead, break) đều xanh; các kích cỡ 360, 414, 1024 bị bỏ qua.
    Bước dọn cuối báo lỗi: the signed-in suite wrote into _acceptance/ (12 files), gồm E4-network.txt và các E4-step*.png.
    5 passed, 7 skipped, 1 error not part of any test.

- eval: E2
  run_id: minted-anh-va-san-sang-ban-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/anh-va-san-sang-ban/rang/chay.sh
  verified_at: 2026-12-07T02:39:27Z
  output: |
    2 passed (37.3s)

- eval: E3
  run_id: minted-anh-va-san-sang-ban-E3-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/anh-va-san-sang-ban/rang/chay.sh
  verified_at: 2026-12-07T02:39:27Z
  output: |
    Vitest: 2 passed, 21 skipped. Ca e2e-db «không vị trí» xanh ở 1440, các kích cỡ khác bị bỏ qua.
    Bước dọn cuối báo lỗi: the signed-in suite wrote into _acceptance/ (4 files).
    1 passed, 3 skipped, 1 error not part of any test.

- eval: E4
  run_id: minted-anh-va-san-sang-ban-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/anh-va-san-sang-ban/rang/chay.sh
  verified_at: 2026-12-07T02:39:27Z
  screenshot: evidence/E4-step1.png
  observed: |
    e4-dau-ho-so-360: the head of unit 1202. A large photo (a room with a window and a sofa) runs edge to edge across the whole record width, with the badge «1/8» in its bottom-right corner. A strip of small photos sits directly under it, the first one outlined in blue.
    e4-dau-ho-so-414: the same, with the photo edge to edge and «1/8» in the corner. The strip is under the photo.
    e4-dau-ho-so-1024: a record panel on the right over the table. The large photo sits inside the body's padding with margins on both sides, showing «1/8». The strip of small photos is under it.
    e4-dau-ho-so-1440: the same, the photo inside the padding, «1/8» in the corner, and the strip of 8 photos under it.
    e4-khong-anh-360 and e4-khong-anh-414: unit 1101. The head (title and the Sửa button) goes straight to the summary line (status «Đang bán», price 2,71 tỷ). There is no empty band and no rule between them.
    e4-khong-anh-1024 and e4-khong-anh-1440: also unit 1101. The summary follows the Sửa button directly with no photo block, no gap and no rule.
    I did not capture the click on the third small photo («3/8») as a frame. The passing Playwright test covers that step.
  network_observed: n-a (driver)

- eval: E5
  run_id: minted-anh-va-san-sang-ban-E5-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/anh-va-san-sang-ban/rang/chay.sh
  verified_at: 2026-12-07T02:39:27Z
  output: |
    tests/db/anh-can.db.test.ts: 3 failed, 20 passed (23), 2 errors.
    Kết nối Postgres bị cắt giữa bài (terminating connection due to administrator command, mã 57P01).
    Bài chạy cuối trước lỗi: the 31st Public and the 21st Private photo are photo-too-many: no row, no byte.

- eval: E6
  run_id: minted-anh-va-san-sang-ban-E6-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/anh-va-san-sang-ban/rang/chay.sh
  verified_at: 2026-12-07T02:39:27Z
  output: |
    tests/db/anh-can.db.test.ts: 2 failed, 21 passed (23), 5 errors.
    Kết nối Postgres bị cắt giữa bài (Connection terminated unexpectedly).
    Bài chạy cuối trước lỗi: bytes: BuyerAgent and another company get 404 for a Private photo, both tabs are never cached.

- eval: E7
  run_id: minted-anh-va-san-sang-ban-E7-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/anh-va-san-sang-ban/rang/chay.sh
  verified_at: 2026-12-07T02:39:27Z
  output: |
    Ở 1440 ma trận năm vai × sáu việc và ca break đều xanh; các kích cỡ khác bị bỏ qua.
    Bước dọn cuối báo lỗi: the signed-in suite wrote into _acceptance/ (14 files), gồm E11-step1.png đến E11-step3.png.
    2 passed, 6 skipped, 1 error not part of any test.

- eval: E8
  run_id: minted-anh-va-san-sang-ban-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/anh-va-san-sang-ban/rang/chay.sh
  verified_at: 2026-12-07T02:39:27Z
  output: |
    1 passed (25.2s)

- eval: E9
  run_id: minted-anh-va-san-sang-ban-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/anh-va-san-sang-ban/rang/chay.sh
  verified_at: 2026-12-07T02:39:27Z
  output: |
    Lệnh chạy xong, không có bài nào đỏ.

- eval: E10
  run_id: minted-anh-va-san-sang-ban-E10-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/anh-va-san-sang-ban/rang/chay.sh
  verified_at: 2026-12-07T02:39:27Z
  output: |
    Ở 1440 năm ca E10 và Review Focus 5 đều xanh; 360, 414, 1024 bị bỏ qua.
    Bước dọn cuối báo lỗi: the signed-in suite wrote into _acceptance/ (18 files).
    9 passed, 11 skipped, 1 error not part of any test.

- eval: E11
  run_id: minted-anh-va-san-sang-ban-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/anh-va-san-sang-ban/rang/chay.sh
  verified_at: 2026-12-07T02:39:27Z
  screenshot: evidence/E11-step1.png
  observed: |
    e11-trong-360 and e11-trong-414: header «HÌNH ẢNH» with the «+ Thêm ảnh» button, tabs «Gửi được 0» and «Nội bộ 0», and the empty box «Chưa có ảnh gửi được cho khách» with «Ảnh ở ngăn này mới ra trang khách.». There is no drop hint, as expected on phone sizes.
    e11-trong-1024 and e11-trong-1440: the same empty box plus the line «Kéo ảnh vào đây, hoặc dán bằng ⌘V (Ctrl+V trên Windows)».
    e11-co-anh-360, -1024 and -1440: tab «Gửi được 8», photo grid in three columns (3+3+2). The «Bìa» tag sits at the top left of the first photo and the «…» button at the top right of each tile. They do not overlap. The 1024 and 1440 frames show the drop hint under the grid; the 360 frame shows none.
    e11-dang-gui-o-do-360 and -1440: a pending tile with progress bar and name IMG_2041.JPG, and a red dashed tile with a warning icon, «Ảnh HEIC chưa đọc được — xuất sang JPEG rồi thêm lại», so-do.heic and a «Bỏ» button.
    e11-noi-bo-360 and -1440: the «Nội bộ 2» tab is selected and shows two document-style internal images, each with «…».
    e11-noi-bo-khoa-360 and -1440: «Gửi được 8» and a lock-marked «Nội bộ» tab, with «Chỉ người giữ căn và trưởng nhóm xem». There are no photos.
    e11-san-sang-360 and -1440: a green «Sẵn sàng bán» badge and the button «Đưa lên Đang bán».
    e11-chua-san-sang-360 and -1440: a «Chưa sẵn sàng bán» badge followed by «thiếu pháp lý, hiện trạng».
    These are crops of the «Hình ảnh» part and part 4 of the real record, not a sample page.
  network_observed: n-a (driver)

- eval: E12
  run_id: minted-anh-va-san-sang-ban-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/anh-va-san-sang-ban/rang/chay.sh
  verified_at: 2026-12-07T02:39:27Z
  output: |
    5 passed (53.9s)

- eval: E13
  run_id: minted-anh-va-san-sang-ban-E13-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-07T02:39:27Z
  output: |
    22 tệp giao diện ngoài bản đồ

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-anh-va-san-sang-ban-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-07T02:39:27Z

- cmd: npm run build
  run_id: minted-anh-va-san-sang-ban-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-07T02:39:27Z

- cmd: DATABASE_URL= make e2e
  run_id: b4ed0vut0
  exit_code: 2
  verified_at: 2026-12-07T02:39:27Z
  output: |
    Lệnh không gắn eval nào. 3 bài đỏ, 1859 passed, 1638 skipped (26.5m):
    [360] và [414] tests/e2e/loi-vao-ho-so.spec.ts:235 (E8 · accessibility with the copy button, light);
    [1440] tests/e2e/ho-so-du-thong-tin.spec.ts:249 (E8 · the record only reads): thấy thêm hai nút «Gửi được0» và «Nội bộ» trong hồ sơ chỉ-đọc, mong đợi mảng rỗng.

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên HEAD lẫn baseline): E13 (config:executors.design.khuon). Đây là phép kiểm khuôn thiết kế, cần xác nhận là regression-guard có chủ ý hoặc viết lại để đo hành vi mới.

Baseline không đo:
- bash _acceptance/anh-va-san-sang-ban/rang/chay.sh E1: bo qua baseline: tep _acceptance/anh-va-san-sang-ban/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/anh-va-san-sang-ban/rang/chay.sh E2: bo qua baseline: tep _acceptance/anh-va-san-sang-ban/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/anh-va-san-sang-ban/rang/chay.sh E3: bo qua baseline: tep _acceptance/anh-va-san-sang-ban/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/anh-va-san-sang-ban/rang/chay.sh E5: bo qua baseline: tep _acceptance/anh-va-san-sang-ban/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/anh-va-san-sang-ban/rang/chay.sh E6: bo qua baseline: tep _acceptance/anh-va-san-sang-ban/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/anh-va-san-sang-ban/rang/chay.sh E7: bo qua baseline: tep _acceptance/anh-va-san-sang-ban/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/anh-va-san-sang-ban/rang/chay.sh E8: bo qua baseline: tep _acceptance/anh-va-san-sang-ban/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/anh-va-san-sang-ban/rang/chay.sh E9: bo qua baseline: tep _acceptance/anh-va-san-sang-ban/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/anh-va-san-sang-ban/rang/chay.sh E10: bo qua baseline: tep _acceptance/anh-va-san-sang-ban/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/anh-va-san-sang-ban/rang/chay.sh E12: bo qua baseline: tep _acceptance/anh-va-san-sang-ban/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval chạy một lần (deterministic), không có phương sai.

## Iterations

Round 1: E1, E3, E5, E6, E7, E10 failed. E1, E3, E7, E10 đỏ vì bước dọn cuối của bộ e2e-db báo bộ chạy có đăng nhập đã ghi 4 đến 18 tệp vào _acceptance/ (các khung E4-step, E11-step, E4-network.txt), còn các ca ở 1440 đều xanh và các kích cỡ khác bị bỏ qua. E5 và E6 đỏ vì kết nối Postgres bị cắt giữa bài tests/db/anh-can.db.test.ts. Lệnh DATABASE_URL= make e2e (không gắn eval) cũng đỏ ở 3 bài E8 của hồ sơ chỉ-đọc và hộp thoại truy cập. Returned to implementation.
