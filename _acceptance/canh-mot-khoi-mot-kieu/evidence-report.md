---
schema_version: 2
feature_slug: canh-mot-khoi-mot-kieu
verdict: PENDING-JUDGMENT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: a78baeddc4f0b6be2c2d4c462ec2d618d83b7f88
human_signoff:
---

# Evidence Report: canh-mot-khoi-mot-kieu

còn 1 mục trong hợp đồng chưa định đoạt — người quyết ở Cổng Bằng chứng

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS (mang từ vòng 1) |
| E2 | AC-2 | test | PASS (mang từ vòng 1) |
| E3 | AC-3 | test | PASS (mang từ vòng 1) |
| E4 | AC-1 | test | PASS |
| E5 | AC-5 | test | PASS (mang từ vòng 1) |
| E6 | AC-6 | test | PASS (mang từ vòng 1) |
| E7 | AC-7 | test | PASS (mang từ vòng 1) |
| E9 | AC-9 | test | PASS (mang từ vòng 1) |
| E10 | AC-10 | test | PASS (mang từ vòng 1) |
| E11 | AC-2 | ui-check | PASS (mang từ vòng 1) |
| E12 | AC-4 | test | PASS |
| E13 | AC-1 | script | PASS (mang từ vòng 1) |
| E14 | AC-2 | script | PASS (mang từ vòng 1) |

## Evidence

- eval: E1
  run_id: minted-canh-mot-khoi-mot-kieu-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-25T15:44:56Z
  carried_from_round: 1
  output: |
    carry-forward từ round 1 — delta không chạm paths của eval

- eval: E2
  run_id: minted-canh-mot-khoi-mot-kieu-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-25T15:44:56Z
  carried_from_round: 1
  output: |
    carry-forward từ round 1 — delta không chạm paths của eval

- eval: E3
  run_id: minted-canh-mot-khoi-mot-kieu-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-25T15:44:56Z
  carried_from_round: 1
  output: |
    carry-forward từ round 1 — delta không chạm paths của eval

- eval: E4
  run_id: minted-canh-mot-khoi-mot-kieu-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-25T17:00:45Z
  output: |
    bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh e2e
      10 passed (1.2m)

- eval: E5
  run_id: minted-canh-mot-khoi-mot-kieu-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-25T15:44:56Z
  carried_from_round: 1
  output: |
    carry-forward từ round 1 — delta không chạm paths của eval

- eval: E6
  run_id: minted-canh-mot-khoi-mot-kieu-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-25T15:44:56Z
  carried_from_round: 1
  output: |
    carry-forward từ round 1 — delta không chạm paths của eval

- eval: E7
  run_id: minted-canh-mot-khoi-mot-kieu-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-25T15:44:56Z
  carried_from_round: 1
  output: |
    carry-forward từ round 1 — delta không chạm paths của eval

- eval: E9
  run_id: minted-canh-mot-khoi-mot-kieu-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-25T15:44:56Z
  carried_from_round: 1
  output: |
    carry-forward từ round 1 — delta không chạm paths của eval

- eval: E10
  run_id: minted-canh-mot-khoi-mot-kieu-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-25T15:44:56Z
  carried_from_round: 1
  output: |
    carry-forward từ round 1 — delta không chạm paths của eval

- eval: E11
  run_id: minted-canh-mot-khoi-mot-kieu-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-25T15:44:56Z
  carried_from_round: 1
  screenshot: evidence/E11-step1.png
  observed: |
    Đã mở từng ảnh bằng Read.
    E11-step1.png (360x740, sáng, vai ListAgent): đúng một hộp «Bỏ thay đổi?» nằm giữa màn, trên ngăn «Đổi giá» đang mờ phía sau (ô giá còn 4,65 tỷ, có dòng «Hiểu là», nút Thôi/Lưu). Hộp có câu giải thích xuống hai dòng, nút «Ở lại» và «Bỏ thay đổi», không chữ nào bị cắt. Huy hiệu công cụ dev của Next («N») đè lên nút Lưu của ngăn phía sau; đây là chỉ báo của dev server, không nằm trên hộp hỏi.
    E11-step2.png (1440x900, sáng): đúng một hộp «Bỏ thay đổi?» trên hồ sơ căn 0902 · S1.03. Phía sau mờ vẫn thấy phần chủ nhà với ô «Tên chủ nhà» có «[Tên]». Có «Bỏ thay đổi» và «Ở lại», không chữ nào bị cắt.
    E11-step3.png (sau khi bấm «Ở lại»): không còn hộp; hồ sơ 0902 · S1.03 còn mở; phần «Chủ nhà của căn» còn nút Thôi/Lưu; ô «Tên chủ nhà» đang được focus và còn «[Tên]».
    E11-step4.png (1440x900, tối, vai BuyerAgent): đúng một hộp «Bỏ thay đổi?» nằm trên bảng hàng và cột ghim «Gửi cho khách · 1 căn» (căn 1101). Phía sau mờ thấy ô lời nhắn còn chữ đã sửa và dải «Bỏ chọn». Hộp có «Bỏ thay đổi» và «Ở lại», không chữ nào bị cắt.
    Cả bốn ảnh khớp Expected.
  network_observed: no-app-traffic
  output: |
    carry-forward từ round 1 — delta không chạm paths của eval

- eval: E12
  run_id: minted-canh-mot-khoi-mot-kieu-E12-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-25T17:00:45Z
  output: |
    bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh old
      42 passed (5.9m)

- eval: E13
  run_id: minted-canh-mot-khoi-mot-kieu-E13-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.floor
  verified_at: 2026-12-25T15:44:56Z
  carried_from_round: 1
  output: |
    carry-forward từ round 1 — delta không chạm paths của eval

