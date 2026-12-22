---
schema_version: 2
feature_slug: nap-tep-co-khong-giu-chu
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 7a91558b53f1ceb1748aa849c64ba3091a7cd62a
human_signoff: Phan Le Manh 2026-12-22
---

# Evidence Report: nap-tep-co-khong-giu-chu

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

còn 1 mục trong hợp đồng chưa định đoạt — người quyết ở Cổng Bằng chứng

Vòng 2: cả 12 eval và 3 lệnh suite hồi quy đều đạt. Review còn 1 phát hiện trong hợp đồng chưa đóng (AC-1, mức vừa): tên trường có «/», «,» hoặc «và» làm ô chỉ lặp lại tên trường bị cắt đôi, chữ trùng tên rơi vào ghi chú. Ma trận E1 không có dạng tên này, nên E1 đạt không nói gì về nó. Người ký cần đọc mục «Trong hợp đồng» của review-findings.md trước khi quyết.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E1b | AC-2 | test | PASS |
| E1c | AC-3 | test | PASS |
| E1d | AC-4 | test | PASS |
| E2 | AC-5 | test | PASS |
| E3 | AC-2 | test | PASS |
| E3b | AC-3 | test | PASS |
| E4b | AC-6 | test | PASS |
| E4 | AC-6 | test | PASS |
| E5 | AC-7 | script | PASS |
| E6 | AC-8 | ui-check | PASS |
| E7 | AC-1 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-nap-tep-co-khong-giu-chu-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh
  verified_at: 2026-12-22T06:21:34Z
  output: |
    Duration  2.57s (import 41%, environment 28%, transform 20%, tests 11%)
    __EXIT=0

- eval: E1b
  run_id: minted-nap-tep-co-khong-giu-chu-E1b-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh
  verified_at: 2026-12-22T06:21:34Z
  output: |
    (cùng lần chạy của E1)
    Duration  2.57s (import 41%, environment 28%, transform 20%, tests 11%)
    __EXIT=0

- eval: E1c
  run_id: minted-nap-tep-co-khong-giu-chu-E1c-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh
  verified_at: 2026-12-22T06:21:34Z
  output: |
    (cùng lần chạy của E1)
    Duration  2.57s (import 41%, environment 28%, transform 20%, tests 11%)
    __EXIT=0

- eval: E1d
  run_id: minted-nap-tep-co-khong-giu-chu-E1d-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh
  verified_at: 2026-12-22T06:21:34Z
  output: |
    (cùng lần chạy của E1)
    Duration  2.57s (import 41%, environment 28%, transform 20%, tests 11%)
    __EXIT=0

- eval: E2
  run_id: minted-nap-tep-co-khong-giu-chu-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh
  verified_at: 2026-12-22T06:21:34Z
  output: |
    Duration  555ms (transform 51%, import 41%, tests 8%)
    __EXIT=0

- eval: E3
  run_id: minted-nap-tep-co-khong-giu-chu-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh
  verified_at: 2026-12-22T06:21:34Z
  output: |
    Duration  37.39s (tests 98%, import 2%, transform 1%)
    __EXIT=0

- eval: E3b
  run_id: minted-nap-tep-co-khong-giu-chu-E3b-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh
  verified_at: 2026-12-22T06:21:34Z
  output: |
    (cùng lần chạy của E3)
    Duration  37.39s (tests 98%, import 2%, transform 1%)
    __EXIT=0

- eval: E4b
  run_id: minted-nap-tep-co-khong-giu-chu-E4b-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh
  verified_at: 2026-12-22T06:21:34Z
  output: |
    (cùng lần chạy của E3)
    Duration  37.39s (tests 98%, import 2%, transform 1%)
    __EXIT=0

- eval: E4
  run_id: minted-nap-tep-co-khong-giu-chu-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh
  verified_at: 2026-12-22T06:21:34Z
  output: |
    Duration  489ms (transform 60%, import 35%, tests 4%, worker 1%)
    __EXIT=0

- eval: E5
  run_id: minted-nap-tep-co-khong-giu-chu-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh
  verified_at: 2026-12-22T06:21:34Z
  output: |
    không kiểu nào mất chữ
    __EXIT=0

