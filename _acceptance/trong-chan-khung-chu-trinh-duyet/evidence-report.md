---
schema_version: 2
feature_slug: trong-chan-khung-chu-trinh-duyet
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 5f48663d0b3239d1b7d8dcb3c80383f39fbaf532
human_signoff: Manh Phan 2026-12-05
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
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-10 | test | PASS |
| E11 | AC-1 | ui-check | PASS (mang từ vòng 1) |
| E12 | AC-2 | script | PASS (mang từ vòng 1) |
| E13 | AC-10 | script | PASS (mang từ vòng 1) |

## Evidence

- eval: E1
  run_id: minted-trong-chan-khung-chu-trinh-duyet-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh
  verified_at: 2026-12-05T07:16:44Z
  output: |
    gac-hydration: 0 canh bao

- eval: E2
  run_id: minted-trong-chan-khung-chu-trinh-duyet-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh
  verified_at: 2026-12-05T07:16:44Z
  output: |
    gac-hydration: 0 canh bao

- eval: E3
  run_id: minted-trong-chan-khung-chu-trinh-duyet-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh
  verified_at: 2026-12-05T07:16:44Z
  output: |
    gac-hydration: 0 canh bao

- eval: E4
  run_id: minted-trong-chan-khung-chu-trinh-duyet-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh
  verified_at: 2026-12-05T07:16:44Z
  output: |
    gac-hydration: 0 canh bao

- eval: E5
  run_id: minted-trong-chan-khung-chu-trinh-duyet-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh
  verified_at: 2026-12-05T07:16:44Z
  output: |
    gac-hydration: 0 canh bao

- eval: E6
  run_id: minted-trong-chan-khung-chu-trinh-duyet-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh
  verified_at: 2026-12-05T07:16:44Z
  output: |
    gac-hydration: 0 canh bao

- eval: E7
  run_id: minted-trong-chan-khung-chu-trinh-duyet-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh
  verified_at: 2026-12-05T07:16:44Z
  output: |
    gac-hydration: 0 canh bao

- eval: E8
  run_id: minted-trong-chan-khung-chu-trinh-duyet-E8-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh
  verified_at: 2026-12-05T07:16:44Z
  output: |
    gac-hydration: 0 canh bao

- eval: E9
  run_id: minted-trong-chan-khung-chu-trinh-duyet-E9-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh
  verified_at: 2026-12-05T07:16:44Z
  output: |
    gac-hydration: 0 canh bao

- eval: E10
  run_id: minted-trong-chan-khung-chu-trinh-duyet-E10-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/trong-chan-khung-chu-trinh-duyet/rang/chay.sh
  verified_at: 2026-12-05T07:16:44Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E11
  run_id: minted-trong-chan-khung-chu-trinh-duyet-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-05T03:55:25Z
  carried_from_round: 1
  # carry-forward tu round 1 — delta khong cham paths cua eval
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
  # carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E13
  run_id: minted-trong-chan-khung-chu-trinh-duyet-E13-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.floor
  verified_at: 2026-12-05T03:55:25Z
  carried_from_round: 1
  # carry-forward tu round 1 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-trong-chan-khung-chu-trinh-duyet-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-05T07:16:44Z

- cmd: npm run build
  run_id: minted-trong-chan-khung-chu-trinh-duyet-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-05T07:16:44Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-trong-chan-khung-chu-trinh-duyet-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-12-05T07:16:44Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay.

Eval khong-phan-biet (xanh ca tren HEAD lan baseline; chung minh harness chu khong phai tinh nang, nen xac nhan la regression-guard co chu y hoac viet lai de assert hanh vi moi):
- E12 — lenh `node "$R/scripts/design-floor-khuon.mjs" --kiem --root .` (bao ve khuon FramedList, chu y la regression-guard).
- E13 — lenh `node "$R/scripts/design-floor-s4.mjs" --root .` (bao ve san thiet ke, chu y la regression-guard).

Baseline khong do: moi eval round nay ghi baseline n-a vi khong do lai (evals.yaml khong doi tu lan baseline cuoi, round 1).

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: REJECT — lane e2e-db khong xanh, bang chung ghi o commit chore(acceptance) round 1. Returned to implementation.
Round 2: REJECT — lane e2e-db van chua xanh sau khi sua trang khong tim thay, bang chung ghi o commit chore(acceptance) round 2. Returned to implementation.
Round 3: PASS — E1-E10 chay lai xanh, make check, npm run build va DATABASE_URL= make e2e xanh; E11-E13 carry-forward tu round 1.

### Re-pin lần 1 — 2026-12-05, do bài kiểm ô tệp chờ trang nhận xong trước khi làm vỡ (CI e2e-db eea1220f: 2 cảnh báo hydration)
run_id: repin-20261205T141423Z-37032
sha: ea41488b70b25f411a0535401c50206d9b6f332d · suites: 3 lệnh exit 0 · evals: 12/12 eval máy đạt kỳ vọng · ngoài làn máy: E11 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)

### Re-pin lần 2 — 2026-12-07, do ghim lần 4: VP13 + IA-1 sau sửa bài App Shell, phép kiểm lộ tên và sổ màn đo (916fad2e)
run_id: repin-20261207T150347Z-56846
sha: 916fad2ec8f0ab877c2ead718d645632f13dbfbd · suites: 3 lệnh exit 0 · evals: 12/12 eval máy đạt kỳ vọng · ngoài làn máy: E11 · diff chạm vật đo ngoài làn máy: E11 — chưa chứng lại, đi vòng S4 delta · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)

### Re-pin lần 3 — 2026-12-07, do ghim lại sau chữ ký: main e27c6301 vào nhánh
run_id: repin-20261207T212817Z-22690
sha: 5f48663d0b3239d1b7d8dcb3c80383f39fbaf532 · suites: 3 lệnh exit 0 · evals: 12/12 eval máy đạt kỳ vọng · ngoài làn máy: E11 · diff chạm vật đo ngoài làn máy: E11 — chưa chứng lại, đi vòng S4 delta · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)
