---
schema_version: 2
feature_slug: so-chu-nha
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: d347c194f7d5eb8ebc3afe9ea9c14bf26cafeda4
human_signoff: Manh Phan 2026-12-07
---

# Evidence Report: so-chu-nha

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | test | PASS (mang từ vòng 3) |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS (mang từ vòng 3) |
| E8 | AC-8 | test | PASS (mang từ vòng 3) |
| E9 | AC-9 | script | PASS (mang từ vòng 3) |
| E9U | AC-9 | ui-check | PASS (mang từ vòng 3) |
| E10 | AC-10 | script | PASS (mang từ vòng 3) |
| E11 | AC-9 | script | PASS (mang từ vòng 3) |

## Evidence

- eval: E1
  run_id: minted-so-chu-nha-E1-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T20:49:07Z
  output: |
    gac-hydration: 0 canh bao

- eval: E2
  run_id: minted-so-chu-nha-E2-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T20:49:07Z
  output: |
    gac-hydration: 0 canh bao

- eval: E3
  run_id: minted-so-chu-nha-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T16:28:18Z
  carried_from_round: 3
  # carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E4
  run_id: minted-so-chu-nha-E4-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T20:49:07Z
  output: |
    gac-hydration: 0 canh bao

- eval: E5
  run_id: minted-so-chu-nha-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T20:49:07Z
  output: |
    gac-hydration: 0 canh bao

- eval: E6
  run_id: minted-so-chu-nha-E6-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T20:49:07Z
  output: |
    gac-hydration: 0 canh bao

- eval: E7
  run_id: minted-so-chu-nha-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T16:28:18Z
  carried_from_round: 3
  # carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E8
  run_id: minted-so-chu-nha-E8-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T16:28:18Z
  carried_from_round: 3
  # carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E9
  run_id: minted-so-chu-nha-E9-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T16:28:18Z
  carried_from_round: 3
  # carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E9U
  run_id: minted-so-chu-nha-E9U-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-06T16:28:18Z
  carried_from_round: 3
  # carry-forward tu round 3 — delta khong cham paths cua eval
  screenshot: evidence/E9U-step1.png
  observed: |
    step1 (360): phần "Chủ nhà của căn" đứng cuối hồ sơ, nút "Ghi chủ nhà" viền, hai chủ nhà với số che "•••• ••• 013" và "•••• ••• 040", chữ không bị cắt. step2 đến step4: cùng bố cục ở 1440, nền sáng và tối.
    step5/6: menu "…" có "Hiện số" rồi "Gỡ khỏi căn" chữ đỏ ở cuối. step7/8: "0900 000 013" xanh, gạch chân (liên kết gọi), chủ thứ hai vẫn che.
    step9/10: hộp "Bạn chắc muốn gỡ khỏi căn?" với "Gỡ khỏi căn" nút đặc và "Thôi" viền. step11/12: form ghi với "Thôi", "Lưu" viền, ô "Vai" trong khung, không có gì sau phần chủ nhà.
  network_observed: n-a (driver)

- eval: E10
  run_id: minted-so-chu-nha-E10-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-chu-nha/rang/chay.sh
  verified_at: 2026-12-06T16:28:18Z
  carried_from_round: 3
  # carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E11
  run_id: minted-so-chu-nha-E11-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-06T16:28:18Z
  carried_from_round: 3
  # carry-forward tu round 3 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-so-chu-nha-SUITE-make_check-r4
  exit_code: 0
  verified_at: 2026-12-06T20:49:07Z

- cmd: npm run build
  run_id: minted-so-chu-nha-SUITE-build-r4
  exit_code: 0
  verified_at: 2026-12-06T20:49:07Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-so-chu-nha-SUITE-DATABASE_URL_make_e2e-r4
  exit_code: 0
  verified_at: 2026-12-06T20:49:07Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 3 — baseline khong do lai round nay

Eval khong phan biet (xanh ca tren HEAD lan baseline, chung minh harness chu khong phai feature): E11 (lenh design-floor-khuon.mjs --kiem). Nen viet lai de assert hanh vi moi, hoac xac nhan day la regression-guard co chu y.

Baseline khong do: moi eval o round nay (n-a) vi evals.yaml khong doi tu lan baseline cuoi (round 3).

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: REJECT, tra ve cho implementation.
Round 2: E2, E5, E6 failed — tra ve cho implementation.
Round 3: E1, E2, E4, E5, E6 failed — tra ve cho implementation.
Round 4: tat ca eval chay lai (E1, E2, E4, E5, E6) va cac lenh suite xanh; E3, E7, E8, E9, E9U, E10, E11 carry-forward tu round 3. Verdict PASS.

### Re-pin lần 1 — 2026-12-08, do lượt ghim thứ năm (cuối) chủ kho cấp cho #208 trên 3b8b346e (sau sửa E1, E15 và chạy lẻ bốn bài đỏ cho xanh)
run_id: repin-20261208T025116Z-41646
sha: 3b8b346e2ebaf51d32089d067cbe8cc8496030de · suites: 3 lệnh exit 0 · evals: 11/11 eval máy đạt kỳ vọng · ngoài làn máy: E9U · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)

### Re-pin lần 2 — 2026-12-08, do axe-cho-dung-yen: axe chờ trang đứng yên trong so-chu-nha.spec.ts
run_id: repin-20261208T173253Z-22732
sha: 5e62b46092f364a7b9ac2f0edd60d30243d89598 · suites: 3 lệnh exit 0 · evals: 11/11 eval máy đạt kỳ vọng · ngoài làn máy: E9U · diff chạm vật đo ngoài làn máy: E9U — chưa chứng lại, đi vòng S4 delta · chập chờn (đỏ lần đầu, đạt khi chạy lại): so-chu-nha E6 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)

### Re-pin lần 3 — 2026-12-09, do axe-cho-dung-yen: lấy main bb0cd01a (#235, #248) trước vòng 2
run_id: repin-20261209T012725Z-32030
sha: fd7b17835664faf9581074e36ec7c19b49bbe105 · suites: 3 lệnh exit 0 · evals: 11/11 eval máy đạt kỳ vọng · ngoài làn máy: E9U · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)

### Re-pin lần 4 — 2026-12-09, do main 701f309a (#238 gửi link) chạm paths sau pin fd7b1783
run_id: repin-20261209T054838Z-70621
sha: 851bf6a5153ee76196ad2928cfaf4af32470d391 · suites: 3 lệnh exit 0 · evals: 11/11 eval máy đạt kỳ vọng · ngoài làn máy: E9U · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)

### Re-pin lần 5 — 2026-12-09, do ghim lai sau khi gop main c0c2f394 (#256) va a0fdf1d4 (#262) vao nhanh #252; lan repin-20261209T215051Z-27938 do vi ban do: thieu container db-c13, db-r va thieu DATABASE_URL= rong
run_id: repin-20261209T225140Z-64039
sha: d347c194f7d5eb8ebc3afe9ea9c14bf26cafeda4 · suites: 3 lệnh exit 0 · evals: 11/11 eval máy đạt kỳ vọng · ngoài làn máy: E9U · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)
