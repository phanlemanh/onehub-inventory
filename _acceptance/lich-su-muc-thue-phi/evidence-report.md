---
schema_version: 2
feature_slug: lich-su-muc-thue-phi
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: fb90eb6cd3b3f0ec271fe98833ea481a98c85113
human_signoff:
---

# Evidence Report: lich-su-muc-thue-phi

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | test | PASS |
| E4-ui | AC-4 | ui-check | PASS |
| E5 | AC-5 | test | PASS |
| E5-ui | AC-5 | ui-check | PASS |
| E5-db | AC-5 | test | PASS |
| E6 | AC-6 | test | PASS |
| E6-ui | AC-6 | ui-check | PASS |
| E6-khuon | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E9-db | AC-9 | script | PASS |
| E9 | AC-9 | test | PASS |
| E10 | AC-10 | test | PASS |
| E10-check | AC-10 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-lich-su-muc-thue-phi-E1-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T05:17:13Z
  output: |
    bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E1 chạy xong, 1 lần, 1 lần đạt.

- eval: E2
  run_id: minted-lich-su-muc-thue-phi-E2-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T05:17:13Z
  output: |
    bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E2 chạy xong, 1 lần, 1 lần đạt.

- eval: E3
  run_id: r7-l3-1-20261207051713
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T05:17:13Z
  output: |
    bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E3 chạy xong, 1 lần, 1 lần đạt.

- eval: E4
  run_id: bqo1km7do
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T05:17:13Z
  output: |
    gac-hydration: 0 canh bao

- eval: E5-db
  run_id: bqo1km7do
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T05:17:13Z
  output: |
    Chạy chung lệnh với E4 (bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E4).

- eval: E4-ui
  run_id: minted-lich-su-muc-thue-phi-E4-ui-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T05:17:13Z
  screenshot: evidence/E4-ui-step1.png
  observed: |
    E4-truoc-1440.png: inventory table with 60 rows at 1440 px. Row 0601 (S1.02, Tạm ngừng) has Giá chào 3,36 tỷ and Về tay 3,24 tỷ. Row 0602 (Chưa đủ để rao) has Giá chào 3 tỷ and Về tay 2,88 tỷ. Row 0606 (Đã bán) shows 6,73 tỷ for both Giá chào and Về tay.
    E4-sau-1440.png: visually identical to truoc (same file size). X still shows 2,88 tỷ and Y still shows 3,24 tỷ after the fee went back to 1%.
    E4-dat-lai-1440.png: only rows 0601 and 0602 differ. 0601 now shows Giá chào 3 tỷ and Về tay 2,91 tỷ, and 0602 shows Về tay 2,91 tỷ. The other rows are unchanged.
    E4-sau-360.png: mobile card list at 360 px. 0601 shows 3,36 tỷ with "Về tay 3,24 tỷ". 0602 shows 3 tỷ with "Về tay 2,88 tỷ". 0606 shows 6,73 tỷ. There is no horizontal overflow.
    All four frames match the expected "Mọi khung khớp".
  network_observed: n-a (driver)

- eval: E5
  run_id: minted-lich-su-muc-thue-phi-E5-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T05:17:13Z
  output: |
    bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E5 chạy xong, 1 lần, 1 lần đạt.

- eval: E5-ui
  run_id: minted-lich-su-muc-thue-phi-E5-ui-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T05:17:13Z
  screenshot: evidence/E5-ui-step1.png
  observed: |
    Step1 / E5-X-1440-sang: panel for 0602, price 3 ty. Under it: "Ve tay 2,88 ty · theo muc tu 07/12/2026: Thue thu nhap ca nhan 2% · Phi moi gioi 2%" and an orange "muc cu" badge. Readable on the light background.
    Step2 / E5-X-1440-toi: the same line and the muc cu badge on the dark background, with enough contrast.
    Step3 / E5-Y-1440-sang: 0601, "Ve tay 2,91 ty · theo muc tu 07/12/2026: Thue TNCN 2% · Phi moi gioi 1%", no muc cu badge.
    Step4 / E5-V-1440-sang: 1101, "Ve tay 2,62 ty · theo muc tu truoc: Thue TNCN 2% · Le phi truoc ba 0,5% · Phi moi gioi 1%" with the muc cu badge.
    Step5 / E5-Z-1440-sang: 1202, "Ve tay bang Gia chao (Khong bao phi)", no badge.
    Step6 / E5-W-1440-sang: 0801, no Ve tay line (price shows a dash), only the confirmation line.
    Step7 / E5-X-360-sang: 0602 at 360px, the line wraps to two rows with the muc cu badge below, no clipping. Every frame matches the expected "Moi khung khop".
  network_observed: n-a (driver)

- eval: E6
  run_id: minted-lich-su-muc-thue-phi-E6-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T05:17:13Z
  output: |
    bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E6 chạy xong, 1 lần, 1 lần đạt.

