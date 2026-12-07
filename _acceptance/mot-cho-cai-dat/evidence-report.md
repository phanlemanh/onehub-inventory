---
schema_version: 2
feature_slug: mot-cho-cai-dat
verdict: PASS
failed_evals: []
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 5f48663d0b3239d1b7d8dcb3c80383f39fbaf532
human_signoff: Manh Phan 2026-12-08
---

# Evidence Report: mot-cho-cai-dat

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1, AC-2, AC-3, AC-4, AC-5 | test | PASS |
| E2 | AC-3, AC-1, AC-2, AC-4, AC-5, AC-6 | script | PASS |
| E3 | AC-8 | script | PASS |
| E4 | AC-7, AC-9 | script | PASS |
| E5 | AC-2, AC-6, AC-7, AC-9 | ui-check | PASS |

## Evidence

- eval: E1
  run_id: minted-mot-cho-cai-dat-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/mot-cho-cai-dat/rang/chay.sh
  verified_at: 2026-12-07T12:49:32Z
  output: |
    tests/mot-cho-cai-dat.test.ts xanh trên NAV thật và bảng quyền thật.

- eval: E2
  run_id: minted-mot-cho-cai-dat-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/mot-cho-cai-dat/rang/chay.sh
  verified_at: 2026-12-07T12:49:32Z
  output: |
    gac-hydration: 0 canh bao

- eval: E3
  run_id: minted-mot-cho-cai-dat-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/mot-cho-cai-dat/rang/chay.sh
  verified_at: 2026-12-07T12:49:32Z
  output: |
    tests/language.test.ts và nhãn «Cài đặt» xanh.

- eval: E4
  run_id: minted-mot-cho-cai-dat-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/mot-cho-cai-dat/rang/chay.sh
  verified_at: 2026-12-07T12:49:32Z
  output: |
    gac-hydration: 0 canh bao

- eval: E5
  run_id: minted-mot-cho-cai-dat-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/mot-cho-cai-dat/rang/chay.sh
  verified_at: 2026-12-07T12:49:32Z
  screenshot: evidence/E5-day-bieu-tuong-1440-light.png
  observed: |
    1440 light/dark (day-bieu-tuong): a rail of four icons, the gear last, a «Cài đặt» tooltip; no Thành viên or Tuỳ chỉnh; the Hôm nay page is empty. cai-dat-quan-tri-1440: second column with «Cá nhân» (Giao diện, lit) then «Sàn» (Thành viên, Nhãn riêng, Trường riêng, Từ điển giá trị, Căn chờ khớp, Mẫu nhập, Thuế phí), plain items with no numbers, header «Cài đặt › Giao diện», one «Chế độ màu» card with Sáng/Tối/Theo thiết bị, the chosen one filled; dark theme equally readable. cai-dat-dau-khach-1440: same two groups, no Thành viên, no Nạp tệp, «Nhãn riêng» lit, header «Cài đặt › Nhãn riêng». menu-tai-khoan-1440: the menu shows the user's name and the email, «Cài đặt», «Chế độ màu» with three icons, «Đăng xuất». 360 light/dark: the page frames show a header with the sàn name and a bottom bar Hôm nay/Bảng hàng/Đã gửi/Tài khoản, with the drawer closed, and no text cut off; the Giao diện card wraps cleanly. The drawer frames (ngan-360, and menu-tai-khoan-360) show the rail with the gear and the same two groups, «Cá nhân» then «Sàn», with the lit item; menu-tai-khoan-360 shows the same menu rows. Nothing in any frame contradicts the Expected.
  network_observed: n-a (driver)

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-mot-cho-cai-dat-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-07T12:49:32Z

- cmd: npm run build
  run_id: minted-mot-cho-cai-dat-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-07T12:49:32Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-mot-cho-cai-dat-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-07T12:49:32Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay

Eval không-phân-biệt: không có.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E5 rejected — khung ảnh vòng 1 chưa đạt (dải biểu tượng/cột thứ hai); returned to implementation.
Round 2: E1-E5 và ba lệnh suite xanh tại 0a84a7ec; verdict PASS.

### Re-pin lần 1 — 2026-12-07, do ghim lần 4: VP13 + IA-1 sau sửa bài App Shell, phép kiểm lộ tên và sổ màn đo (916fad2e)
run_id: repin-20261207T150347Z-56846
sha: 916fad2ec8f0ab877c2ead718d645632f13dbfbd · suites: 3 lệnh exit 0 · evals: 4/4 eval máy đạt kỳ vọng · ngoài làn máy: E5 · AC không có chốt máy: AC-2, AC-6, AC-7, AC-9 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)

### Re-pin lần 2 — 2026-12-07, do ghim lại sau chữ ký: main e27c6301 vào nhánh
run_id: repin-20261207T212817Z-22690
sha: 5f48663d0b3239d1b7d8dcb3c80383f39fbaf532 · suites: 3 lệnh exit 0 · evals: 4/4 eval máy đạt kỳ vọng · ngoài làn máy: E5 · AC không có chốt máy: AC-2, AC-6, AC-7, AC-9 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)
