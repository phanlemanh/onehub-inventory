---
schema_version: 2
feature_slug: du-lieu-thu
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 03f6fdfdedb50790582677f59efb353d10405870
human_signoff: Phan Le Manh 2026-12-16
---

# Evidence Report: du-lieu-thu

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS (mang từ vòng 6) |
| E2 | AC-2 | test | PASS (mang từ vòng 6) |
| E3 | AC-3 | test | PASS (mang từ vòng 6) |
| E4 | AC-4 | test | PASS (mang từ vòng 6) |
| E5 | AC-4 | test | PASS (mang từ vòng 6) |
| E6 | AC-5 | test | PASS (mang từ vòng 6) |
| E7 | AC-6 | test | PASS (mang từ vòng 6) |
| E8 | AC-7 | test | PASS (mang từ vòng 6) |
| E9 | AC-8 | script | PASS (mang từ vòng 6) |
| E10 | AC-9 | script | PASS (mang từ vòng 6) |
| E11 | AC-10 | script | PASS (mang từ vòng 6) |
| E12 | AC-10 | judgment | PASS (judge đề xuất, chờ người chốt ở Cổng 2) |
| E13 | AC-11 | script | PASS (mang từ vòng 6) |
| E14 | AC-7 | script | PASS |

## Evidence

- eval: E14
  run_id: r7-l1-1-20261215101446
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-15T10:14:46Z
  runs: 1
  output: |
    DATABASE_URL= make e2e
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E1
  run_id: minted-du-lieu-thu-E1-r6
  exit_code: 0
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T08:25:11Z
  carried_from_round: 6
  note: carry-forward tu round 6 — delta khong cham paths cua eval

- eval: E2
  run_id: minted-du-lieu-thu-E2-r6
  exit_code: 0
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T08:25:11Z
  carried_from_round: 6
  note: carry-forward tu round 6 — delta khong cham paths cua eval

- eval: E3
  run_id: minted-du-lieu-thu-E3-r6
  exit_code: 0
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T08:25:11Z
  carried_from_round: 6
  note: carry-forward tu round 6 — delta khong cham paths cua eval

- eval: E4
  run_id: minted-du-lieu-thu-E4-r6
  exit_code: 0
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T08:25:11Z
  carried_from_round: 6
  note: carry-forward tu round 6 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-du-lieu-thu-E5-r6
  exit_code: 0
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T08:25:11Z
  carried_from_round: 6
  note: carry-forward tu round 6 — delta khong cham paths cua eval

- eval: E6
  run_id: minted-du-lieu-thu-E6-r6
  exit_code: 0
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T08:25:11Z
  carried_from_round: 6
  note: carry-forward tu round 6 — delta khong cham paths cua eval

- eval: E7
  run_id: minted-du-lieu-thu-E7-r6
  exit_code: 0
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T08:25:11Z
  carried_from_round: 6
  note: carry-forward tu round 6 — delta khong cham paths cua eval

- eval: E8
  run_id: minted-du-lieu-thu-E8-r6
  exit_code: 0
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T08:25:11Z
  carried_from_round: 6
  note: carry-forward tu round 6 — delta khong cham paths cua eval

- eval: E9
  run_id: minted-du-lieu-thu-E9-r6
  exit_code: 0
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T08:25:11Z
  carried_from_round: 6
  note: carry-forward tu round 6 — delta khong cham paths cua eval

- eval: E10
  run_id: minted-du-lieu-thu-E10-r6
  exit_code: 0
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T08:25:11Z
  carried_from_round: 6
  note: carry-forward tu round 6 — delta khong cham paths cua eval

- eval: E11
  run_id: minted-du-lieu-thu-E11-r6
  exit_code: 0
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T08:25:11Z
  carried_from_round: 6
  note: carry-forward tu round 6 — delta khong cham paths cua eval

- eval: E13
  run_id: minted-du-lieu-thu-E13-r6
  exit_code: 0
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T08:25:11Z
  carried_from_round: 6
  note: carry-forward tu round 6 — delta khong cham paths cua eval

### Judgment

Panel de xuat cho E12 (3 judge, ca ba bo phieu PASS); human_override de TRONG cho nguoi quyet o Cong 2.

- eval: E12
  judged_by: judge panel (fresh context) — domain-correctness, operational-feasibility, spec-alignment
  verdict: PASS (de xuat, cho nguoi chot)
  rationale: Ba judge cung thay nhan vai, sau trang thai hang, sau ket qua cuoc goi tren trang trung pref trong labels.yaml; phan «Ky vong» khop design.md va AC-5; bang «So dem cua mot lan nap» (11/90/50/60/6/14/3/3) khop bang «Du lieu ra»; trang chi dung [Ten], 0900 000 0xx, @example.test, ten+…@… va dang che c***@ten-mien.
  votes:
    - domain-correctness: PASS
    - operational-feasibility: PASS
    - spec-alignment: PASS — ghi chu nho khong doi ket luan: muc 9 viet «so lan mo va lan mo cuoi» trong khi labels.yaml la «Luot mo» va «Mo gan nhat»; muc 4 chi noi Dau khach «thay danh sach Lien he», con so 50 nam o bang dem nen khong mau thuan.
  human_override: Phan Le Manh 2026-12-16 — Đạt

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-du-lieu-thu-SUITE-make_check-r7
  exit_code: 0
  verified_at: 2026-12-15T10:14:46Z

- cmd: npm run build
  run_id: minted-du-lieu-thu-SUITE-build-r7
  exit_code: 0
  verified_at: 2026-12-15T10:14:46Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

## Variance

none — every multi-run eval is uniform

## Iterations

Round 6: tat ca eval xanh; chu kho da quyet o Cong 2 nhung chu ky doi nguon verifier cua E14.
Round 7: E14 khai bao qua config key `config:executors.script.e2e`, chay cung lan voi lenh suite `DATABASE_URL= make e2e`, xanh va do tren baseline; E1–E11 va E13 giu nguyen tu round 6 (delta khong cham paths), E12 cho nguoi chot.