- eval: E6
  run_id: minted-nap-tep-co-khong-giu-chu-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-22T06:21:34Z
  screenshot: evidence/E6-step1.png
  observed: |
    Da mo bang Read du 24 frame co-khong-* (10 sang/toi 1024, 10 sang/toi 1440, 4 dien thoai) va 6 frame E6-step*.

    tach (1024, 1440; sang, toi): man «Nap tep», buoc 3 «Gia tri va ma», co-ghi-chu.csv 2 dong. Khoi «O may tach thanh nhieu phan» co nhom «Có, chủ k nghe máy» o cot Co so rieng, 1 o. Nhom ghi «Có» vao Có sổ riêng va «chủ k nghe máy» vao ghi chu. Nut «Tiep (1)».

    xem-truoc (1024, 1440; sang, toi): buoc 4 «Xem truoc», bang Ma can / Co so rieng / Ghi chu. Dong TO-001: cot Co so rieng in nguyen chu goc «Có, chủ k nghe máy», cot Ghi chu TRONG. Dong TO-002: «có» va «khách đã xem». Nut «Ap 2 dong».

    hoi (1024, 1440; sang, toi): khong-ghi-chu.csv, fieldset «Có, chủ k nghe máy» o cot Co so rieng, 1 o, dong «Khong dung kieu cua cot nay», o nhap trong, khong co nhom tach. «Tiep (2)».

    go-tra-loi (1024, 1440; sang, toi): cung cau hoi, o nhap co chu «Có» (dang focus), «Tiep (2)».

    da-tra-loi (1024, 1440; sang, toi): cau hoi ve o da bien mat, chi con dong «Giu nguyen ma, thanh can cho khop: TO-001, TO-002 · 2 o», nut «Tiep (1)».

    dien-thoai (360, 414; sang, toi): tieu de «Nap tep» va cau «Màn này dùng trên máy tính.», khong ve buoc nao, thanh dieu huong duoi; khong thay tran ngang.

    E6-step1..6: ban sao cua tach, xem-truoc, hoi, go-tra-loi, da-tra-loi (1440 sang) va dien-thoai 360 sang; noi dung dung nhu mo ta tren. Frame 1024-1440 co nut tron chi bao cua Next dev o goc, khong che noi dung can doc. Khong frame nao mau thuan Expected.
  network_observed: n-a (driver)
  output: |
    Nguon goc frame: commit 7a91558b5 (HEAD), thong diep commit ghi chup tai 499055e61; `git diff 499055e61 HEAD` ngoai _acceptance/ = 0 tep; git status sach. Ten san thu trong cac frame 1024/1440 mang cung PID 23610, phu hop voi mot lan chay.
    Gioi han: TOI KHONG chay lai `chay.sh anh` (spec ghi thang vao _acceptance/.../evidence/, de bai cam ghi vao do) va khong tu do DOM song. Ket luan dua tren frame da commit va viec doc spec anh.pw.ts (co assert chu truoc khi chup). «Mot lan chay» va «chup tai 499055e61» suy ra tu git va ten san trong anh, khong tu quan sat lan chay. Khong khoi dong dev server nen khong co gi phai tat. Khong co doc network.
    Frame da luu trong /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/distracted-mclean-c7bc54/.acceptance-runs/nap-tep-co-khong-giu-chu/s4-ui/20261222062134: E6-step1.png ... E6-step6.png va ban sao 24 tep co-khong-{tach,xem-truoc,hoi,go-tra-loi,da-tra-loi}-{1024,1440}-{sang,toi}.png, co-khong-dien-thoai-{360,414}-{sang,toi}.png.

- eval: E7
  run_id: minted-nap-tep-co-khong-giu-chu-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh
  verified_at: 2026-12-22T06:21:34Z
  output: |
    Duration  11.89s (tests 70%, transform 19%, import 11%)
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-co-khong-giu-chu-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-22T06:21:34Z

- cmd: npm run build
  run_id: minted-nap-tep-co-khong-giu-chu-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-22T06:21:34Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-nap-tep-co-khong-giu-chu-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-22T06:21:34Z

Ba lệnh suite chạy trên Mini M6-01 (phu-2).

## Known limits

- AC-8, chủ kho chốt 22/12 «Giữ như NT-C3» (contract, mục Notes): phần tách của ô có/không hiện ở bước 3 «Giá trị và mã»; bảng ở bước 4 «Xem trước» còn in chữ gốc của ô ở cột trường và để trống cột ghi chú.

## Ngoài hợp đồng

- Có 22 mục ngoài hợp đồng chờ người quyết ở Gate 2, ghi trong review-findings.md: 7 mục của vòng này và 15 mục mang sang từ vòng 1 (không chấm lại ở vòng này).

## Analyst

none — không eval nào được ghi là xanh ở cả hai phía. Baseline không đo được eval nào (mọi eval mang `n-a`), nên khả năng phân biệt của các eval chưa được chứng bằng so sánh A/B.

### Baseline khong do

- bash _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40202dc63ef2c74af7bd7c5343820362ecff7bde — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40202dc63ef2c74af7bd7c5343820362ecff7bde — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40202dc63ef2c74af7bd7c5343820362ecff7bde — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh E4: bo qua baseline: tep _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40202dc63ef2c74af7bd7c5343820362ecff7bde — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh E5: bo qua baseline: tep _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40202dc63ef2c74af7bd7c5343820362ecff7bde — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh E7: bo qua baseline: tep _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40202dc63ef2c74af7bd7c5343820362ecff7bde — eval moi, chay tren code cu khong phan biet gi

## Variance

none — không eval nào chạy nhiều lần; mọi eval chạy một lần.

## Iterations

Round 1: không eval nào đỏ; lệnh suite `DATABASE_URL= make e2e` đỏ 1 ca (app-shell, khổ 360, giao diện tối). Review ghi thêm phát hiện trong hợp đồng (AC-1, AC-4) ở review-findings.md. Trả lại bước thực hiện.

Round 2: 12 eval và 3 lệnh suite đều đạt. Review còn 1 phát hiện trong hợp đồng (AC-1, tên trường có dấu phân cách). Chờ người quyết.

Ghi chú về giờ: kết quả máy không mang giờ riêng cho từng lệnh; `verified_at` lấy theo mốc trong tên thư mục frame của E6 (20261222062134).
