---
schema_version: 2
feature_slug: migrate-doc-so-duoi-tai
verdict: BLOCKED
failed_evals: ["E8"]
reason: |
  - cmd: bash _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh E3 — vuot thoi luong khai (long_running), lenh cho tra __QUA_HAN, chua co dong __EXIT=
  - cmd: bash _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh E7 — vuot thoi luong khai (long_running), lenh cho tra __QUA_HAN, chua co dong __EXIT=
  - cmd: DATABASE_URL= make e2e — lenh 'make e2e' (pid 84727, khoi dong luc 17:14, pinned worktree cranky-mendel-69f83b, DATABASE_URL= ) chay qua 30 phut va chua co dong __EXIT=<n>. Lenh da duoc chuyen sang nen sau 600 giay tool timeout (khong phai tool giet). Khong co khai bao long_running cho eval nao trong evals.yaml nen tran mac dinh 30 phut ap dung. Khong chay lai, khong sua code, khong doi branch. Tien trinh van con chay tai thoi diem tra ket qua; ket qua cuoi cung chua duoc biet.
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 80ca3731b974f2411a5c16e53f8a5eaca67c558d
human_signoff:
---

# Evidence Report: migrate-doc-so-duoi-tai

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | BLOCKED |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-6 | test | BLOCKED |
| E8 | AC-7 | test | FAIL |

Lenh fail khong gan eval: khong co (lenh `bash _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh E8` da gan eval E8).

## Evidence

- eval: E1
  run_id: minted-migrate-doc-so-duoi-tai-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh
  verified_at: 2026-12-07T10:04:35Z
  output: |
    (cmd: bash _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh E1) runs: 1, passes: 1, variance: false
    __EXIT=0

- eval: E2
  run_id: bm3pxuwet
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh
  verified_at: 2026-12-07T10:04:35Z
  output: |
    (cmd: bash _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh E2) runs: 1, passes: 1, variance: false
    __EXIT=0

- eval: E3
  run_id: minted-migrate-doc-so-duoi-tai-E3-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh
  verified_at: 2026-12-07T10:04:35Z
  output: |
    BLOCKED, khong phai ket qua cua code: vuot thoi luong khai (long_running), lenh cho tra __QUA_HAN, chua co dong __EXIT=
    ↓ tests/db/cach-ly-hai-luot.db.test.ts > hai-luot-khong-nhan (E1) > two untagged runs on one lane at the same time both pass
    ↓ tests/db/cach-ly-hai-luot.db.test.ts > ten-co-so-nhap (E2) > an untagged run names its scratch databases after its pid, a tagged run keeps the tag, a name over 63 is refused
    __QUA_HAN

- eval: E4
  run_id: bq6lxzhhv
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh
  verified_at: 2026-12-07T10:04:35Z
  output: |
    (cmd: bash _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh E4) runs: 1, passes: 1, variance: false
    __EXIT=0

- eval: E5
  run_id: minted-migrate-doc-so-duoi-tai-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh
  verified_at: 2026-12-07T10:04:35Z
  output: |
    AC-5 ok: khoi-phuc-thu.sh unchanged; tests/migrate-so-da-ap.test.ts absent; migrate.sh has no here-string ledger read; 38 changed lines of cach-ly.sh outside the header, CA_SQL, CA_LENH, pha_thu_tep; a planted edit in CA_SQL is caught
    __EXIT=0

- eval: E6
  run_id: minted-migrate-doc-so-duoi-tai-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-07T10:04:35Z
  output: |
    (cmd: make check)
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance
    __EXIT=0

- eval: E7
  run_id: minted-migrate-doc-so-duoi-tai-E7-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh
  verified_at: 2026-12-07T10:04:35Z
  output: |
    BLOCKED, khong phai ket qua cua code: vuot thoi luong khai (long_running), lenh cho tra __QUA_HAN, chua co dong __EXIT=
    chay.sh: chờ khoá .acceptance-runs/migrate-doc-so-duoi-tai/khoa (lap lai ba lan)
    __QUA_HAN

- eval: E8
  run_id: r1-l8-1-20261207100435
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh
  verified_at: 2026-12-07T10:04:35Z
  output: |
    rong-mot-lan: mã 1
    psql:<stdin>:149: ERROR:  duplicate key value violates unique constraint "schema_migrations_pkey"
    DETAIL:  Key (name)=(014_thu_quyen_vai_cong_khai.sql) already exists.
    lỗi khi áp 014_thu_quyen_vai_cong_khai.sql — giao dịch đã huỷ, sổ không ghi tệp này
    tests/db/migrate-so-thieu.db.test.ts:120: expected 1 to be +0 (ca "a short ledger read is read again up to three times and never applies a file twice", kieu rong-mot-lan doi ma 0)
    Test Files  1 failed (1); Tests  1 failed | 1 skipped (2)

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-migrate-doc-so-duoi-tai-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-07T10:04:35Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-migrate-doc-so-duoi-tai-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: n-a (chua hoan tat, BLOCKED — khong co dong __EXIT=<n> sau hon 30 phut; khong suy PASS hay FAIL)
  verified_at: 2026-12-07T10:04:35Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval nào được đo là green-on-both: baseline không đo được cho mọi eval (xem bên dưới), nên chưa có căn cứ kết luận eval nào không phân biệt.

Baseline khong do
- bash _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh E1: bo qua baseline: tep _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c11b8d84f3236270e4f0aad28a4d95d502255372 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh E2: bo qua baseline: tep _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c11b8d84f3236270e4f0aad28a4d95d502255372 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh E3: bo qua baseline: tep _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c11b8d84f3236270e4f0aad28a4d95d502255372 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh E4: bo qua baseline: tep _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c11b8d84f3236270e4f0aad28a4d95d502255372 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh E5: bo qua baseline: tep _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c11b8d84f3236270e4f0aad28a4d95d502255372 — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- bash _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh E7: bo qua baseline: tep _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c11b8d84f3236270e4f0aad28a4d95d502255372 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh E8: bo qua baseline: tep _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c11b8d84f3236270e4f0aad28a4d95d502255372 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform (mọi eval chạy một lần, không có phương sai)

## Iterations

Round 1: E8 failed — kiểu rong-mot-lan áp lại tệp 014_thu_quyen_vai_cong_khai.sql nên khoá chính schema_migrations bị trùng; E3, E7 và lệnh suite `make e2e` BLOCKED vì vượt thời lượng, chưa có dòng kết thúc. Returned to implementation.
