---
schema_version: 2
feature_slug: thap-tang-danh-muc-bang-hang
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: a25791bd56762dcc5afdf5acb8da63df6dd25bd2
human_signoff: Phan Le Manh 2026-12-18
---

# Evidence Report: thap-tang-danh-muc-bang-hang

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-2 | test | PASS |
| E2 | AC-4 | test | PASS (mang từ vòng 2) |
| E3 | AC-1 | script | PASS |
| E4 | AC-3 | script | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-5 | script | PASS |
| E11 | AC-5 | ui-check | PASS |
| E12 | AC-6 | ui-check | PASS |
| E13 | AC-5 | script | PASS |
| E14 | AC-5 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-thap-tang-danh-muc-bang-hang-E1-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T13:03:40Z
  output: |
    bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E1 chạy 1 lần, 1 lần qua.

- eval: E2
  run_id: minted-thap-tang-danh-muc-bang-hang-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T06:56:05Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E3
  run_id: r4-l2-1-20261217130340
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T13:03:40Z
  output: |
    bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E3 chạy 1 lần, 1 lần qua.

- eval: E4
  run_id: minted-thap-tang-danh-muc-bang-hang-E4-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T13:03:40Z
  output: |
    bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E4 chạy 1 lần, 1 lần qua.

- eval: E5
  run_id: minted-thap-tang-danh-muc-bang-hang-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T13:03:40Z
  output: |
    bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E5 chạy 1 lần, 1 lần qua.

- eval: E6
  run_id: r4-l5-1-20261217130340
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T13:03:40Z
  output: |
    bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E6 chạy 1 lần, 1 lần qua.

- eval: E7
  run_id: r4-l6-1-20261217130340
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T13:03:40Z
  output: |
    bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E7 chạy 1 lần, 1 lần qua.

- eval: E8
  run_id: minted-thap-tang-danh-muc-bang-hang-E8-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T13:03:40Z
  output: |
    bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E8 chạy 1 lần, 1 lần qua.

- eval: E9
  run_id: minted-thap-tang-danh-muc-bang-hang-E9-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T13:03:40Z
  output: |
    ontology content: ok

- eval: E10
  run_id: r4-l9-1-20261217130340
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T13:03:40Z
  output: |
    gac-hydration: 0 canh bao

- eval: E11
  run_id: minted-thap-tang-danh-muc-bang-hang-E11-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-17T13:03:40Z
  screenshot: evidence/E11-step1.png
  observed: |
    E11-step1.png (loc 1440 sang): Column order is Căn, Toà, Dự án, Phân khu, Trạng thái, ... so Phân khu sits after Dự án. Filter cells under Toà show "LK01" and under Phân khu show "phân khu a", with filter icons lit on both heads. Chips read "Toà: chứa “LK01”" and "Phân khu: chứa “phân khu a”". 4 rows are shown, all Toà LK01 and Phân khu "[MAU] Phân khu A". Footer reads "4 / 7 dòng", which matches the 4 visible rows. Text is clear on the light background.
    E11-step1b.png (loc 360 toi): Dark theme. Header shows "4 / 7 dòng" and "Lọc (2)". Two chips, "Toà: chứa “LK01”" and "Phân khu: chứa “phân khu a”", plus "Xoá tất cả", stacked with no overlap and no clipped text. 4 row cards (LK01-04, LK01-03, 01, 02) all show LK01 · [MAU] Khu thấp tầng. White text on dark navy chips is legible. Only the status tab strip is cut at the right edge, which is horizontal scroll and not an overlap.
    E11-step2.png (cay 1440 sang): The side tree has 3 levels: project "[MAU] Khu thấp tầng" (with "Tất cả"), then "[MAU] Phân khu A" and "[MAU] Phân khu B", then Toà LK01, SH01 under A and BT01, DL01 under B. With the project node chosen, chips read "Dự án: [MAU] Khu thấp tầng" and "Phân khu: chứa “phân khu a”". The grid shows 5 rows (LK01 x4 and SH01 x1), all Phân khu A, and the footer reads "5 / 7 dòng", which matches A = LK01 (4) plus SH01 (1). Light theme is readable.
    All of this matches Expected: the Phân khu column follows Dự án, filter cells carry the typed text, every shown row belongs to the chosen Phân khu/Toà, and the row counts match. The 360 view has readable chips, and the tree has 3 tiers. Dark (360) and light (1440) are both legible.
  network_observed: n-a (driver)

