---
schema_version: 2
feature_slug: bo-truong-theo-loai-hinh
verdict: REJECT
failed_evals: ["E10"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: bb3e4c0a395f4620070a2b12ac2d31e3c977f4a3
human_signoff:
---

# Evidence Report: bo-truong-theo-loai-hinh

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Round 2. Nội dung này thay toàn bộ round cũ; lịch sử round nằm ở mục Iterations.

Lệnh fail không gắn eval: không có. Lệnh `ui-check:E10` (exit 1) gắn với eval E10 và được ghi trong khối evidence của E10.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-4 | test | PASS |
| E6 | AC-5 | test | PASS |
| E7 | AC-5 | test | PASS |
| E8 | AC-6 | test | PASS |
| E9 | AC-7 | test | PASS |
| E10 | AC-2 | ui-check | FAIL |
| E11 | AC-6 | script | PASS |
| E12 | AC-8 | test | PASS |
| E13 | AC-8 | script | PASS |
| E14 | AC-8 | script | PASS |
| E15 | AC-8 | script | PASS |
| E16 | AC-8 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-bo-truong-theo-loai-hinh-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-18T22:02:22Z
  output: |
    Duration  3.74s (transform 36%, import 33%, tests 23%, environment 8%)

- eval: E2
  run_id: minted-bo-truong-theo-loai-hinh-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-18T22:02:22Z
  output: |
    4 passed (50.0s)

- eval: E3
  run_id: minted-bo-truong-theo-loai-hinh-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-18T22:02:22Z
  output: |
    2 passed (24.3s)

- eval: E4
  run_id: minted-bo-truong-theo-loai-hinh-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-18T22:02:22Z
  output: |
    2 passed (38.2s)

- eval: E5
  run_id: minted-bo-truong-theo-loai-hinh-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-18T22:02:22Z
  output: |
    Duration  26.24s (tests 99%, transform 1%, import 1%)

- eval: E6
  run_id: minted-bo-truong-theo-loai-hinh-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-18T22:02:22Z
  output: |
    Duration  5.71s (tests 54%, transform 23%, import 18%, environment 5%)

- eval: E7
  run_id: minted-bo-truong-theo-loai-hinh-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-18T22:02:22Z
  output: |
    Duration  19.00s (tests 98%, transform 1%, import 1%)

- eval: E8
  run_id: minted-bo-truong-theo-loai-hinh-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-18T22:02:22Z
  output: |
    Duration  18.90s (tests 98%, transform 1%, import 1%)

- eval: E9
  run_id: minted-bo-truong-theo-loai-hinh-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-18T22:02:22Z
  output: |
    Duration  4.63s (transform 41%, import 38%, environment 14%, tests 7%)

- eval: E10
  run_id: minted-bo-truong-theo-loai-hinh-E10-r2
  exit_code: 1
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-18T22:02:22Z
  screenshot: evidence/E10-step1-ho-so-can-ho-360-sang.png
  observed: |
    I opened all 12 frames with Read. Most of the record content matches Expected. Two points do not: cut text at narrow widths, and no visible type chooser on the unknown-type record.
    Frames that match: step3 and step4 (apartment, 1440, light and dark) show Loại căn, Toà, Loại hình "Căn hộ", Diện tích, Hướng, Tầng 13, Trục, Phòng ngủ and Dự án, with no Số tầng, Hoàn thiện, Vị trí lô or Loại thấp tầng. step1 and step2 (apartment, 360) have the same field set and no horizontal scroll. step7 and step8 (townhouse, 1440): Dãy "LK01" replaces Toà, no Tầng, and Số tầng 4, Hoàn thiện Thô, Vị trí lô Lô góc, Loại thấp tầng Liền kề all have values. step5 and step6 (townhouse, 360) match without horizontal scroll. step9 (villa, 1440): Dãy BT01, Biệt thự, Số tầng 3, Hoàn thiện cơ bản, Lô góc, Song lập, no Tầng. step10 (townhouse draft): Loại hình filled as "Theo danh mục · Nhà phố" with no separate source line under it (weak match). step11 (draft of hand-made unit, unknown type): Loại hình is a select showing "Theo danh mục", no low-rise fields.
    Frames that do not match: step1 and step2 (apartment, 360, light and dark) have the title cut with an ellipsis, "1306 · [...", but Expected says no text may be cut. step12 (unknown type, 414) also has the title cut, "ZZ-anh-414-...". Loại hình shows "—" and the missing list names it (1/6), but the read state has no chooser or edit control next to Loại hình, although Expected says there must be a place to choose; the contract (AC-6, the-cong-1.md line 25) says the type is chosen right there.
  network_observed: n-a (driver)

- eval: E11
  run_id: minted-bo-truong-theo-loai-hinh-E11-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-18T22:02:22Z
  output: |
    2 passed (38.2s)

- eval: E12
  run_id: minted-bo-truong-theo-loai-hinh-E12-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-18T22:02:22Z
  output: |
    at least ~651ms faster with isolate: false — reuses workers across files instead of one per file

- eval: E13
  run_id: minted-bo-truong-theo-loai-hinh-E13-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-18T22:02:22Z
  output: |
    2 passed (18.1s)

- eval: E14
  run_id: minted-bo-truong-theo-loai-hinh-E14-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-18T22:02:22Z
  output: |
    9 tệp giao diện ngoài bản đồ

- eval: E15
  run_id: minted-bo-truong-theo-loai-hinh-E15-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.floor
  verified_at: 2026-12-18T22:02:22Z
  output: |
    (không in mã màu thô nào)

- eval: E16
  run_id: minted-bo-truong-theo-loai-hinh-E16-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.e2e
  verified_at: 2026-12-18T22:02:22Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-bo-truong-theo-loai-hinh-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-18T22:02:22Z

- cmd: npm run build
  run_id: minted-bo-truong-theo-loai-hinh-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-18T22:02:22Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay (evals.yaml khong doi tu lan baseline cuoi). Field baseline cua tung eval ghi n-a.

Eval không-phân-biệt (pass trên cả HEAD lẫn baseline — chứng minh harness, không chứng minh feature; nên viết lại để assert hành vi mới hoặc xác nhận là regression-guard có chủ ý):
- E14 (design-floor-khuon --kiem): regression-guard của khuôn thiết kế, không đo hành vi mới của feature.
- E15 (design-floor-s4): regression-guard của sàn thiết kế ở S4, không đo hành vi mới của feature.

Lệnh suite xanh cả hai phía (make check, npm run build) là regression-guard bình thường, không liệt kê.

## Variance

none — không eval nào chạy nhiều lần (mọi eval runs: 1, deterministic).

## Iterations

Round 1: lịch sử round 1 xem run-log.jsonl và báo cáo round trước; không có chi tiết trong tác vụ này.
Round 2: E10 failed — tiêu đề hồ sơ bị cắt bằng dấu chấm lửng ở khổ hẹp (căn hộ 360 sáng và tối, căn chưa rõ 414) và hồ sơ căn chưa rõ loại hình ở trạng thái đọc không có chỗ chọn loại hình cạnh dòng Loại hình. Returned to implementation.
