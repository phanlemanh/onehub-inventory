---
schema_version: 2
feature_slug: lich-su-muc-thue-phi
verdict: REJECT
failed_evals: ["E8"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 43e5f99f989f6930826d8d971e259fd92695ca4d
human_signoff:
---

# Evidence Report: lich-su-muc-thue-phi

Vòng 5. Một eval không đạt: E8 (cách ly giữa các sàn, bộ kiểm cơ sở dữ liệu báo 47 trên 48 ca). Mười sáu eval còn lại và hai lệnh suite đều đạt.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | test | PASS |
| E4-ui | AC-4 | ui-check | PASS |
| E5 | AC-5 | test | PASS |
| E5-db | AC-5 | test | PASS |
| E5-ui | AC-5 | ui-check | PASS |
| E6 | AC-6 | test | PASS |
| E6-khuon | AC-6 | script | PASS |
| E6-ui | AC-6 | ui-check | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | FAIL |
| E9-db | AC-9 | script | PASS |
| E9 | AC-9 | test | PASS |
| E10 | AC-10 | test | PASS |
| E10-check | AC-10 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-lich-su-muc-thue-phi-E1-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T21:57:05Z
  output: |
    bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E1 chạy xong, không có dòng lỗi.

- eval: E2
  run_id: r5-l2-1-20261206215705
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T21:57:05Z
  output: |
    bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E2 chạy xong, không có dòng lỗi.

- eval: E3
  run_id: minted-lich-su-muc-thue-phi-E3-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T21:57:05Z
  output: |
    bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E3 chạy xong, không có dòng lỗi.

- eval: E4
  run_id: minted-lich-su-muc-thue-phi-E4-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T21:57:05Z
  output: |
    gac-hydration: 0 canh bao

- eval: E5-db
  run_id: minted-lich-su-muc-thue-phi-E5-db-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T21:57:05Z
  output: |
    Cùng lệnh với E4 (chay.sh E4), gac-hydration: 0 canh bao.

- eval: E5
  run_id: minted-lich-su-muc-thue-phi-E5-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T21:57:05Z
  output: |
    bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E5 chạy xong, không có dòng lỗi.

- eval: E6
  run_id: minted-lich-su-muc-thue-phi-E6-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T21:57:05Z
  output: |
    bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E6 chạy xong, không có dòng lỗi.

- eval: E7
  run_id: r5-l7-1-20261206215705
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T21:57:05Z
  output: |
    bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E7 chạy xong, không có dòng lỗi.

- eval: E8
  run_id: minted-lich-su-muc-thue-phi-E8-r5
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T21:57:05Z
  output: |
    [pha-thu gia-tri-rieng-sua-mo] HỎNG luat-doc-ghi-theo-san: listing_units — luật listing_units_update_by_permission không đúng dạng cho phép: true
    [pha-thu gia-tri-rieng-sua-mo] HỎNG gia-tri-rieng-cung-san: quản trị sàn sửa được 1 giá trị riêng
    [pha-thu gia-tri-rieng-sua-mo] ok muc-thue-phi — đọc, thêm, không sửa, không xoá, sàn khác, lúc đặt giá
    [pha-thu gia-tri-rieng-sua-mo] HỎNG luat-doc-ghi-theo-san: in ok 0 lần, cần đúng 1
    [pha-thu gia-tri-rieng-sua-mo] HỎNG gia-tri-rieng-cung-san: in ok 0 lần, cần đúng 1
    [pha-thu cap-vai-chu] HỎNG vai-dang-nhap-khong-ve-chu: quy_hang_login về được vai chủ postgres
    (cùng nhóm: cap-vai-danh-tinh, cap-ke-thua, so-huu-bang, vuot-luat, quyen-thang, quyen-ham-thang)
    cach-ly: 47/48 ca đạt — chưa đạt: ap-hai-lan; có dòng HỎNG ở trên

- eval: E9-db
  run_id: minted-lich-su-muc-thue-phi-E9-db-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T21:57:05Z
  output: |
    bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E9-db chạy xong, không có dòng lỗi.

- eval: E9
  run_id: minted-lich-su-muc-thue-phi-E9-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T21:57:05Z
  output: |
    bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E9 chạy xong, không có dòng lỗi.

- eval: E10
  run_id: minted-lich-su-muc-thue-phi-E10-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T21:57:05Z
  output: |
    bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E10 chạy xong, không có dòng lỗi.

- eval: E10-check
  run_id: minted-lich-su-muc-thue-phi-E10-check-r5
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-06T21:57:05Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E6-khuon
  run_id: minted-lich-su-muc-thue-phi-E6-khuon-r5
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-06T21:57:05Z
  output: |
    13 tệp giao diện ngoài bản đồ

- eval: E4-ui
  run_id: minted-lich-su-muc-thue-phi-E4-ui-r5
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-06T21:57:05Z
  screenshot: evidence/E4-ui-step1.png
  observed: |
    E4-truoc-1440.png: Bang hang "Tat ca hang", 60 dong, grid at 1440; rows 0601 gia chao 3,36 ty / Ve tay 3,24 ty, 0602 3 ty / 2,88 ty. E4-sau-1440.png: byte-identical to truoc (same md5), same values, so hand-set Ve tay kept after fee change.
    E4-dat-lai-1440.png: rows 0601 and 0602 now show 3 ty / 2,91 ty (reset to computed), other rows unchanged. E4-sau-360.png: mobile card list, 60 dong, 0601 3,36 ty with "Ve tay 3,24 ty", 0602 3 ty with "Ve tay 2,88 ty", matching sau-1440; no overflow or broken layout.
    All frames agree with each other and the expected "Moi khung khop".
  network_observed: n-a (driver)

- eval: E5-ui
  run_id: minted-lich-su-muc-thue-phi-E5-ui-r5
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-06T21:57:05Z
  screenshot: evidence/E5-X-1440-sang.png
  observed: |
    E5-X-1440-sang: unit 0602 · S1.02, «Chưa đủ để rao», price 3 tỷ. Line «Về tay 2,88 tỷ · theo mức từ 07/12/2026: Thuế thu nhập cá nhân 2% · Phí môi giới 2%» with the orange badge «mức cũ». E5-X-1440-toi: the same panel in dark theme, same text and badge, readable.
    E5-Y-1440-sang: unit 0601, «Tạm ngừng», 3 tỷ, «Về tay 2,91 tỷ · theo mức từ 07/12/2026: Thuế thu nhập cá nhân 2% · Phí môi giới 1%», no «mức cũ» badge. E5-V-1440-sang: unit 1101, 2,71 tỷ, «Về tay 2,62 tỷ · theo mức từ trước: Thuế thu nhập cá nhân 2% · Lệ phí trước bạ 0,5% · Phí môi giới 1%» with «mức cũ».
    E5-Z-1440-sang: «Về tay bằng Giá chào (Không bao phí)», no badge. E5-W-1440-sang: price «—», no Về tay line. E5-X-360-sang: card layout, same line and badge, no overflow. Mọi khung khớp.
  network_observed: n-a (driver)

- eval: E6-ui
  run_id: minted-lich-su-muc-thue-phi-E6-ui-r5
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-06T21:57:05Z
  screenshot: evidence/E6-ui-step1.png
  observed: |
    E6-A-1440-sang: Thuế phí page, light. Card "Thuế phí, 3 khoản · 2 đang tính vào giá bao phí": thuế thu nhập cá nhân 2% on, "Lệ phí trước bạ" 0,5% off with "Đã đổi · [Tên] ANHM14404 · 07/12/2026", phí môi giới 1% on. Summary "Giá chào 3 tỷ bao phí → về tay 2,91 tỷ". "Các mức đã áp, 3 mức" lists three levels, the newest marked Đang áp, matching the fee card.
    E6-A-1440-toi: same content in dark theme, no loss of contrast. E6-A-360-sang: same content stacked, no overflow. E6-C-1440-sang: company with no change shows 3 đang tính, "về tay 2,895 tỷ", and the empty state "Sàn chưa đổi mức lần nào". Mọi khung khớp.
  network_observed: n-a (driver)

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-lich-su-muc-thue-phi-SUITE-build-r5
  exit_code: 0
  verified_at: 2026-12-06T21:57:05Z

- cmd: DATABASE_URL= make e2e
  run_id: b88bdofwh
  exit_code: 0
  verified_at: 2026-12-06T21:57:05Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh trên cả nhánh lẫn baseline, chứng minh khung kiểm chứ không phải tính năng; nên viết lại để assert hành vi mới hoặc xác nhận là regression-guard có chủ ý):