- eval: E12
  run_id: minted-thap-tang-danh-muc-bang-hang-E12-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-17T13:03:40Z
  screenshot: /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/nt-g-thap-tang-b40186/.acceptance-runs/thap-tang-danh-muc-bang-hang/s4-ui/20261217130340/E12-step1.png
  observed: |
    E12-step1.png (1440 sáng): màn «Căn chờ khớp», 2 dòng LK01-03/LK01-04 đang chọn (checkbox xanh); thanh chọn nhiều dòng phía sau nền mờ hiện «2 căn đã chọn», nút xanh «Gán dự án» và «Bỏ chọn». Hộp «Gán dự án» mở: «2 căn đã chọn sẽ thuộc dự án này. Máy khớp ngay những căn có đúng một mã trong dự án ấy.»; bộ chọn liệt kê 4 dự án: [MAU] Khu thấp tầng, Vinhomes Ocean Park 1, Ocean Park 2 – The Empire, Ocean Park 3 – The Crown (không có mục lạ). Chữ rõ, sáng. E12-step1b.png (360 tối): cùng hộp, tiêu đề «Gán dự án», mô tả xuống dòng gọn, nhãn «Dự án», cùng 4 dự án; thanh nền mờ có «2 căn đã chọn» và nút «Gán dự án»; chữ sáng trên nền tối đọc rõ, không chữ đè nhau (danh sách thả chồng lên nút phía dưới theo kiểu popup, đúng bản chất). E12-step2.png (1440 sáng, ngay sau gán): hai căn LK01-03, LK01-04 vẫn ở lưới, cột Dự án = «[MAU] Khu thấp tầng», cột Tình trạng = «Đã khớp»; thông báo góc dưới «Đã khớp 2 căn, còn chờ 0». Khớp Expected.
  network_observed: n-a (driver)

- eval: E13
  run_id: bwukee8ai
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.e2e
  verified_at: 2026-12-17T13:03:40Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E14
  run_id: minted-thap-tang-danh-muc-bang-hang-E14-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-17T13:03:40Z
  output: |
    10 tệp giao diện ngoài bản đồ

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-thap-tang-danh-muc-bang-hang-SUITE-make_check-r4
  exit_code: 0
  verified_at: 2026-12-17T13:03:40Z

- cmd: npm run build
  run_id: minted-thap-tang-danh-muc-bang-hang-SUITE-build-r4
  exit_code: 0
  verified_at: 2026-12-17T13:03:40Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 2 — baseline khong do lai round nay

Eval không phân biệt (pass trên cả HEAD lẫn baseline, chứng minh harness chứ không phải feature; cần viết lại để assert hành vi mới hoặc xác nhận là regression-guard có chủ ý):
- E14 (lệnh chấm khuôn design-floor-khuon) — regression-guard.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 4: tất cả eval PASS; E2 carry-forward từ round 2 (delta không chạm paths của eval). Các round trước xem run-log.jsonl.

### Re-pin lần 1 — 2026-12-17, do gộp main b2e1da01d có PR 339 (sơ đồ đợt bỏ sheet)
run_id: repin-20261217T140730Z-85273
sha: a25791bd56762dcc5afdf5acb8da63df6dd25bd2 · suites: 3 lệnh exit 0 · evals: 12/12 eval máy đạt kỳ vọng · ngoài làn máy: E11, E12 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · giữ theo phần đổi từ 36683b9 (paths không giao phần đổi, không chạy lại): E1←minted-thap-tang-danh-muc-bang-hang-E1-r4, E2←minted-thap-tang-danh-muc-bang-hang-E2-r2, E4←minted-thap-tang-danh-muc-bang-hang-E4-r4, E5←minted-thap-tang-danh-muc-bang-hang-E5-r4, E6←r4-l5-1-20261217130340, E7←r4-l6-1-20261217130340, E10←r4-l9-1-20261217130340 · chạy lại theo phần đổi: E3 (vùng bị chạm: mk/so-do.mk), E8 (vùng bị chạm: tests/db/so-do-dot-bo-sheet.db.test.ts), E9 (vùng bị chạm: wiki/log/2026-12-17-04-h-ng-20-so-do-dot-bo-sheet-th-m-make-so.md), E13 (lệnh trùng một suite chung — suite luôn chạy), E14 (lệnh mang biến shell — không biết lệnh đọc tệp nào)
