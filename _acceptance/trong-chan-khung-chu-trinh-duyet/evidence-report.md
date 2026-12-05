---
schema_version: 2
feature_slug: trong-chan-khung-chu-trinh-duyet
verdict: REJECT
failed_evals: ["E1","E2","E7"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: f996abc26b14ee53dce276bbfac541d4af483e21
human_signoff:
---

# Evidence Report: trong-chan-khung-chu-trinh-duyet

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | FAIL |
| E2 | AC-2 | script | FAIL |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | FAIL |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-10 | test | PASS |
| E11 | AC-1 | ui-check | PASS (mang từ vòng 1) |
| E12 | AC-2 | script | PASS (mang từ vòng 1) |
| E13 | AC-10 | script | PASS (mang từ vòng 1) |

## Evidence

- eval: E1
  run_id: minted-trong-chan-khung-chu-trinh-duyet-E1-r2
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh
  verified_at: 2026-12-05T04:46:44Z
  output: |
    tests/vp13-trong.test.tsx: 12 bai xanh (12/12), gom ca doi chung duong «Thu lai».
    Phan e2e-db khong chay duoc: "http://127.0.0.1:4048 is already used, make sure that nothing is running on the port/url or set reuseExistingServer:true in config.webServer."
    Lenh ket thuc loi nen eval khong dat; nguyen nhan la cong 4048 dang bi chiem, chua co bang chung ve hanh vi trong o khung that.

- eval: E2
  run_id: minted-trong-chan-khung-chu-trinh-duyet-E2-r2
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh
  verified_at: 2026-12-05T04:46:44Z
  output: |
    tests/e2e-db/vp13.spec.ts «chan khung»: khổ 360, 414, 1024 bị bỏ qua sau khi khổ 1440 đỏ trước.
    1440 đỏ: "footer action not at the frame end at 1024 (28 px, 20 px at 1440)" — khoảng cách mép phải của nút «Lưu» lệch 8 px giữa 1024 và 1440, vượt ±1 px của eval.

- eval: E3
  run_id: minted-trong-chan-khung-chu-trinh-duyet-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh
  verified_at: 2026-12-05T04:46:44Z
  output: |
    gac-hydration: 0 canh bao
    __EXIT=0

- eval: E4
  run_id: minted-trong-chan-khung-chu-trinh-duyet-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh
  verified_at: 2026-12-05T04:46:44Z
  output: |
    gac-hydration: 0 canh bao
    __EXIT=0

- eval: E5
  run_id: minted-trong-chan-khung-chu-trinh-duyet-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh
  verified_at: 2026-12-05T04:46:44Z
  output: |
    gac-hydration: 0 canh bao
    __EXIT=0

- eval: E6
  run_id: minted-trong-chan-khung-chu-trinh-duyet-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh
  verified_at: 2026-12-05T04:46:44Z
  output: |
    gac-hydration: 0 canh bao
    __EXIT=0

- eval: E7
  run_id: minted-trong-chan-khung-chu-trinh-duyet-E7-r2
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh
  verified_at: 2026-12-05T04:46:44Z
  output: |
    tests/e2e/may-giu-nut.spec.ts: 49 xanh, 4 do, 19 bo qua.
    Do: "not-found × khach" o 1024 va 1440 — "thieu chu goi y: Tài khoản (goi y: khong co) [mo-man]"; "sent × khach" o 360; "tu kiem: moi man built duoc di, giao lan co phien, hoac co ly do bo" o 360.
    May giu nut chua xanh o lane khong phien, nen eval khong dat.

- eval: E8
  run_id: minted-trong-chan-khung-chu-trinh-duyet-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh
  verified_at: 2026-12-05T04:46:44Z
  output: |
    gac-hydration: 0 canh bao
    __EXIT=0

- eval: E9
  run_id: minted-trong-chan-khung-chu-trinh-duyet-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh
  verified_at: 2026-12-05T04:46:44Z
  output: |
    gac-hydration: 0 canh bao
    __EXIT=0

- eval: E10
  run_id: minted-trong-chan-khung-chu-trinh-duyet-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh
  verified_at: 2026-12-05T04:46:44Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E11
  run_id: minted-trong-chan-khung-chu-trinh-duyet-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: ui-check
  verified_at: 2026-12-05T03:55:25Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval
  screenshot: evidence/E11-step1.png
  observed: |
    step1: nhan-rieng-trong-360 (sang) va -toi, 1440 sang/toi: tieu de «Chua co du lieu o day», cau «Chua dat chu rieng nao. Bam «Them nhan rieng» o dau man de dat. Chu rieng cung sinh ra khi nhap bang hang.»; nut «Them nhan rieng» nam ngoai vung o dau man; khong nut trong vung trong (0). Anh truoc 1440: cau khong chi cho bam dau, co 1 nut «Tai lai» trong vung. step2: thue-phi-360 «Luu» o goc duoi ben phai chan khung; anh truoc: «Luu» sat trai. thue-phi-them-khoan-1024: dong moi o ten trong, nhan «Chua luu», vien khong do, khong cau loi, «Luu» ben phai chan. step3: hop-moi-1024 hop «Moi nguoi» voi «Thoi» va «Gui loi moi» (cac o trong dang hien loi do vi anh chup sau khi gui thu); thanh-vien-1440 khong cot thu hai, nut «Moi nguoi» dau man, bang rong; thanh-vien-360 thanh tren co nut trinh don va nut tim, «Moi nguoi» dau man, khong chu de, thanh duoi 4 muc; khong-tim-thay-1440 trong App Shell co dai bieu tuong, thanh tren, nut «Ve trang dau»; khong-tim-thay-360 co thanh tren (trinh don, tim) va thanh duoi. Khong chu de len nhau, khong nut tran.
  network_observed: n-a (driver)

- eval: E12
  run_id: minted-trong-chan-khung-chu-trinh-duyet-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-05T03:55:25Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E13
  run_id: minted-trong-chan-khung-chu-trinh-duyet-E13-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.floor
  verified_at: 2026-12-05T03:55:25Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-trong-chan-khung-chu-trinh-duyet-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-05T04:46:44Z

- cmd: npm run build
  run_id: minted-trong-chan-khung-chu-trinh-duyet-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-05T04:46:44Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-trong-chan-khung-chu-trinh-duyet-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 2
  verified_at: 2026-12-05T04:46:44Z
  note: lenh suite khong gan eval nao, do. 7 bai do (1756 xanh, 1557 bo qua): "man not-found › khung khong-loi-trinh-duyet" o 360, 414, 1024, 1440 (gom ca lane cham), va "not-found × khach" cua may giu nut o 1024 va 1440.

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay

Eval khong-phan-biet (xanh tren ca code moi lan baseline, chung minh harness chu khong phai feature; viet lai de assert hanh vi moi hoac xac nhan la regression-guard co chu y):
- E12 (design-floor-khuon.mjs --kiem): baseline n-a round nay.
- E13 (design-floor-s4.mjs): baseline n-a round nay.

Baseline khong do: cac eval E1 den E10 round 2 khong do baseline (evals.yaml khong doi tu lan baseline cuoi o round 1).

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E7 failed — may giu nut khong xanh o lane khong phien. Returned to implementation.
Round 2: E1, E2, E7 failed — E1: bai e2e-db khong chay vi cong 4048 dang bi chiem (bai don vi 12/12 xanh); E2: nut «Lưu» o chan khung lech 8 px giua 1024 va 1440; E7: may giu nut do o not-found × khach (1024, 1440) va hai ca o 360. Lenh suite DATABASE_URL= make e2e cung do o man not-found. Returned to implementation.