- eval: E6-ui
  run_id: minted-lich-su-muc-thue-phi-E6-ui-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T05:17:13Z
  screenshot: evidence/E6-ui-step1.png
  observed: |
    E6-A-1440-sang (light, 1440): the "Thuế phí" page has 3 fee lines. "Thuế thu nhập cá nhân" is 2% and on. "Lệ phí trước bạ" is 0,5% and off, tagged "Đã đổi · [Tên] ANHM14404 · 07/12/2026". "Phí môi giới" has value 1% and is on. The summary says "Giá chào 3 tỷ bao phí → về tay 2,91 tỷ", which matches 3 tỷ x (1 - 2% - 1%). Below it, "Các mức đã áp" has 3 levels: "Từ 07/12/2026" (2% and 1%, marked "Đang áp"), "07/12/2026 – 07/12/2026" (2% and 2%), and "Từ trước – 07/12/2026" (2%, 0,5% and 1%). The level list agrees with the rows above it.
    E6-A-1440-toi (dark, 1440): the same content and numbers, 2,91 tỷ and 3 levels with the first "Đang áp". Readable, contrast fine, nothing cut off.
    E6-A-360-sang (360 mobile): single column with the same data, "Đang áp" on the first level, no horizontal overflow, bottom nav visible.
    E6-C-1440-sang (company C): 3 fees on, "Giá chào 3 tỷ bao phí → về tay 2,895 tỷ" (3,5% off 3 tỷ), and the empty state "Sàn chưa đổi mức lần nào".
    All four frames are consistent with each other and with the expected "Mọi khung khớp".
  network_observed: n-a (driver)

- eval: E6-khuon
  run_id: minted-lich-su-muc-thue-phi-E6-khuon-r7
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-07T05:17:13Z
  output: |
    13 tệp giao diện ngoài bản đồ

- eval: E7
  run_id: r7-l7-1-20261207051713
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T05:17:13Z
  output: |
    bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E7 chạy xong, 1 lần, 1 lần đạt.

- eval: E8
  run_id: r7-l8-1-20261207051713
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T05:17:13Z
  output: |
    cach-ly: 48 ca đạt, vai quy_hang_app, nối bằng quy_hang_login
    Lưu ý cho người đọc: dầu ra có nhiều dòng «HỎNG» (luat-doc-ghi-theo-san, gia-tri-rieng-cung-san, vai-dang-nhap-khong-ve-chu) dù lệnh thoát bình thường; mã thoát là của lệnh, không suy ra đạt hay không từ đó.

- eval: E9-db
  run_id: r7-l9-1-20261207051713
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T05:17:13Z
  output: |
    bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E9-db chạy xong, 1 lần, 1 lần đạt.

- eval: E9
  run_id: minted-lich-su-muc-thue-phi-E9-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T05:17:13Z
  output: |
    bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E9 chạy xong, 1 lần, 1 lần đạt.

- eval: E10
  run_id: minted-lich-su-muc-thue-phi-E10-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T05:17:13Z
  output: |
    bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E10 chạy xong, 1 lần, 1 lần đạt.

- eval: E10-check
  run_id: minted-lich-su-muc-thue-phi-E10-check-r7
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-07T05:17:13Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-lich-su-muc-thue-phi-SUITE-build-r7
  exit_code: 0
  verified_at: 2026-12-07T05:17:13Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-lich-su-muc-thue-phi-SUITE-DATABASE_URL_make_e2e-r7
  exit_code: 0
  verified_at: 2026-12-07T05:17:13Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh trên cả HEAD lẫn baseline, chứng minh bộ đo chứ không phải tính năng):
- E6-khuon

Baseline khong do
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E1: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c11b8d84f3236270e4f0aad28a4d95d502255372 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E2: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c11b8d84f3236270e4f0aad28a4d95d502255372 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E3: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c11b8d84f3236270e4f0aad28a4d95d502255372 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E4: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c11b8d84f3236270e4f0aad28a4d95d502255372 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E5: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c11b8d84f3236270e4f0aad28a4d95d502255372 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E6: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c11b8d84f3236270e4f0aad28a4d95d502255372 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E7: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c11b8d84f3236270e4f0aad28a4d95d502255372 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E8: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c11b8d84f3236270e4f0aad28a4d95d502255372 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E9-db: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c11b8d84f3236270e4f0aad28a4d95d502255372 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E9: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c11b8d84f3236270e4f0aad28a4d95d502255372 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E10: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c11b8d84f3236270e4f0aad28a4d95d502255372 — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu

## Variance

none — every multi-run eval is uniform

## Iterations

Round 7: mọi lệnh máy đều xanh, nhưng bộ đọc chéo tìm thấy một lỗi trong hợp đồng ở AC-3 (ô «nhap-lai» của lua-ghi-10-o không ghi gì nên không thể đỏ, ma trận 10 lối thực đo 9 lối). Trả về sửa bộ đo; chi tiết ở review-findings.md.
