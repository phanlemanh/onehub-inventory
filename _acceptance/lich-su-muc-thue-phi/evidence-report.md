---
schema_version: 2
feature_slug: lich-su-muc-thue-phi
verdict: REJECT
failed_evals: ["E4","E5-db","E4-ui"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 747e01b7b4cd9e7527f6f2e80cf0d91909cb91f1
human_signoff:
---

# Evidence Report: lich-su-muc-thue-phi

Round 3. Verdict REJECT: 3 eval không đạt (E4, E5-db, E4-ui). Cả hai lệnh lỗi đều gắn eval (không có lệnh lỗi mồ côi): `bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E4` (E4, E5-db) và `ui-check:E4-ui` (E4-ui).

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | test | FAIL |
| E4-ui | AC-4 | ui-check | FAIL |
| E5 | AC-5 | test | PASS |
| E5-db | AC-5 | test | FAIL |
| E5-ui | AC-5 | ui-check | PASS |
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
  run_id: minted-lich-su-muc-thue-phi-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T16:01:15Z
  output: |
    chay.sh E1 hoàn tất, không lỗi.

- eval: E2
  run_id: minted-lich-su-muc-thue-phi-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T16:01:15Z
  output: |
    chay.sh E2 hoàn tất, không lỗi.

- eval: E3
  run_id: minted-lich-su-muc-thue-phi-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T16:01:15Z
  output: |
    chay.sh E3 hoàn tất, không lỗi.

- eval: E4
  run_id: minted-lich-su-muc-thue-phi-E4-r3
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T16:01:15Z
  output: |
    [1440] ve-tay-giu-sau-doi-muc đạt (31.6s); [1440] dong-ve-tay-tren-db lỗi sau 11.6s.
    Error: Connection terminated unexpectedly (node-postgres, pg/lib/client.js:204).
    1 failed, 13 skipped, 4 did not run, 6 passed (5.6m); 1 lỗi nằm ngoài mọi ca kiểm.
    gac-hydration: 0 canh bao

- eval: E5-db
  run_id: minted-lich-su-muc-thue-phi-E5-db-r3
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T16:01:15Z
  output: |
    Cùng lệnh với E4: ca dong-ve-tay-tren-db ở khổ 1440 lỗi vì kết nối Postgres bị ngắt giữa chừng ("Connection terminated unexpectedly").
    Các ca còn lại của khổ 1440 không chạy; ca này chưa đo được trên Postgres dãy V.

- eval: E4-ui
  run_id: minted-lich-su-muc-thue-phi-E4-ui-r3
  exit_code: 1
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-06T16:01:15Z
  screenshot: evidence/E4-truoc-1440.png
  observed: |
    Đã mở cả bốn khung. Ba khung 1440 (truoc, sau, dat-lai) là bản cũ của lần chạy trước (mtime 22:18), không do lần chạy này sinh ra: truoc và sau trùng byte (190638 byte) nên Về tay không đổi sau đổi mức, không cho thấy trạng thái «sau».
    Khung E4-sau-360 mới (23:05) hiện 0601 Về tay 3,24 tỷ và 0602 Về tay 2,88 tỷ, khớp giá trị «trước» chứ chưa kiểm được với khung 1440 «sau» vì ca 1440 không chạy. Kết luận: các khung không khớp nhau.
  network_observed: n-a (driver)

- eval: E5
  run_id: minted-lich-su-muc-thue-phi-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T16:01:15Z
  output: |
    chay.sh E5 hoàn tất, không lỗi.

- eval: E5-ui
  run_id: minted-lich-su-muc-thue-phi-E5-ui-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-06T16:01:15Z
  screenshot: evidence/E5-ui-step1.png
  observed: |
    Cả 7 khung hiện ngăn chi tiết tin với dòng Về tay và dấu mức, không khung nào mâu thuẫn «Mọi khung khớp». X 0602 sáng/tối: «Về tay 2,88 tỷ · theo mức từ 06/12/2026: Thuế thu nhập cá nhân 2% · Phí môi giới 2%» kèm thẻ «mức cũ»; Y 0601: 2,91 tỷ, không thẻ; V 1101: «theo mức từ trước» kèm thẻ; Z 1202: «Về tay bằng Giá chào (Không bao phí)»; W 0801 không có dòng Về tay.
    Khổ 360 của X xuống dòng gọn, không tràn.
  network_observed: n-a (driver)

- eval: E6
  run_id: minted-lich-su-muc-thue-phi-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T16:01:15Z
  output: |
    chay.sh E6 hoàn tất, không lỗi.

- eval: E6-ui
  run_id: minted-lich-su-muc-thue-phi-E6-ui-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-06T16:01:15Z
  screenshot: evidence/E6-ui-step1.png
  observed: |
    Khung sáng 1440: phần Thuế phí «3 khoản · 2 đang tính», dòng «Giá chào 3 tỷ bao phí → về tay 2,91 tỷ», thẻ «Các mức đã áp» 3 mức, mức đầu «Từ 06/12/2026» có nhãn «Đang áp», mức cuối «Từ trước». Khung tối 1440 cùng nội dung; khung 360 xếp một cột, không tràn, thanh dưới còn hiện.
    Sàn C hiện «Sàn chưa đổi mức lần nào» và về tay 2,895 tỷ. Mọi khung khớp.
  network_observed: n-a (driver)

- eval: E6-khuon
  run_id: minted-lich-su-muc-thue-phi-E6-khuon-r3
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-06T16:01:15Z
  output: |
    13 tệp giao diện ngoài bản đồ

- eval: E7
  run_id: minted-lich-su-muc-thue-phi-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T16:01:15Z
  output: |
    chay.sh E7 hoàn tất, không lỗi.

- eval: E8
  run_id: minted-lich-su-muc-thue-phi-E8-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T16:01:15Z
  output: |
    cach-ly: 45 ca đạt, vai quy_hang_app, nối bằng quy_hang_login

- eval: E9-db
  run_id: minted-lich-su-muc-thue-phi-E9-db-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T16:01:15Z
  output: |
    chay.sh E9-db hoàn tất, không lỗi.

- eval: E9
  run_id: minted-lich-su-muc-thue-phi-E9-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T16:01:15Z
  output: |
    chay.sh E9 hoàn tất, không lỗi.

- eval: E10
  run_id: minted-lich-su-muc-thue-phi-E10-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T16:01:15Z
  output: |
    chay.sh E10 hoàn tất, không lỗi.

- eval: E10-check
  run_id: minted-lich-su-muc-thue-phi-E10-check-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-06T16:01:15Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-lich-su-muc-thue-phi-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-06T16:01:15Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-lich-su-muc-thue-phi-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-12-06T16:01:15Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên HEAD lẫn baseline, chứng minh bộ đo chứ không phải tính năng): E6-khuon (lệnh `design-floor-khuon.mjs --kiem`). Cần viết lại để assert hành vi mới hoặc xác nhận là regression-guard có chủ ý.

