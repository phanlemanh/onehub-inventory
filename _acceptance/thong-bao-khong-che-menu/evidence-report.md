---
schema_version: 2
feature_slug: thong-bao-khong-che-menu
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: df4c7fbee2da5b1850eb9f4817901b488c3ca6ce
human_signoff:
---

# Evidence Report: thong-bao-khong-che-menu

Vòng 1 bị bác (REJECT), dù cả bốn eval và ba lệnh suite đều chạy xanh. `failed_evals` rỗng vì không eval nào đỏ.

Review có 4 finding nằm trong hợp đồng. Chúng cho thấy phép đo của AC-3 và AC-4 có thể báo xanh trong khi tiêu chí bị phá:

- **AC-3 (E3):** bỏ hoặc nới khẳng định viết nhiều dòng `await expect` / `.poll(...)` mà phép soi vẫn báo «không dòng expect nào bị bỏ». Hai finding cùng nói một lỗ này.
- **AC-3 (E3):** gỡ chuỗi cấm `describe.configure` khỏi phép soi mà ma trận vẫn đủ 10/10 chiều đỏ.
- **AC-4 (E4):** mã thoát của lượt Playwright bị bỏ và báo cáo JSON cũ không bị xoá. Khi không bài nào chạy, phép chấm vẫn có thể báo đủ lượt xanh.

Chi tiết ở `review-findings.md`.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | script | PASS (phép đo có lỗ, xem trên) |
| E4 | AC-4 | test | PASS (phép đo có lỗ, xem trên) |

## Evidence

- eval: E1
  run_id: minted-thong-bao-khong-che-menu-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thong-bao-khong-che-menu/rang/chay.sh
  verified_at: 2026-12-24T02:55:56Z
  output: |
    bao: RF5 360: 1/1 xanh

- eval: E2
  run_id: minted-thong-bao-khong-che-menu-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thong-bao-khong-che-menu/rang/chay.sh
  verified_at: 2026-12-24T02:55:56Z
  output: |
    bao: che-menu 1440: 1/1 xanh

- eval: E3
  run_id: minted-thong-bao-khong-che-menu-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thong-bao-khong-che-menu/rang/chay.sh
  verified_at: 2026-12-24T02:55:56Z
  output: |
    two-way: 10/10 chiều đỏ đúng thông điệp

- eval: E4
  run_id: minted-thong-bao-khong-che-menu-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thong-bao-khong-che-menu/rang/chay.sh
  verified_at: 2026-12-24T02:55:56Z
  output: |
    bao: RF5 cũ: 6/20 đỏ, 2 lần intercepts pointer events

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-thong-bao-khong-che-menu-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-24T02:55:56Z

- cmd: npm run build
  run_id: minted-thong-bao-khong-che-menu-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-24T02:55:56Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-thong-bao-khong-che-menu-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-24T02:55:56Z

## Known limits

- SP-che (hợp đồng đề xuất, chốt ở Cổng Bằng chứng): ở khổ 1440, thông báo lỗi ở góc dưới phải có thể che một mục menu vừa mở trong hồ sơ căn.

## Ngoài hợp đồng

Chín finding, người quyết ở Gate 2. Đề xuất và căn cứ từng mục ở `review-findings.md`.

- `--reporter=list,json` tắt chốt gac-hydration ở E1, E2, E4.
- Bài mới báo đạt ở 360, 414 và 1024 dù không kiểm gì.
- Đối chứng của E4 in «không tái hiện» khi bài cũ không chạy lượt nào.
- Tự kiểm của `bao.mjs` không đi qua nhánh đọc JSON.
- Mẫu đỏ của `bao.mjs` đỏ do thiếu lượt, không do có lượt đỏ.
- `kiem-diff` để lọt nhiều dạng nới bài.
- Lớp `kiem-goi --json` của E1 không có chiều đỏ.
- E4 nhận chân DT-2 bằng sự có mặt của `contract.md`.

## Analyst

none — không eval nào được ghi nhận xanh trên cả nhánh lẫn baseline. Baseline của cả bốn eval không đo được, nên vòng này cũng chưa chứng được eval nào phân biệt code cũ với code mới. Đối chứng thông tin trong E4 (bài Review Focus 5 bản cũ, 6/20 đỏ) không phải baseline A/B.

Baseline khong do:

- bash _acceptance/thong-bao-khong-che-menu/rang/chay.sh E1: bo qua baseline: tep _acceptance/thong-bao-khong-che-menu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 03521dded26c9728981da5050ec611cae107f4b5 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/thong-bao-khong-che-menu/rang/chay.sh E2: bo qua baseline: tep _acceptance/thong-bao-khong-che-menu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 03521dded26c9728981da5050ec611cae107f4b5 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/thong-bao-khong-che-menu/rang/chay.sh E3: bo qua baseline: tep _acceptance/thong-bao-khong-che-menu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 03521dded26c9728981da5050ec611cae107f4b5 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/thong-bao-khong-che-menu/rang/chay.sh E4: bo qua baseline: tep _acceptance/thong-bao-khong-che-menu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 03521dded26c9728981da5050ec611cae107f4b5 — eval moi, chay tren code cu khong phan biet gi

Giờ `verified_at`: E1, E2 và E4 lấy theo giờ trong báo cáo Playwright của lượt chạy. E3 và ba lệnh suite không có giờ riêng, nên ghi theo giờ kết thúc của báo cáo cuối cùng trong vòng.

## Variance

none — không eval nào chạy nhiều lượt gộp với tỉ lệ lẫn lộn.

## Iterations

Round 1: không eval nào đỏ; bác vì 4 finding trong hợp đồng (AC-3: phép soi và ma trận chiều đỏ có lỗ; AC-4: phép chấm có thể xanh từ báo cáo cũ). Trả về implementation.