- eval: E14
  run_id: minted-canh-mot-khoi-mot-kieu-E14-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-25T15:44:56Z
  carried_from_round: 1
  output: |
    carry-forward từ round 1 — delta không chạm paths của eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-canh-mot-khoi-mot-kieu-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-25T15:44:56Z
  carried_from_round: 1
  note: mang sang từ round 1 — lần sửa không chạm paths của khoá executors.script.check

- cmd: npm run build
  run_id: minted-canh-mot-khoi-mot-kieu-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-25T17:00:45Z

- cmd: DATABASE_URL= make e2e
  run_id: r1-l15-1-20261225154456
  exit_code: 0
  verified_at: 2026-12-25T15:44:56Z
  carried_from_round: 1
  note: mang sang từ round 1 — lần sửa không chạm paths của khoá executors.script.e2e

## Known limits

## Ngoài hợp đồng

## Analyst

carried từ round 1 — baseline không đo lại round này

Eval không phân biệt (đạt cả trên nhánh lẫn baseline ở round 1):

- E13: lưới chung của kho (không có mã màu thô), là phép canh hồi quy, không phải bằng chứng cho AC-1.
- E14: bước chấm khuôn, là phép canh hồi quy.

Baseline khong do:

- Mọi dòng baseline của round này là n-a vì round này không đo lại (evals.yaml không đổi từ lần đo ở round 1).
- Ở round 1, các lệnh `bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh` (price, owner, message, e2e, typed, locked, header, dates, debt, old) đã bị bỏ qua baseline: tệp lệnh chưa có ở merge-base 9796466ff4d15a91659b57c9bf2a41ba2c12492e, nên chạy trên code cũ không phân biệt được gì.

Ghi chú về giờ: kết quả máy của round 2 không ghi giờ từng lệnh; các dòng verified_at của E4, E12 và `npm run build` chỉ ghi ngày của phiên soạn báo cáo. Các dòng mang sang giữ nguyên mốc của round 1.

## Variance

Không eval nào chạy nhiều lần trong một round. Hai eval tất định cho kết quả khác nhau giữa hai round trên cùng commit a78baeddc4f0b6be2c2d4c462ec2d618d83b7f88:

- E4 — flaky: đỏ ở round 1, đạt ở round 2. Đuôi đầu ra round 1 in lỗi ngữ cảnh trang bị huỷ do điều hướng khi đang chờ vùng dữ liệu; chưa xác định nguyên nhân gốc.
- E12 — flaky: đỏ ở round 1, đạt ở round 2. Đuôi đầu ra round 1 không in nguyên nhân; chưa xác định nguyên nhân gốc.

## Ghi chú của người chạy

Mục này do dãy chấm thêm tay sau khi máy soạn báo cáo; phần còn lại giữ nguyên chữ máy.

- **Vì sao round 1 đỏ hai phép:** lỗi bàn đo, không phải ca chập chờn như mục Variance ghi. Thư mục chấm của round 1 có tệp cấu hình riêng của máy, và hai lệnh `chay.sh e2e`, `chay.sh old` không đặt `DATABASE_URL` trống, nên trang mở ra màn «Đăng nhập»: 87 trong 90 ca đỏ lưu lại màn ấy, 3 ca còn lại có yêu cầu `/login` trong vết mạng. Chạy riêng E4 với `DATABASE_URL=` trống ở chính thư mục đó thì xanh.
- **Lượt chạy lại ở đâu:** một worktree mới ở đúng commit a78baeddc, không có `.env` hay `.env.local`. Chỉ E4, E12 và `npm run build` chạy lại.
- **Đánh số:** kit ghi lượt này là round 2. Theo luật 48 của đợt, đây là chạy lại vì hạ tầng trên cùng mã, không tính là một vòng.
- **`make check` và `make e2e` mang sang:** kho chưa khai `feature_loop.suite_paths` nên kit không tự mang. Dãy chấm điền tay trường `carriedSuites`, giám sát đồng ý; mã lượt gốc là `minted-canh-mot-khoi-mot-kieu-SUITE-make_check-r1` và `r1-l15-1-20261225154456`.
- **E12 ở lượt chạy lại:** `tests/e2e` 104 đạt, 104 bỏ qua; `tests/e2e-db` 42 đạt, 94 bỏ qua; 0 đỏ. Ở round 1 phần `tests/e2e-db` chưa chạy tới.
- **Đường nền đo chung:** hồ sơ này không có tệp đường nền riêng. Dùng lượt đo trên chính commit gốc 9796466ff4d15a91659b57c9bf2a41ba2c12492e do hàng so-co-zalo-va-ket-ban chạy trên MacBook Pro, 23:16:28 đến 23:50:13 ngày 25/12, kit 3.9.0, thoát 0, 2.647 đạt, 3.001 bỏ qua; dòng cuối: «duong-nen: nen xanh · cong_cu xanh · suite xanh · luoi xanh · engine xanh». Số do giám sát chuyển lại từ issue 243; dãy chấm không tự đo.
- **Chuyện ghi dữ liệu ở round 1:** cả 90 vết của các ca đỏ chỉ có `GET`; 24 ca đạt của E12 không lưu vết nên không kiểm được.

## Iterations

Round 1: E4, E12 failed — ca trình duyệt đỏ ở bài mới (E4) và ở các bài đã ký (E12); lệnh suite `DATABASE_URL= make e2e` vẫn đạt. Returned to implementation.

Round 2: không eval nào đỏ — E4, E12 và `npm run build` chạy lại và đạt trên cùng commit với round 1; các eval và lệnh suite còn lại mang sang từ round 1. Phần soát mã còn một finding trong hợp đồng (AC-5) và các mục ngoài hợp đồng, xem review-findings.md.