- E6-khuon (lệnh design-floor-khuon.mjs --kiem)

Lệnh fail không gắn eval: không có. Lệnh fail duy nhất là chay.sh E8, đã gắn E8.

Baseline khong do
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E1: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 72735e8e71a7b2e7bc47440f82afb17ec9fedc53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E2: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 72735e8e71a7b2e7bc47440f82afb17ec9fedc53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E3: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 72735e8e71a7b2e7bc47440f82afb17ec9fedc53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E4: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 72735e8e71a7b2e7bc47440f82afb17ec9fedc53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E5: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 72735e8e71a7b2e7bc47440f82afb17ec9fedc53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E6: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 72735e8e71a7b2e7bc47440f82afb17ec9fedc53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E7: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 72735e8e71a7b2e7bc47440f82afb17ec9fedc53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E8: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 72735e8e71a7b2e7bc47440f82afb17ec9fedc53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E9-db: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 72735e8e71a7b2e7bc47440f82afb17ec9fedc53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E9: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 72735e8e71a7b2e7bc47440f82afb17ec9fedc53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E10: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 72735e8e71a7b2e7bc47440f82afb17ec9fedc53 — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu

## Variance

none — mọi eval nhiều lần chạy đều đồng nhất (mọi eval chạy một lần, xác định).

## Iterations

Round 5: E8 chưa đạt — bộ kiểm cách ly báo 47/48 ca (chưa đạt: ap-hai-lan), có dòng HỎNG về luật đọc ghi theo sàn, giá trị riêng cùng sàn và vai đăng nhập. Trả về cho khâu thực thi.
