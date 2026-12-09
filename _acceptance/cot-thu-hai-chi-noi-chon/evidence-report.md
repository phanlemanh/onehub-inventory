---
schema_version: 2
feature_slug: cot-thu-hai-chi-noi-chon
verdict: REJECT
failed_evals: [E1, E5, E7, E12, E11]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 8e578aed86577aa8787b8629c6dbc9b942458c11
human_signoff:
---

# Evidence Report: cot-thu-hai-chi-noi-chon

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | FAIL |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | FAIL |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | FAIL |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-9 | script | PASS |
| E11 | AC-1 | ui-check | FAIL |
| E12 | AC-9 | script | FAIL |

Mọi lệnh đỏ đều gắn với một eval; không có lệnh đỏ nào nằm ngoài eval.

## Evidence

- eval: E1
  run_id: minted-cot-thu-hai-chi-noi-chon-E1-r3
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T02:23:13Z
  output: |
    Ca «AC-1 · column holds places only» ở 1440 đỏ: lỗi «ngan khong mo» tại tools/e2e_templates/settle.ts:30 (openSheet), từ spec dòng 629.
    Bài đếm: 1 đỏ, 6 bỏ qua, 1 xanh (1.4m). Ca «the place checks fail on …» xanh.

- eval: E2
  run_id: minted-cot-thu-hai-chi-noi-chon-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T02:23:13Z
  output: |
    2 passed (1.1m)

- eval: E3
  run_id: minted-cot-thu-hai-chi-noi-chon-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T02:23:13Z
  output: |
    2 passed (58.4s)

- eval: E4
  run_id: minted-cot-thu-hai-chi-noi-chon-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T02:23:13Z
  output: |
    2 passed (58.6s)

- eval: E5
  run_id: minted-cot-thu-hai-chi-noi-chon-E5-r3
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T02:23:13Z
  output: |
    Các ca goc-nhin.spec.ts xanh (lưu, mở lại, đổi tên, xoá, axe...); 19 passed, 37 skipped (5.0m).
    Lỗi ngoài ca: «the signed-in suite wrote into _acceptance/ (8 files)» tại canh-ho-so.ts:75, gồm E11-network.txt và các E11-step*.png.

- eval: E6
  run_id: minted-cot-thu-hai-chi-noi-chon-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T02:23:13Z
  output: |
    22 passed (4.3m)

- eval: E7
  run_id: luot-e2e-27512
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T02:23:13Z
  output: |
    Ca «AC-7 · dragging the edge changes the width within 192–320 px, the arrows too, a reload keeps it» quá hạn 30000ms ở cả 1024 và 1440.
    Ca «the width check fails on a width past the bounds» xanh. 2 failed, 4 skipped, 2 passed (1.5m).

- eval: E8
  run_id: minted-cot-thu-hai-chi-noi-chon-E8-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T02:23:13Z
  output: |
    8 passed (1.2m)

- eval: E9
  run_id: minted-cot-thu-hai-chi-noi-chon-E9-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T02:23:13Z
  output: |
    31 passed (3.3m)

- eval: E10
  run_id: minted-cot-thu-hai-chi-noi-chon-E10-r3
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-09T02:23:13Z
  output: |
    14 tệp giao diện ngoài bản đồ; không dòng «lệch:» nào cho nhóm luoi.

- eval: E11
  run_id: minted-cot-thu-hai-chi-noi-chon-E11-r3
  exit_code: 1
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-09T02:23:13Z
  screenshot: evidence/E11-step1.png
  observed: |
    Cột thứ hai 1440 chỉ có «Tất cả hàng» và các dự án với toà, không «Theo trạng thái», không «Góc nhìn của tôi», không số, không thanh cuộn; dải thẻ trạng thái nằm trên bảng, một thẻ sáng, đọc được ở sáng và tối; 414 dải trên danh sách thẻ; trình đơn «Góc nhìn» có mục «đã đổi»; gập và kéo đúng.
    Điểm lệch: lúc nghỉ nút gập là MỘT thanh xám đặc 2px cao 16px, không phải hai nét mảnh như Expected.
  network_observed: n-a (driver)
  output: |
    Một khẳng định không đạt: nút gập lúc nghỉ không hiện hai nét mảnh. Các bước còn lại khớp Expected.

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-cot-thu-hai-chi-noi-chon-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-09T02:23:13Z

- cmd: npm run build
  run_id: minted-cot-thu-hai-chi-noi-chon-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-09T02:23:13Z

- eval: E12
  run_id: r3-l11-1-20261209022313
  exit_code: 2
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-09T02:23:13Z
  output: |
    DATABASE_URL= make e2e: 4 failed, 2161 skipped, 2179 passed (42.0m).
    Đỏ ở khổ 360: anh-can.spec.ts:103 (E4 · the photo at the head of the record), app-shell.spec.ts:507 (no column takes the screen... @cho), bo-nut.spec.ts:78 (bon-vai-hai-kho), bo-nut.spec.ts:125 (axe-sang-toi, quá hạn 30000ms).

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không-phân-biệt (xanh ở cả HEAD lẫn baseline): E10 (lệnh design-floor-khuon.mjs --kiem). Đây là kiểm khuôn, nên xác nhận là regression-guard có chủ ý hoặc viết lại để khẳng định hành vi mới.

Baseline khong do:
- bash _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh E1: bo qua baseline: tep _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9a89ec42895a8585b7b41752f6f0ef4abd9ef669 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh E2: bo qua baseline: tep _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9a89ec42895a8585b7b41752f6f0ef4abd9ef669 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh E3: bo qua baseline: tep _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9a89ec42895a8585b7b41752f6f0ef4abd9ef669 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh E4: bo qua baseline: tep _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9a89ec42895a8585b7b41752f6f0ef4abd9ef669 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh E5: bo qua baseline: tep _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9a89ec42895a8585b7b41752f6f0ef4abd9ef669 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh E6: bo qua baseline: tep _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9a89ec42895a8585b7b41752f6f0ef4abd9ef669 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh E7: bo qua baseline: tep _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9a89ec42895a8585b7b41752f6f0ef4abd9ef669 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh E8: bo qua baseline: tep _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9a89ec42895a8585b7b41752f6f0ef4abd9ef669 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh E9: bo qua baseline: tep _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9a89ec42895a8585b7b41752f6f0ef4abd9ef669 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval chạy một lần, không eval nào có pass_rate lẫn lộn.

## Iterations

Round 1: lịch sử round này không có trong đầu vào của bước soạn.
Round 2: E5, E11, E12 đỏ (theo bản ghi S4 round 2) — sửa nút gập theo kiểu Verve, đổi lời AC-8 L2 và E11 theo ý chủ kho. Trả về triển khai.
Round 3: E1, E5, E7, E12, E11 đỏ — E1 và E7 quá hạn hoặc ngăn không mở ở e2e; E5 bị chặn vì bộ có cơ sở dữ liệu ghi vào _acceptance/; E12 có 4 ca đỏ ở 360; E11 nút gập lúc nghỉ là một nét đặc thay vì hai nét mảnh.
