---
schema_version: 2
feature_slug: loi-luat-mot-lan-mot-nguoi
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 2e18f28eabf5811cd6f9d8d788dfcc7ba4408b01
human_signoff: Manh Phan 2026-12-25
---

# Evidence Report: loi-luat-mot-lan-mot-nguoi

còn 1 mục trong hợp đồng chưa định đoạt — người quyết ở Cổng Bằng chứng

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-5 | script | PASS |

Mọi eval máy đều đạt, không có mục judgment và không eval nào dao động. Hợp đồng hạng T3, người quyết ở Cổng 2.

## Evidence

- eval: E1
  run_id: minted-loi-luat-mot-lan-mot-nguoi-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/loi-luat-mot-lan-mot-nguoi/rang/do.mjs
  verified_at: 2026-12-24T11:44:22Z
  output: |
    luat: only the signal and the reason of SP-3 changed, to the approved text

- eval: E2
  run_id: minted-loi-luat-mot-lan-mot-nguoi-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/loi-luat-mot-lan-mot-nguoi/rang/do.mjs
  verified_at: 2026-12-24T11:44:22Z
  output: |
    dau-hieu: finds 3 calls the old one missed, flags 0 lines in 822 files of main

- eval: E3
  run_id: minted-loi-luat-mot-lan-mot-nguoi-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/loi-luat-mot-lan-mot-nguoi/rang/do.mjs
  verified_at: 2026-12-24T11:44:22Z
  output: |
    commit: commit 67cfb4f5 changes only PRODUCT-INVARIANTS.md and quotes the owner

- eval: E4
  run_id: minted-loi-luat-mot-lan-mot-nguoi-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/loi-luat-mot-lan-mot-nguoi/rang/hai-chieu.mjs
  verified_at: 2026-12-24T11:44:22Z
  output: |
    ℹ duration_ms 21099.907334
    (đoạn đầu ra giữ lại không có dòng đếm tests/pass/fail; kết quả dựa trên mã thoát)

- eval: E5
  run_id: minted-loi-luat-mot-lan-mot-nguoi-E5-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.test.sp3_luat
  verified_at: 2026-12-24T11:44:22Z
  output: |
    (đoạn đầu ra giữ lại trống; kết quả dựa trên mã thoát, số ca bỏ qua không đọc được từ đoạn này)

- eval: E6
  run_id: minted-loi-luat-mot-lan-mot-nguoi-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-24T11:44:22Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-loi-luat-mot-lan-mot-nguoi-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-24T11:44:22Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-loi-luat-mot-lan-mot-nguoi-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-24T11:44:22Z

## Known limits

- Khai trước trong hợp đồng: dấu hiệu bắt chỗ gọi thẳng thư viện, không bắt hàm của sản phẩm bọc bên ngoài; bài `tests/zalo-khong-gui.test.ts` giữ phần ấy.
- Khai trước trong hợp đồng: thư viện 2.4.0 còn lệnh gửi khác mà dấu hiệu không bắt (ảnh dán, giọng nói, video, liên kết, danh thiếp, thẻ ngân hàng).
- Khai trước trong hợp đồng: sau khi gộp, phép đo lời luật của `loi-luat-zalo-cua-san` đỏ; của `sp-3-viet-lai` đã đỏ từ 22/12. Lưới trên PR không báo hai hồ sơ này.
- Khai trước trong hợp đồng: E1 và E4 đòi đúng cả tệp luật của vòng này, nên lần sửa luật sau sẽ làm chúng đỏ.

## Ngoài hợp đồng

Chi tiết và đề xuất ở `review-findings.md`; người quyết ở Gate 2.

- Thay đổi luật SP-3 chưa có mục nhật ký wiki.

## Analyst

Eval không phân biệt (đạt trên cả HEAD lẫn baseline):

- E5 (`npx vitest run tests/product-invariants.test.ts tests/hoi-dau-chu-bao-sai-luat.test.ts --coverage.enabled=false`): xem như phép giữ hồi quy, hoặc viết lại để khẳng định hành vi mới. Lượt baseline chạy trên cây cũ, nên nó không đo được vế «trên bản luật trước vòng ca SP-3 đỏ» của eval này.

Baseline khong do:

- node _acceptance/loi-luat-mot-lan-mot-nguoi/rang/do.mjs luat: bo qua baseline: tep _acceptance/loi-luat-mot-lan-mot-nguoi/rang/do.mjs co o cay dang kiem nhung chua co o merge-base 1860803976234594747057c683f8a2a7e64d457d — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/loi-luat-mot-lan-mot-nguoi/rang/do.mjs dau-hieu: bo qua baseline: tep _acceptance/loi-luat-mot-lan-mot-nguoi/rang/do.mjs co o cay dang kiem nhung chua co o merge-base 1860803976234594747057c683f8a2a7e64d457d — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/loi-luat-mot-lan-mot-nguoi/rang/do.mjs commit: bo qua baseline: tep _acceptance/loi-luat-mot-lan-mot-nguoi/rang/do.mjs co o cay dang kiem nhung chua co o merge-base 1860803976234594747057c683f8a2a7e64d457d — eval moi, chay tren code cu khong phan biet gi
- node --test _acceptance/loi-luat-mot-lan-mot-nguoi/rang/hai-chieu.mjs: bo qua baseline: tep _acceptance/loi-luat-mot-lan-mot-nguoi/rang/hai-chieu.mjs co o cay dang kiem nhung chua co o merge-base 1860803976234594747057c683f8a2a7e64d457d — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu

## Variance

none — không eval nào chạy nhiều lượt hay dao động.

## Iterations

Round 1: E1–E6 đạt, không eval nào hỏng. Review còn một điểm trong hợp đồng (AC-1, phép đo dấu hiệu) và một điểm ngoài hợp đồng, ghi ở `review-findings.md`.
