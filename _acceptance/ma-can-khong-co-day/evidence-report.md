---
schema_version: 2
feature_slug: ma-can-khong-co-day
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: d5ad7e77e6f2916933b06024ecb0d0e21f69c540
human_signoff: Manh Phan 2026-12-23
---

# Evidence Report: ma-can-khong-co-day

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env


Lượt 2: cả 15 eval đều đạt (10 eval chạy lại, 5 eval mang từ lượt 1), và ba lệnh suite đều đạt, gồm `DATABASE_URL= make e2e` từng bị trả lại ở lượt 1.

Ảnh của E10 ở lượt này là `E10-step1` đến `E10-step12` và `E10-step13-zoom`. Các tệp `E10-step13.png` đến `E10-step32.png` còn trên đĩa là của lượt 1.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-2 | test | PASS |
| E2 | AC-5 | test | PASS (mang từ vòng 1) |
| E3 | AC-1 | test | PASS (mang từ vòng 1) |
| E4 | AC-3 | test | PASS |
| E5 | AC-4 | test | PASS (mang từ vòng 1) |
| E6 | AC-6 | test | PASS (mang từ vòng 1) |
| E7 | AC-7 | test | PASS |
| E8 | AC-8 | test | PASS |
| E9 | AC-7 | script | PASS |
| E10 | AC-7 | ui-check | PASS |
| E11 | AC-10 | script | PASS |
| E12 | AC-10 | script | PASS |
| E13 | AC-9 | test | PASS (mang từ vòng 1) |
| E14 | AC-7 | script | PASS |
| E15 | AC-7 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-ma-can-khong-co-day-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ma-can-khong-co-day/rang/chay.sh
  verified_at: 2026-12-23T04:04:32Z
  output: |
       Duration  85ms (import 48%, transform 30%, tests 16%, worker 6%)

    __EXIT=0

- eval: E2
  run_id: minted-ma-can-khong-co-day-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ma-can-khong-co-day/rang/chay.sh
  verified_at: 2026-12-23T01:51:59Z
  carried_from_round: 1
  output: |
    carry-forward từ round 1 — delta không chạm paths của eval

- eval: E3
  run_id: minted-ma-can-khong-co-day-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ma-can-khong-co-day/rang/chay.sh
  verified_at: 2026-12-23T01:51:59Z
  carried_from_round: 1
  output: |
    carry-forward từ round 1 — delta không chạm paths của eval

- eval: E4
  run_id: bdx0v6ss3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ma-can-khong-co-day/rang/chay.sh
  verified_at: 2026-12-23T04:04:32Z
  output: |
       Duration  838ms (import 64%, transform 26%, tests 10%)

    __EXIT=0

- eval: E5
  run_id: minted-ma-can-khong-co-day-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ma-can-khong-co-day/rang/chay.sh
  verified_at: 2026-12-23T01:51:59Z
  carried_from_round: 1
  output: |
    carry-forward từ round 1 — delta không chạm paths của eval

- eval: E6
  run_id: bev8b1nuc
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ma-can-khong-co-day/rang/chay.sh
  verified_at: 2026-12-23T01:51:59Z
  carried_from_round: 1
  output: |
    carry-forward từ round 1 — delta không chạm paths của eval

- eval: E7
  run_id: minted-ma-can-khong-co-day-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ma-can-khong-co-day/rang/chay.sh
  verified_at: 2026-12-23T04:04:32Z
  output: |
    __EXIT=0

- eval: E8
  run_id: minted-ma-can-khong-co-day-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ma-can-khong-co-day/rang/chay.sh
  verified_at: 2026-12-23T04:04:32Z
  output: |
       Duration  4.61s (tests 86%, import 10%, transform 4%)

    __EXIT=0

- eval: E9
  run_id: r2-l5-1-20261223040432
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ma-can-khong-co-day/rang/chay.sh
  verified_at: 2026-12-23T04:04:32Z
  output: |
      4 passed (47.7s)

    __EXIT=0

