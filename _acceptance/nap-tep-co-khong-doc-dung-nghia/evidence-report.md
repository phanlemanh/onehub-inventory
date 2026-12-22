---
schema_version: 2
feature_slug: nap-tep-co-khong-doc-dung-nghia
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 03734741892e3b4bed43b7a6cf15ef8b36da4ada
human_signoff:
---

# Evidence Report: nap-tep-co-khong-doc-dung-nghia

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Mọi eval của hợp đồng đều đạt, nhưng vòng này bị từ chối, vì còn hai loại việc chưa đạt:

- Lệnh suite `DATABASE_URL= make e2e` đỏ và không gắn eval nào. Một ca đỏ: `[414] tests/e2e/settle.spec.ts:32` «cho ngan › ngan mo @cho» (chờ 0 hiệu ứng đang chạy, nhận 3). Ngoài ca đó, 2528 ca đạt và 2847 ca bỏ qua. Vòng này chưa xác định nguyên nhân.
- Soát mã nêu bốn lỗi trong hợp đồng (AC-3, AC-5, AC-7), chi tiết ở `review-findings.md`. Các eval hiện có không bắt được bốn lỗi này.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E1b | AC-2 | test | PASS |
| E1c | AC-4 | test | PASS |
| E1d | AC-5 | test | PASS |
| E1e | AC-3 | test | PASS |
| E2 | AC-7 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-8 | test | PASS |
| E5 | AC-6 | test | PASS |
| E6 | AC-9 | ui-check | PASS |
| E6b | AC-9 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-nap-tep-co-khong-doc-dung-nghia-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-doc-dung-nghia/rang/chay.sh
  verified_at: 2026-12-22T12:13:13Z
  output: |
    Duration  506ms (tests 44%, import 32%, transform 23%, worker 1%)
    __EXIT=0

- eval: E1b
  run_id: minted-nap-tep-co-khong-doc-dung-nghia-E1b-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-doc-dung-nghia/rang/chay.sh
  verified_at: 2026-12-22T12:13:13Z
  output: |
    (cùng lần chạy `chay.sh E1`)
    Duration  506ms (tests 44%, import 32%, transform 23%, worker 1%)
    __EXIT=0

- eval: E1c
  run_id: minted-nap-tep-co-khong-doc-dung-nghia-E1c-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-doc-dung-nghia/rang/chay.sh
  verified_at: 2026-12-22T12:13:13Z
  output: |
    (cùng lần chạy `chay.sh E1`)
    Duration  506ms (tests 44%, import 32%, transform 23%, worker 1%)
    __EXIT=0

- eval: E1d
  run_id: minted-nap-tep-co-khong-doc-dung-nghia-E1d-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-doc-dung-nghia/rang/chay.sh
  verified_at: 2026-12-22T12:13:13Z
  output: |
    (cùng lần chạy `chay.sh E1`)
    Duration  506ms (tests 44%, import 32%, transform 23%, worker 1%)
    __EXIT=0

- eval: E1e
  run_id: minted-nap-tep-co-khong-doc-dung-nghia-E1e-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-doc-dung-nghia/rang/chay.sh
  verified_at: 2026-12-22T12:13:13Z
  output: |
    (cùng lần chạy `chay.sh E1`)
    Duration  506ms (tests 44%, import 32%, transform 23%, worker 1%)
    __EXIT=0

- eval: E2
  run_id: minted-nap-tep-co-khong-doc-dung-nghia-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-doc-dung-nghia/rang/chay.sh
  verified_at: 2026-12-22T12:13:13Z
  output: |
    Duration  762ms (tests 56%, transform 24%, import 19%)
    __EXIT=0

- eval: E3
  run_id: minted-nap-tep-co-khong-doc-dung-nghia-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-doc-dung-nghia/rang/chay.sh
  verified_at: 2026-12-22T12:13:13Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E4
  run_id: minted-nap-tep-co-khong-doc-dung-nghia-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-doc-dung-nghia/rang/chay.sh
  verified_at: 2026-12-22T12:13:13Z
  output: |
    (cùng lần chạy `chay.sh E3`)
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E5
  run_id: minted-nap-tep-co-khong-doc-dung-nghia-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-doc-dung-nghia/rang/chay.sh
  verified_at: 2026-12-22T12:13:13Z
  output: |
    Duration  11.72s (tests 65%, import 17%, transform 14%, environment 3%)
    __EXIT=0

