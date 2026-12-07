---
schema_version: 2
feature_slug: anh-va-san-sang-ban
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: c59232b1e0273477d04c09bfeb4c14a6cf13fe24
human_signoff: Manh Phan 2026-12-07
---

# Evidence Report: anh-va-san-sang-ban

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | ui-check | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS (mang từ vòng 1) |
| E9 | AC-9 | test | PASS (mang từ vòng 1) |
| E10 | AC-10 | script | PASS |
| E11 | AC-4 | ui-check | PASS |
| E12 | AC-4 | script | PASS |
| E13 | AC-4 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-anh-va-san-sang-ban-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/anh-va-san-sang-ban/rang/chay.sh
  verified_at: 2026-12-07T03:48:19Z
  output: |
    5 passed (2.4m)

- eval: E2
  run_id: minted-anh-va-san-sang-ban-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/anh-va-san-sang-ban/rang/chay.sh
  verified_at: 2026-12-07T03:48:19Z
  output: |
    2 passed (15.9s)

- eval: E3
  run_id: minted-anh-va-san-sang-ban-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/anh-va-san-sang-ban/rang/chay.sh
  verified_at: 2026-12-07T03:48:19Z
  output: |
    1 passed (1.4m)

- eval: E4
  run_id: minted-anh-va-san-sang-ban-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/anh-va-san-sang-ban/rang/chay.sh
  verified_at: 2026-12-07T03:48:19Z
  screenshot: evidence/e4-dau-ho-so-360.png
  observed: |
    e4-dau-ho-so-360 and 414: record panel with a Sửa button row, then a large photo (a room with a window and a sofa) running edge to edge, with «1/8» at its bottom-right corner. Directly under it is a strip of small photos, the first one selected. Below that are the status badge, 4,32 tỷ and the summary. e4-dau-ho-so-1024 and 1440: the large photo with «1/8» sits inside the body padding, with the strip under it (6 thumbs at 1024, 8 at 1440). Summary follows. The "3/8" change after clicking the third thumb is checked by the test, not shown in a frame. e4-khong-anh-360, 414, 1024 and 1440 (unit 1101): the Sửa row is followed straight by the status badge, price and summary. There is no photo area, no blank gap and no rule between the record head and the summary. All frames match Expected.
  network_observed: n-a (driver)

- eval: E5
  run_id: minted-anh-va-san-sang-ban-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/anh-va-san-sang-ban/rang/chay.sh
  verified_at: 2026-12-07T03:48:19Z
  output: |
    3 passed (1.6m)

- eval: E6
  run_id: minted-anh-va-san-sang-ban-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/anh-va-san-sang-ban/rang/chay.sh
  verified_at: 2026-12-07T03:48:19Z
  output: |
    2 passed (1.4m)

- eval: E7
  run_id: minted-anh-va-san-sang-ban-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/anh-va-san-sang-ban/rang/chay.sh
  verified_at: 2026-12-07T03:48:19Z
  output: |
    2 passed (1.7m)

- eval: E8
  run_id: minted-anh-va-san-sang-ban-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/anh-va-san-sang-ban/rang/chay.sh
  verified_at: 2026-12-07T02:39:27Z
  carried_from_round: 1
  # carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E9
  run_id: minted-anh-va-san-sang-ban-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/anh-va-san-sang-ban/rang/chay.sh
  verified_at: 2026-12-07T02:39:27Z
  carried_from_round: 1
  # carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E10
  run_id: minted-anh-va-san-sang-ban-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/anh-va-san-sang-ban/rang/chay.sh
  verified_at: 2026-12-07T03:48:19Z
  output: |
    9 passed (2.9m)

