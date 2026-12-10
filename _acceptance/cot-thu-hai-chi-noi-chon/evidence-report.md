---
schema_version: 2
feature_slug: cot-thu-hai-chi-noi-chon
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 81cf1de1d7f54707724c1949cdde5a3bad1ec555
human_signoff: Phan Le Manh 2026-12-09
---

# Evidence Report: cot-thu-hai-chi-noi-chon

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
| E10 | AC-9 | script | PASS |
| E11 | AC-1 | ui-check | PASS |
| E12 | AC-9 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-cot-thu-hai-chi-noi-chon-E1-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T14:11:58Z
  output: |
    2 passed (42.3s)

- eval: E2
  run_id: minted-cot-thu-hai-chi-noi-chon-E2-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T14:11:58Z
  output: |
    2 passed (33.9s)

- eval: E3
  run_id: minted-cot-thu-hai-chi-noi-chon-E3-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T14:11:58Z
  output: |
    2 passed (26.1s)

- eval: E4
  run_id: minted-cot-thu-hai-chi-noi-chon-E4-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T14:11:58Z
  output: |
    2 passed (1.2m)

- eval: E5
  run_id: minted-cot-thu-hai-chi-noi-chon-E5-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T14:11:58Z
  output: |
    19 passed (1.6m)

- eval: E6
  run_id: minted-cot-thu-hai-chi-noi-chon-E6-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T14:11:58Z
  output: |
    24 passed (55.7s)

- eval: E7
  run_id: minted-cot-thu-hai-chi-noi-chon-E7-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T14:11:58Z
  output: |
    4 passed (42.0s)

- eval: E8
  run_id: minted-cot-thu-hai-chi-noi-chon-E8-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T14:11:58Z
  output: |
    8 passed (43.6s)

- eval: E9
  run_id: minted-cot-thu-hai-chi-noi-chon-E9-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh
  verified_at: 2026-12-09T14:11:58Z
  output: |
    31 passed (1.1m)

- eval: E10
  run_id: minted-cot-thu-hai-chi-noi-chon-E10-r7
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-09T14:11:58Z
  output: |
    14 tệp giao diện ngoài bản đồ

- eval: E12
  run_id: minted-cot-thu-hai-chi-noi-chon-E12-r7
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.e2e
  verified_at: 2026-12-09T14:11:58Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E11
  run_id: minted-cot-thu-hai-chi-noi-chon-E11-r7
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-09T14:11:58Z
  screenshot: evidence/E11-step1.png
  observed: |
    step1 bang-hang-1440-sang: cot hai chi co «Tat ca hang» (sang) roi cac du an (Vinhomes Ocean Park 1/2/3) voi «Tat ca», toa, S1.01..S1.05; khong «Theo trang thai», khong «Goc nhin cua toi», khong so, khong thanh cuon. Tren bang co dai the «Tat ca hang», Chua du de rao, Dang ban, Dang giao dich, Da ban, Tam ngung, Ngung han; the «Tat ca hang» sang xanh. Truoc (cung khung): cot co «Theo trang thai» voi sau muc trang thai, khong co dai the, nut gap vuong nho. step2 toi 1440: cung bo cuc, dai the doc duoc, the sang noi bat tren nen toi. step3 1024: cot va dai the (cuon ngang cat «Ngung han» do cuon), dung. step4 414: dai the nam tren danh sach the, cat o «Dang giao d» do cuon ngang; truoc khong co dai. step5 ngan 360: navigation sheet mo, chi «Bang hang > Tat ca hang» va du an/toa, khong muc trang thai. step6 goc nhin: trinh don «Goc nhin cua toi» liet hai goc nhin, muc dau sang voi dau «da doi» (kem menu Doi ten/Xoa). step7 hover: vach manh luc nghi (zoom rest) thanh chevron hai net «‹» giua chieu cao cot (y~474) kem tooltip «Gap cot thu hai»; truoc: nut vuong co chevron khong chu nhac. step8 gap dong: luoi rong het, cot an. step9 keo: cot rong hon (mep 297 -> 357), bang co lai. Khop Expected.
  network_observed: n-a (driver)

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-cot-thu-hai-chi-noi-chon-SUITE-make_check-r7
  exit_code: 0
  verified_at: 2026-12-09T14:11:58Z

- cmd: npm run build
  run_id: minted-cot-thu-hai-chi-noi-chon-SUITE-build-r7
  exit_code: 0
  verified_at: 2026-12-09T14:11:58Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 4 — baseline khong do lai round nay (evals.yaml khong doi tu lan baseline cuoi).

Eval khong-phan-biet (xanh tren ca HEAD lan baseline; chung minh harness, khong chung minh feature; xac nhan la regression-guard co chu y hoac viet lai de assert hanh vi moi):
- E10 (`design-floor-khuon.mjs --kiem`)

## Variance

none — every multi-run eval is uniform

## Iterations

Round 6: REJECT on E12 (hydration guard); fixed in e2468e99 (a place link reads the same address on the server and in the page).
Round 7: all 12 evals pass on e2468e9959bdd67b4b01f2f1b48abbc9623020b8; suite make check and npm run build green.

### Re-pin lần 1 — 2026-12-09, do gộp origin/main c0c2f394 sau chữ ký Cổng 2
run_id: repin-20261209T151135Z-42024
sha: 919539ce7c318d17b6834eef59a6151cee27a142 · suites: 3 lệnh exit 0 · evals: 11/11 eval máy đạt kỳ vọng · ngoài làn máy: E11 · diff chạm vật đo ngoài làn máy: E11 — chưa chứng lại, đi vòng S4 delta · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)

### Re-pin lần 2 — 2026-12-10, do merged main c45f8ae9 (after #252) into the branch
run_id: repin-20261210T013509Z-57830
sha: 81cf1de1d7f54707724c1949cdde5a3bad1ec555 · suites: 3 lệnh exit 0 · evals: 11/11 eval máy đạt kỳ vọng · ngoài làn máy: E11 · chập chờn (đỏ lần đầu, đạt khi chạy lại): cot-thu-hai-chi-noi-chon E9 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)
