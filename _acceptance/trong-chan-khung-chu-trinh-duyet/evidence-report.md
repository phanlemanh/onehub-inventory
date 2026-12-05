---
schema_version: 2
feature_slug: trong-chan-khung-chu-trinh-duyet
verdict: REJECT
failed_evals: [E7]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: ad33e459bdd7f5d79ddde1a042ca3b5d2c998c8d
human_signoff:
---

# Evidence Report: trong-chan-khung-chu-trinh-duyet

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | FAIL |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-10 | test | PASS |
| E11 | AC-1 | ui-check | PASS |
| E12 | AC-2 | script | PASS |
| E13 | AC-10 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-trong-chan-khung-chu-trinh-duyet-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh
  verified_at: 2026-12-05T03:55:25Z
  output: |
    gac-hydration: 0 canh bao

- eval: E2
  run_id: minted-trong-chan-khung-chu-trinh-duyet-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh
  verified_at: 2026-12-05T03:55:25Z
  output: |
    gac-hydration: 0 canh bao

- eval: E3
  run_id: minted-trong-chan-khung-chu-trinh-duyet-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh
  verified_at: 2026-12-05T03:55:25Z
  output: |
    gac-hydration: 0 canh bao

- eval: E4
  run_id: minted-trong-chan-khung-chu-trinh-duyet-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh
  verified_at: 2026-12-05T03:55:25Z
  output: |
    gac-hydration: 0 canh bao

- eval: E5
  run_id: minted-trong-chan-khung-chu-trinh-duyet-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh
  verified_at: 2026-12-05T03:55:25Z
  output: |
    gac-hydration: 0 canh bao

- eval: E6
  run_id: minted-trong-chan-khung-chu-trinh-duyet-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh
  verified_at: 2026-12-05T03:55:25Z
  output: |
    gac-hydration: 0 canh bao

- eval: E7
  run_id: minted-trong-chan-khung-chu-trinh-duyet-E7-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh
  verified_at: 2026-12-05T03:55:25Z
  output: |
    tests/e2e/may-giu-nut.spec.ts: 5 bai do, 19 bo qua, 48 xanh (3.9 phut).
    Cac bai do: sent x khach (360); tu kiem moi man built (360); inventory x ListAgent (1024);
    inventory x BuyerAgent (1024); inventory x ListAgent (1440).
    Nguyen nhan chung: nut-cho-do.ts dong 345 page.keyboard.press("Escape") het 30 giay,
    trang/trinh duyet da dong (Target page, context or browser has been closed),
    goi tu diMan o may-giu-nut.spec.ts dong 92.

- eval: E8
  run_id: minted-trong-chan-khung-chu-trinh-duyet-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh
  verified_at: 2026-12-05T03:55:25Z
  output: |
    gac-hydration: 0 canh bao

- eval: E9
  run_id: minted-trong-chan-khung-chu-trinh-duyet-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh
  verified_at: 2026-12-05T03:55:25Z
  output: |
    gac-hydration: 0 canh bao

- eval: E10
  run_id: baswmah1e
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh
  verified_at: 2026-12-05T03:55:25Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E11
  run_id: minted-trong-chan-khung-chu-trinh-duyet-E11-r1
  exit_code: 0
  verifier: config:executors.ui-check
  verified_at: 2026-12-05T03:55:25Z
  baseline: n-a
  screenshot: evidence/E11-step1.png
  observed: |
    step1: nhan-rieng-trong-360 (sang) va -toi, 1440 sang/toi: tieu de «Chua co du lieu o day», cau «Chua dat chu rieng nao. Bam «Them nhan rieng» o dau man de dat. Chu rieng cung sinh ra khi nhap bang hang.»; nut «Them nhan rieng» nam ngoai vung o dau man; khong nut trong vung trong (0). Anh truoc 1440: cau khong chi cho bam dau, co 1 nut «Tai lai» trong vung. step2: thue-phi-360 «Luu» o goc duoi ben phai chan khung; anh truoc: «Luu» sat trai. thue-phi-them-khoan-1024: dong moi o ten trong, nhan «Chua luu», vien khong do, khong cau loi, «Luu» ben phai chan. step3: hop-moi-1024 hop «Moi nguoi» voi «Thoi» va «Gui loi moi» (cac o trong dang hien loi do vi anh chup sau khi gui thu); thanh-vien-1440 khong cot thu hai, nut «Moi nguoi» dau man, bang rong; thanh-vien-360 thanh tren co nut trinh don va nut tim, «Moi nguoi» dau man, khong chu de, thanh duoi 4 muc; khong-tim-thay-1440 trong App Shell co dai bieu tuong, thanh tren, nut «Ve trang dau»; khong-tim-thay-360 co thanh tren (trinh don, tim) va thanh duoi. Khong chu de len nhau, khong nut tran.
  network_observed: n-a (driver)

- eval: E12
  run_id: minted-trong-chan-khung-chu-trinh-duyet-E12-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-05T03:55:25Z
  output: |
    16 tệp giao diện ngoài bản đồ

- eval: E13
  run_id: minted-trong-chan-khung-chu-trinh-duyet-E13-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-05T03:55:25Z
  output: |
    (khong co dong nao)

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: bap78aweu
  exit_code: 0
  verified_at: 2026-12-05T03:55:25Z

- cmd: npm run build
  run_id: minted-trong-chan-khung-chu-trinh-duyet-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-05T03:55:25Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-trong-chan-khung-chu-trinh-duyet-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 2
  verified_at: 2026-12-05T03:55:25Z
  note: lenh suite khong gan eval nao, do. 14 bai do, 1709 xanh, 1597 bo qua (19.2 phut). Bai do thuoc khuon-tao-moi.spec.ts (Thêm căn ở đầu màn, 360 va 414), app-shell.spec.ts (App Shell tren may tinh, 1024 va 1440), bo-nut.spec.ts (dia-chi-cu-khong-con, 1440), sheet.spec.ts (leaving full screen restores the shell by Back, 1440 — "shell still hidden after leaving full screen"). Chua phan loai la hoi quy do feature hay do san co; nguoi xem o Cong 2.

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không-phân-biệt (xanh trên cả HEAD lẫn baseline, chứng minh harness chứ không phải feature):
- E12 (design-floor-khuon): green trên baseline — kiểm bản đồ khuôn, chấp nhận là regression-guard có chủ ý nếu người xác nhận.
- E13 (design-floor-s4): green trên baseline — sàn thiết kế, chấp nhận là regression-guard có chủ ý nếu người xác nhận.

Baseline khong do
- bash _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh E1: bo qua baseline: tep _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh E2: bo qua baseline: tep _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh E3: bo qua baseline: tep _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh E4: bo qua baseline: tep _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh E5: bo qua baseline: tep _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh E6: bo qua baseline: tep _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh E7: bo qua baseline: tep _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh E8: bo qua baseline: tep _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh E9: bo qua baseline: tep _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh E10: bo qua baseline: tep _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval nhiều lần chạy đều đồng nhất (không eval nào chạy nhiều hơn một lần).

## Iterations

Round 1: E7 failed — năm bài của máy giữ nút (tests/e2e/may-giu-nut.spec.ts) hết giờ ở bước nhấn Escape khi trang đã đóng; lệnh suite `DATABASE_URL= make e2e` cũng đỏ ở 14 bài không gắn eval nào. Returned to implementation.