- eval: E6
  run_id: minted-nap-tep-co-khong-doc-dung-nghia-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-22T12:13:13Z
  screenshot: /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/distracted-mclean-c7bc54/.acceptance-runs/nap-tep-co-khong-doc-dung-nghia/s4-ui/20261222121313/E6-step1.png
  observed: |
    Da mo bang Read ca 4 frame moi va 4 frame da commit trong _acceptance/.../evidence/. 4 frame moi:
    - E6-step1 (1440 sang): buoc 3 «Giá trị và mã», nam-o.csv 6 dong. Tieu de «Chữ của ô đi vào đâu», cau giai thich dung nguyen van. Ba khung: «đã cọc» co dung hai dong («Chính chủ để trống — ô không ghi có hay không», «đã cọc» vao ghi chu); «chưa cọc» hai dong («chưa» vao Chính chủ, «chưa cọc» vao ghi chu); «có, chủ đi vắng» («có» vao Chính chủ, «chủ đi vắng» vao ghi chu). Khong co khung cho «chưa có» va «N/A», khong khung rong, khong tran ngang.
    - E6-step2 (1440 toi): cung noi dung tung dong, nen toi, chu doc duoc, khong tran.
    - E6-step3 (1024 sang): cung tieu de, cau giai thich (xuong hai dong) va ba khung voi dung cac dong tren; khong tran ngang. Ten san o thanh tren bi cat bang dau ba cham.
    - E6-step4 (1024 toi): nhu step3, nen toi.
    4 frame da commit (chup 18:58) co cung noi dung tung khung, tung dong voi frame moi; chi khac ma so san thu.
    Ngoai expected: tren cac khung co them dong «1 ô ghi đã cọc — giữ nguyên chữ trong ghi chú, không thành đề xuất.», khong mau thuan; nut goc duoi phai la nut cua Next dev.
  network_observed: unscoped-partial
  output: |
    Origin la 127.0.0.1:4440 (server rieng cua Playwright), ngoai dev_server.url, nen ghi unscoped-partial. Chi tiet: E6-network.txt.
    Frame luu trong .acceptance-runs/nap-tep-co-khong-doc-dung-nghia/s4-ui/20261222121313/: E6-step1.png (1440 sang), E6-step2.png (1440 toi), E6-step3.png (1024 sang), E6-step4.png (1024 toi); ban goc trong frames/.
    Luc kiem, khung chua vao evidence/ cua ho so, con o cho tam.

- eval: E6b
  run_id: minted-nap-tep-co-khong-doc-dung-nghia-E6b-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-doc-dung-nghia/rang/chay.sh
  verified_at: 2026-12-22T12:13:13Z
  output: |
    Duration  2.80s (import 35%, transform 33%, environment 17%, tests 15%)
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-co-khong-doc-dung-nghia-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-22T12:13:13Z

- cmd: npm run build
  run_id: minted-nap-tep-co-khong-doc-dung-nghia-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-22T12:13:13Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-nap-tep-co-khong-doc-dung-nghia-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 2
  verified_at: 2026-12-22T12:13:13Z

## Known limits

## Ngoài hợp đồng

Bảy mục chờ người quyết ở Gate 2, chi tiết và đề xuất ở `review-findings.md`:

- readYesNo giữ luật cũ, lệch với readYesNoPart (low)
- E5 đếm 15 tệp bài đã ký nhưng không chạy lại hai tệp tests/db (medium)
- Chiều đỏ của E3 không chứng minh lô cuối (medium)
- Ma trận E1 chỉ tự kiểm ba trục, trục tên trường và chữ «bán» chỉ có vài ô lẻ (medium)
- Ba ca «never read whole» xanh cả khi hàm trả null hoặc sai giá trị (low)
- «status changed without a person» chỉ loại trừ «Closed» (low)

## Analyst

none — không eval nào được ghi là xanh trên cả HEAD lẫn baseline. Mọi eval đều mang baseline n-a, nên vòng này cũng chưa chứng minh được eval nào phân biệt code mới với code cũ.

### Baseline không đo

- bash _acceptance/nap-tep-co-khong-doc-dung-nghia/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-co-khong-doc-dung-nghia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d751a4f5bdfba9aaef12afc9074bbd361489b7e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-co-khong-doc-dung-nghia/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-co-khong-doc-dung-nghia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d751a4f5bdfba9aaef12afc9074bbd361489b7e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-co-khong-doc-dung-nghia/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-co-khong-doc-dung-nghia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d751a4f5bdfba9aaef12afc9074bbd361489b7e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-co-khong-doc-dung-nghia/rang/chay.sh E5: bo qua baseline: tep _acceptance/nap-tep-co-khong-doc-dung-nghia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d751a4f5bdfba9aaef12afc9074bbd361489b7e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-co-khong-doc-dung-nghia/rang/chay.sh E6b: bo qua baseline: tep _acceptance/nap-tep-co-khong-doc-dung-nghia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d751a4f5bdfba9aaef12afc9074bbd361489b7e — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mỗi lệnh chạy một lần, không có kết quả lẫn.

## Iterations

Round 1: không eval nào đỏ; `DATABASE_URL= make e2e` đỏ một ca (settle.spec.ts, 414) và soát mã nêu bốn lỗi trong hợp đồng (AC-3, AC-5, AC-7). Trả về bước thi công.