- eval: E11
  run_id: minted-anh-va-san-sang-ban-E11-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/anh-va-san-sang-ban/rang/chay.sh
  verified_at: 2026-12-07T03:48:19Z
  screenshot: evidence/e11-trong-360.png
  observed: |
    trong-360/414: «HÌNH ẢNH» with «Thêm ảnh», tabs «Gửi được 0 / Nội bộ 0», «Chưa có ảnh gửi được cho khách», «Ảnh ở ngăn này mới ra trang khách.», and NO drop hint. trong-1024/1440: the same, plus the line «Kéo ảnh vào đây, hoặc dán bằng ⌘V (Ctrl+V trên Windows)» (wrapped to two lines at 1024). co-anh-360/414/1024/1440: tabs «Gửi được 8 / Nội bộ 2», photos in a 3-column grid (8 tiles, 3+3+2), «Bìa» chip at the top left of the first tile and «…» buttons at the top right of each tile, no overlap seen; at 1024 and 1440 the drop hint sits under the grid. dang-gui-o-do-360: tile IMG_2041.JPG with a blue progress bar, next to a red-dashed tile with a warning icon, «Ảnh HEIC chưa đọc được — xuất sang JPEG rồi thêm lại», so-do.heic, button «Bỏ». noi-bo-360: «Nội bộ 2» tab active, two document-like tiles with a red circle stamp. noi-bo-khoa-360: «Nội bộ» tab with a lock icon and the line «Chỉ người giữ căn và trưởng nhóm xem». san-sang-360/1440: green badge «Sẵn sàng bán» and button «Đưa lên Đang bán». chua-san-sang-360/1440: badge «Chưa sẵn sàng bán» with a dashed circle icon and the missing item «thiếu pháp lý, hiện trạng».
  network_observed: n-a (driver)

- eval: E12
  run_id: minted-anh-va-san-sang-ban-E12-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/anh-va-san-sang-ban/rang/chay.sh
  verified_at: 2026-12-07T03:48:19Z
  output: |
    5 passed (53.9s)

- eval: E13
  run_id: minted-anh-va-san-sang-ban-E13-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-07T03:48:19Z
  output: |
    22 tệp giao diện ngoài bản đồ

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-anh-va-san-sang-ban-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-07T03:48:19Z

- cmd: npm run build
  run_id: minted-anh-va-san-sang-ban-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-07T03:48:19Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-anh-va-san-sang-ban-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-07T03:48:19Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay.

Baseline khong do: mọi eval ghi baseline n-a vì evals.yaml không đổi từ lần đo cuối ở round 1.

Eval không phân biệt (xanh trên cả bản mới lẫn bản gốc, chứng minh bộ chạy chứ không phải tính năng; nên viết lại để assert hành vi mới hoặc xác nhận là regression-guard có chủ ý): E13 (lệnh chấm khuôn design-floor-khuon).

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1, E3, E5, E6, E7, E10 failed. E1, E3, E7, E10 đỏ vì bước dọn cuối của bộ e2e-db báo bộ chạy có đăng nhập đã ghi 4 đến 18 tệp vào _acceptance/ (các khung E4-step, E11-step, E4-network.txt), còn các ca ở 1440 đều xanh và các kích cỡ khác bị bỏ qua. E5 và E6 đỏ vì kết nối Postgres bị cắt giữa bài tests/db/anh-can.db.test.ts. Lệnh DATABASE_URL= make e2e (không gắn eval) cũng đỏ ở 3 bài E8 của hồ sơ chỉ-đọc và hộp thoại truy cập. Returned to implementation.
Round 2: E1, E2, E3, E4, E5, E6, E7, E10, E11, E12, E13 xanh trên commit f76152c8 (bộ có đăng nhập chạy từ bản checkout riêng của commit được chấm); E8 và E9 giữ nguyên từ round 1 vì delta không chạm paths của chúng; ba lệnh suite xanh.

### Re-pin lần 1 — 2026-12-07, do nhánh đã lấy main b5afa603 sau lượt chấm 2; ghim lại sau chữ ký (G-0712-36)
run_id: repin-20261207T143121Z-90658
sha: c59232b1e0273477d04c09bfeb4c14a6cf13fe24 · suites: 3 lệnh exit 0 · evals: 11/11 eval máy đạt kỳ vọng · ngoài làn máy: E4, E11 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)