- eval: E10
  run_id: minted-ma-can-khong-co-day-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-23T04:04:32Z
  screenshot: evidence/E10-step1.png
  observed: |
    step1 (lưới nhóm 1440 sáng): các dòng nhóm "LK01 · 1 dòng", "[MAU] Phân khu A 2 dòng", "[MAU] Phân khu B 1 dòng", "[MAU] Thời Đại 5 dòng", "Chưa ghi 1 dòng". Tên nhóm đọc trọn, nằm ở cột kế cột Toà, số dòng đứng cùng. Căn không dãy có "—" ở cột Toà. Nhãn số dòng của Phân khu A/B đè lên đường kẻ cột, không đè chữ.
    step2 (1440 tối): cùng bố cục và nội dung như step1, chữ đọc rõ, không chữ nào đè chữ.
    step3 (danh sách nhóm 360 sáng): đầu nhóm LK01 1, [MAU] Phân khu A 2, [MAU] Phân khu B 1, [MAU] Thời Đại 5, đều trọn. Mã dài trên thẻ xuống hai dòng (MauThoiDai-LK-9M-102), không mất chữ, không đè. Nhóm "Chưa ghi" nằm dưới mép màn nên không thấy.
    step4 (360 tối): như step3.
    step5 (cây 1440 sáng): [MAU] Thời Đại mở ra Phân khu B (có mũi mở) và Phân khu A (không mũi), Phân khu A đang sáng. Không mục nào mang số. Lưới lọc đúng 2/10 dòng, nhóm "[MAU] Phân khu A 2 dòng".
    step6 (cây 1440 tối): như step5.
    step7 (cây 360 sáng): ngăn cây có Tất cả hàng, [MAU] Thời Đại, Phân khu B, Phân khu A (sáng, không mũi, không số), tên trọn.
    step8 (cây 360 tối): như step7.
    step9 (hồ sơ 1440 sáng): tựa "MauThoiDai-LK-9M-101" trọn. Dòng phụ "[MAU] Thời Đại · Nhà phố". Các trường CĂN (Loại hình, Diện tích 90,5 m², Số tầng 4, Loại thấp tầng Liền kề...) và không có dòng Dãy. Khoảng trống dưới tựa chỉ chứa nút Sửa ở phải, không trông như lỗi.
    step10 (hồ sơ 1440 tối): như step9.
    step11 (hồ sơ 360 sáng): tựa một dòng "MauTh..." cắt bằng dấu ba chấm cạnh các nút đầu hồ sơ. Không dòng Dãy, không chữ đè.
    step12 (hồ sơ 360 tối): như step11.
    step13-zoom (cắt phóng step1 và step2): nhãn "2 dòng" và "1 dòng" nằm chồng lên đường kẻ cột, chữ trong nhãn và tên nhóm vẫn đọc rõ.
  network_observed: n-a (driver)
  output: |
    A6 chữ không đè nhau: PASS (nhãn số dòng đè đường kẻ cột ở 1440, không đè chữ)
    Frame đã lưu (cùng thư mục .acceptance-runs/ma-can-khong-co-day/s4-ui/20261223040432): E10-step1..12.png = nhom-1440-sang, nhom-1440-toi, nhom-360-sang, nhom-360-toi, cay-1440-sang, cay-1440-toi, cay-360-sang, cay-360-toi, ho-so-1440-sang, ho-so-1440-toi, ho-so-360-sang, ho-so-360-toi; E10-step13-zoom.png = ảnh cắt phóng.
    Ảnh 414 và 1024 không được mở (expected chỉ nêu 360 và 1440). Không sửa mã, không ghi gì dưới _acceptance/ (thay đổi s4-args.json đã có từ trước khi bắt đầu).

- eval: E11
  run_id: r2-l6-1-20261223040432
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ma-can-khong-co-day/rang/chay.sh
  verified_at: 2026-12-23T04:04:32Z
  output: |
    every_db: 79 of 79 test files passed

    __EXIT=0

- eval: E12
  run_id: minted-ma-can-khong-co-day-E12-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ma-can-khong-co-day/rang/chay.sh
  verified_at: 2026-12-23T04:04:32Z
  output: |
    __EXIT=0

- eval: E13
  run_id: minted-ma-can-khong-co-day-E13-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ma-can-khong-co-day/rang/chay.sh
  verified_at: 2026-12-23T01:51:59Z
  carried_from_round: 1
  output: |
    carry-forward từ round 1 — delta không chạm paths của eval

- eval: E14
  run_id: minted-ma-can-khong-co-day-E14-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.floor
  verified_at: 2026-12-23T04:04:32Z
  output: |
    __EXIT=0

- eval: E15
  run_id: minted-ma-can-khong-co-day-E15-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-23T04:04:32Z
  output: |
    12 tệp giao diện ngoài bản đồ

    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-ma-can-khong-co-day-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-23T04:04:32Z

- cmd: npm run build
  run_id: minted-ma-can-khong-co-day-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-23T04:04:32Z

- cmd: DATABASE_URL= make e2e
  run_id: r2-l12-1-20261223040432
  exit_code: 0
  verified_at: 2026-12-23T04:04:32Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay

Eval không phân biệt (đạt trên cả nhánh này lẫn đường nền, đo ở lượt 1):

- E14: `R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-s4.mjs" --root .`
- E15: `R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .`

Hai eval này đo sàn thiết kế và khuôn, không đo hành vi mới của hàng. Cần xác nhận chúng là phép gác hồi quy có chủ ý, hoặc viết lại.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: không eval nào hỏng; lệnh suite `DATABASE_URL= make e2e` hỏng 3 bài ở cỡ 1440, sổ quyết định ghi là hết giờ khi mở trang đúng lúc máy ngủ. Một mục trong hợp đồng (AC-7, phân khu có tên thừa khoảng trắng tách làm hai mục) được trả về sửa.

Round 2: mục AC-7 đã sửa; 10 eval chạy lại, 5 eval mang từ lượt 1; 15 eval và ba lệnh suite đều đạt.
