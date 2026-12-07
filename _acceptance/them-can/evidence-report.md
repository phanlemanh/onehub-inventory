---
schema_version: 2
feature_slug: them-can
verdict: REJECT
failed_evals: ["E2"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: f29838fc2e95f8b988f9059c8464aa9841debba1
human_signoff:
---

# Evidence Report: them-can

Round 3. Nội dung này thay toàn bộ bản của các round cũ; lịch sử round nằm ở mục Iterations.

Lệnh fail không gắn eval: không có. Lệnh fail duy nhất, `bash _acceptance/them-can/rang/chay.sh E2`, thuộc eval E2.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-1 | script | FAIL |
| E3 | AC-2 | script | PASS |
| E4 | AC-3 | script | PASS |
| E5 | AC-3 | script | PASS |
| E6 | AC-4 | script | PASS |
| E7 | AC-5 | script | PASS |
| E8 | AC-6 | script | PASS |
| E9 | AC-6 | script | PASS |
| E10 | AC-7 | script | PASS |
| E11 | AC-8 | script | PASS |
| E12 | AC-9 | ui-check | PASS |
| E13 | AC-9 | script | PASS |
| E14 | AC-9 | script | PASS |
| E15 | AC-9 | script | PASS |
| E16 | AC-10 | script | PASS |
| E17 | AC-11 | script | PASS |
| E18 | AC-12 | script | PASS |
| E19 | AC-13 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-them-can-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T07:16:29Z
  output: |
    (lệnh không in dòng nào ra cuối kết quả)

- eval: E2
  run_id: minted-them-can-E2-r3
  exit_code: 2
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T07:16:29Z
  output: |
    chay.sh: unknown eval 'E'
  note: |
    Lệnh `bash _acceptance/them-can/rang/chay.sh E2` dừng ngay vì chay.sh đọc tên eval thành 'E' chứ không phải 'E2', nên ca 'them can tren man' ở 1440 chưa chạy. Eval này FAIL vì không có bằng chứng, chưa thể kết luận về hành vi của màn.

- eval: E3
  run_id: minted-them-can-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T07:16:29Z
  output: |
    (lệnh không in dòng nào ra cuối kết quả)

- eval: E4
  run_id: minted-them-can-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T07:16:29Z
  output: |
    (lệnh không in dòng nào ra cuối kết quả)

- eval: E5
  run_id: r3-l5-1-20261207071629
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T07:16:29Z
  output: |
    1 passed (15.8s)

- eval: E6
  run_id: minted-them-can-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T07:16:29Z
  output: |
    (lệnh không in dòng nào ra cuối kết quả)

- eval: E7
  run_id: minted-them-can-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T07:16:29Z
  output: |
    1 passed (39.1s)

- eval: E8
  run_id: minted-them-can-E8-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T07:16:29Z
  output: |
    cach-ly: 48 ca đạt, vai quy_hang_app, nối bằng quy_hang_login

- eval: E9
  run_id: r3-l9-1-20261207071629
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T07:16:29Z
  output: |
    1 passed (36.6s)

- eval: E10
  run_id: minted-them-can-E10-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T07:16:29Z
  output: |
    1 passed (20.1s)

- eval: E11
  run_id: minted-them-can-E11-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T07:16:29Z
  output: |
    2 passed (24.2s)

- eval: E12
  run_id: minted-them-can-E12-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-07T07:16:29Z
  screenshot: evidence/E12-step1.png
  observed: |
    1440, in every frame the draft opens as the right-hand panel "Căn mới / Bản nháp" beside the grid. 360, in every frame the draft takes the whole screen and the grid is not visible.
    - trong: empty "Mã căn" field with a grey placeholder, "Lần chào đang mở" with the owner and "Giá chào 4,65 tỷ / Không bắt buộc" (grey, probably also a placeholder), "Lưu căn".
    - dang-tim: code C1-1306 typed, a dropdown showing "Đang tìm…".
    - mot-can: after the code is found, the draft shows "Vinhomes Ocean Park 3 – The Crown · Căn hộ" with Toà, Tầng 13, Diện tích 110,4 m² and Loại hình.
    - nhieu-can: a dropdown with 3 candidates: "1406 · S1.02 · The Sapphire 1", "1206 · S1.03 · …", "0801 · [MAU] Toà E1 · …".
    - da-co-tin: "S1.02-1406 đã có tin đang mở." in red on the field, with a blue "Mở hồ sơ" link.
    - khong-thay: dropdown "Danh mục chưa có căn KHONG-CO-… / Tạo căn tay".
    - gan-dung: dropdown "Có phải căn này? 0904 · S1.01 · The Sapphire 1 / Không phải — tạo căn tay".
    - lan-truoc: price 3,5 tỷ in the head, "Các lần chào: Ngừng hẳn · 15/11/2026 · 3,5 tỷ", a ticked box "Lấy lại thông tin lần chào trước". At 360 the head is slightly clipped at the top because the panel is scrolled.
    - can-tay: free fields Mã căn, Toà "Toà của sàn" and Căn, with "Không bắt buộc" under them; Giá chào "950tr"; head shows "950 triệu".
    - dang-luu: the fields are greyed out and the button reads "Đang lưu…" in a lighter blue.
    - loi: red text "Chưa lưu được — máy chủ báo lỗi. Chữ đã gõ còn nguyên; bấm «Thử lại»." with a "Thử lại" button.
    - can-mang: red "Cần mạng để thêm căn". At 1440 an orange banner above the grid reads "Mất kết nối mạng. Thiết bị đang không có mạng nên thay đổi mới chưa lưu được…". At 360 only the red line is visible, because the draft covers the banner.
    - bo-nhap: a blurred background with the dialog "Bỏ bản nháp này? Chữ bạn vừa gõ chưa được lưu; bỏ thì mất, ở lại thì còn nguyên." and the buttons "Bỏ bản nháp" (red) and "Ở lại" (blue). At 360 the buttons are stacked.
    - gan-can-chon: dialog "Gắn sang căn khác. Tin này đang ở căn 1303…" with the field "S1.02-1006" and the buttons "Thôi" and "Gắn sang căn khác". The record 1303 is blurred behind it at 1440 and visible behind it at 360.
    - gan-can-tu-choi: the same dialog, field "S1.02-1406" with a red border and the red line "1406 đã có tin đang mở.".
    No frame contradicts the expected text.
  network_observed: n-a (driver)
  output: |
    Step 3: opened all 30 files and looked at each.
    Frames saved: the 30 files above, plus E12-step1.png (a copy of them-can-trong-1440.png). E12-network.txt notes the driver has no network reader.
    Assertions: 30/30 files present and non-empty PASS; every state shows its text at both widths PASS; 360 shows the draft full-screen PASS.

- eval: E13
  run_id: minted-them-can-E13-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T07:16:29Z
  output: |
    1 passed (19.6s)

- eval: E14
  run_id: minted-them-can-E14-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.floor
  verified_at: 2026-12-07T07:16:29Z
  output: |
    (lệnh không in dòng nào ra cuối kết quả)

- eval: E15
  run_id: minted-them-can-E15-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-07T07:16:29Z
  output: |
    35 tệp giao diện ngoài bản đồ

- eval: E16
  run_id: minted-them-can-E16-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T07:16:29Z
  output: |
    (lệnh không in dòng nào ra cuối kết quả)

- eval: E17
  run_id: r3-l16-1-20261207071629
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T07:16:29Z
  output: |
    (lệnh không in dòng nào ra cuối kết quả)

- eval: E18
  run_id: minted-them-can-E18-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T07:16:29Z
  output: |
    1 passed (38.0s)

- eval: E19
  run_id: minted-them-can-E19-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T07:16:29Z
  output: |
    1 passed (8.5s)

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-them-can-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-07T07:16:29Z

- cmd: npm run build
  run_id: minted-them-can-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-07T07:16:29Z

- cmd: DATABASE_URL= make e2e
  run_id: b6c8qc94j
  exit_code: 0
  verified_at: 2026-12-07T07:16:29Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 2 — baseline khong do lai round nay

Eval không-phân-biệt (xanh cả trên HEAD lẫn baseline, chứng minh harness chứ không chứng minh feature): E14, E15. Hai eval này đo mức sàn thiết kế chung của repo, nên nên viết lại để khẳng định hành vi mới của tính năng, hoặc xác nhận là regression-guard có chủ ý. Baseline round này không đo lại (evals.yaml không đổi từ lần đo baseline cuối ở round 2), nên field baseline của từng eval ghi n-a.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: findings round 1 được sửa (một nơi cho căn chờ khớp, cửa cột của moved_at, đối chứng dương); trả về triển khai.
Round 2: REJECT vì bộ e2e chính và một finding ở AC-8; trả về triển khai, sửa "the move does not block on itself" và gom luật bản nháp với cửa thêm về một chỗ.
Round 3: E2 FAIL — chay.sh báo unknown eval 'E' nên ca 'them can tren man' chưa chạy được; 18 eval còn lại xanh, make check, npm run build và make e2e xanh. Trả về triển khai để sửa cách chay.sh đọc tên eval E2.