Baseline không đo:
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E1: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f9998fe882b3af011e4e2dedc13aa69d180088bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E2: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f9998fe882b3af011e4e2dedc13aa69d180088bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E3: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f9998fe882b3af011e4e2dedc13aa69d180088bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E4: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f9998fe882b3af011e4e2dedc13aa69d180088bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E5: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f9998fe882b3af011e4e2dedc13aa69d180088bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E6: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f9998fe882b3af011e4e2dedc13aa69d180088bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E7: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f9998fe882b3af011e4e2dedc13aa69d180088bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E8: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f9998fe882b3af011e4e2dedc13aa69d180088bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E9-db: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f9998fe882b3af011e4e2dedc13aa69d180088bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E9: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f9998fe882b3af011e4e2dedc13aa69d180088bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E10: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f9998fe882b3af011e4e2dedc13aa69d180088bd — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu

## Variance

none — mọi eval chạy một lần (deterministic), không eval nào có pass_rate hỗn hợp.

## Iterations

Round 1-2: lịch sử nằm trong các lần verify trước (không có trong dữ liệu round này).
Round 3: E4, E5-db, E4-ui không đạt. Ca dong-ve-tay-tren-db ở khổ 1440 lỗi vì kết nối Postgres bị ngắt giữa chừng ("Connection terminated unexpectedly"), nên các ca còn lại của khổ 1440 không chạy và ba khung E4 1440 trong thư mục bằng chứng là bản cũ. Trả về bước triển khai.
