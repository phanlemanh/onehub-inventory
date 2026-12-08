---
schema_version: 2
feature_slug: ho-so-va-cac-san-cua-toi
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: d1c44d7347daae33a73fb2b2041053dd3a3f2881
human_signoff: Manh Phan 2026-12-08
---

# Evidence Report: ho-so-va-cac-san-cua-toi

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1, AC-2, AC-4, AC-6, AC-7, AC-9 | test | PASS (mang từ vòng 1) |
| E2 | AC-5, AC-1, AC-2, AC-3, AC-4, AC-6, AC-7 | script | PASS (mang từ vòng 1) |
| E3 | AC-8 | script | PASS (mang từ vòng 1) |
| E4 | AC-9, AC-10 | script | PASS (mang từ vòng 1) |
| E5 | AC-1, AC-3, AC-4, AC-5, AC-6, AC-10 | ui-check | PASS (mang từ vòng 1) |
| E6 | AC-9 | script | PASS (mang từ vòng 1) |

## Evidence

- eval: E1
  run_id: minted-ho-so-va-cac-san-cua-toi-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ho-so-va-cac-san-cua-toi/rang/chay.sh
  verified_at: 2026-12-08T01:24:33Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E2
  run_id: minted-ho-so-va-cac-san-cua-toi-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ho-so-va-cac-san-cua-toi/rang/chay.sh
  verified_at: 2026-12-08T01:24:33Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E3
  run_id: minted-ho-so-va-cac-san-cua-toi-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ho-so-va-cac-san-cua-toi/rang/chay.sh
  verified_at: 2026-12-08T01:24:33Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E4
  run_id: minted-ho-so-va-cac-san-cua-toi-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ho-so-va-cac-san-cua-toi/rang/chay.sh
  verified_at: 2026-12-08T01:24:33Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E5
  run_id: 20261208012433
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-08T01:24:33Z
  carried_from_round: 1
  screenshot: evidence/E5-step2.png
  observed: |
    ho-so-1440-light: nhom «Ca nhan» (Ho so cua toi sang, Giao dien, Cac san cua toi) + nhom «San»; breadcrumb «Cai dat > Ho so cua toi»; hai hang Ten «[Ten] Hai San MAU» va Email, chi xem, khong o sua. ho-so-360-dark: cung noi dung xep doc, chu sang tren nen toi doc ro. ngan-ca-nhan-360-light/dark: ngan mo, nhom «Ca nhan» ba muc dung thu tu, cung kieu, khong so; nhom «San» ben duoi.
    giao-dien-1440-dark / 360-light: khung hang «Che do mau» + nhom nut Sang/Toi/Theo thiet bi. cac-san-hai-1440-light/dark, 360-dark: hai hang [San A] «Dang lam» va [San B] nut «Doi sang». cac-san-sau-chuyen-360-light: thanh tren [San B], hang A nut «Doi sang», hang B «Dang lam»; 1440-dark tuong tu (nhom San doi theo vai moi: mat Thanh vien). cac-san-mot-360-light/1440-dark: mot hang [San A] «Dang lam», khong nut, muc Cac san cua toi van co.
    ten-dai-ho-so-360 sang/toi: Ten dai xuong 2 dong, khong cat; ten-dai-cac-san-360 sang/toi: ten san dai khong dau cach tu xuong 2 dong (bat giua tu), nut «Doi sang» day du; 1440: mot dong day du. Thanh tren cat ten dai bang «…» (ngoai pham vi hang trang). Doi chieu Expected: khop.
  network_observed: n-a (driver)

- eval: E6
  run_id: minted-ho-so-va-cac-san-cua-toi-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-08T01:24:33Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-ho-so-va-cac-san-cua-toi-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-08T03:00:44Z

- cmd: npm run build
  run_id: minted-ho-so-va-cac-san-cua-toi-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-08T03:00:44Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-ho-so-va-cac-san-cua-toi-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-08T03:00:44Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay

Eval khong-phan-biet (cmd cua E6, chay xanh tren ca hai phia o round 1): E6 — kiem khuon thiet ke; xac nhan day la regression-guard co chu y, khong khai bao hanh vi moi.

## Variance

none — every multi-run eval is uniform

## Judge

Khong co judgment item o round nay; khong co panel nao can cham.

## Iterations

Round 1: REJECT — hai bo kiem dung chung (shared suites) khong qua; tra ve de sua.
Round 2: PASS — E1..E6 giu nguyen tu round 1 (delta khong cham paths cua eval); ba lenh suite (make check, npm run build, DATABASE_URL= make e2e) xanh.

### Re-pin lần 1 — 2026-12-08, do main 0218d39d (#208) đổi tệp nhãn dùng chung và màn Bảng hàng
run_id: repin-20261208T045450Z-13752
sha: d1c44d7347daae33a73fb2b2041053dd3a3f2881 · suites: 3 lệnh exit 0 · evals: 5/5 eval máy đạt kỳ vọng · ngoài làn máy: E5 · AC không có chốt máy: AC-1, AC-3, AC-4, AC-5, AC-6, AC-10 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)
