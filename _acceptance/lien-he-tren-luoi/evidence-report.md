---
schema_version: 2
feature_slug: lien-he-tren-luoi
verdict: BLOCKED
failed_evals: ["E2","E3","E4","E5","E11"]
reason: |
  - bash _acceptance/lien-he-tren-luoi/rang/chay.sh E1: Lenh chay xong voi exit 1, khong bi cong cu giet. Bo test chua chay duoc: tests/db/lien-he.db.test.ts loi khi tao database scratch bang_quyen_lien_he (duplicate key pg_database_datname_index, database da ton tai, co the do lan chay song song khac cung dung ten). Ket qua: 18 test skipped, khong co PASS/FAIL nghiep vu. Khong chay lai de tranh dung cham.
  - bash _acceptance/lien-he-tren-luoi/rang/chay.sh E7: Lệnh chạy xong với exit 1, không bị công cụ giết. Test setup thất bại trước khi có assertion nào: database bang_quyen_lien_he không tồn tại trên Postgres socket, và migration 004_thu_quyen_tao_cua_vai_danh_tinh.sql huỷ giao dịch. Toàn bộ 18 test bị skip, nên không có kết quả PASS/FAIL của nghiệm thu. Cần dựng database bang_quyen_lien_he (hoặc để chay.sh/migrate.sh tạo nó) trước khi chạy lại.
  - ui-check:E9U: Step 1 cannot run: tests/e2e/lien-he.spec.ts has no test whose title matches "ảnh cổng". `playwright test --grep "ảnh cổng" --list` reports "No tests found" (0 tests in 0 files). The only "ảnh cổng" test in the repo is in tests/e2e/so-chu-nha.spec.ts, which is a different feature. The spec's 12 tests (lines 131-411) have no SHOTS_DIR frame saver, so the E9U-<state>-<360|1440>.png frames for luoi, luoi-toi, ho-so, ho-so-sua, nhap, hop-gop, hop-xoa and khong-quyen do not exist. Fixing that would mean editing code, which this verifier may not do.
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: e017f6c67e84479c15c42c1b336adae442869b42
human_signoff:
---

# Evidence Report: lien-he-tren-luoi

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | BLOCKED |
| E2 | AC-2 | script | FAIL |
| E3 | AC-3 | script | FAIL |
| E4 | AC-4 | script | FAIL |
| E5 | AC-5 | script | FAIL |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | BLOCKED |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E9U | AC-9 | ui-check | BLOCKED |
| E12 | AC-11 | script | PASS |
| E10 | AC-10 | script | PASS |
| E11 | AC-9 | script | FAIL |

## Evidence

- eval: E1
  run_id: minted-lien-he-tren-luoi-E1-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T11:33:33Z
  output: |
    FAIL tests/db/lien-he.db.test.ts: duplicate key value violates unique constraint "pg_database_datname_index"
    Key (datname)=(bang_quyen_lien_he) already exists.
    Test Files 1 failed (1); Tests 18 skipped (18)
    Bo test chua chay duoc, khong co ket qua nghiep vu.

- eval: E2
  run_id: minted-lien-he-tren-luoi-E2-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T11:33:33Z
  output: |
    FAIL tests/db/lien-he.db.test.ts: duplicate key value violates unique constraint "pg_database_datname_index"
    Key (datname)=(bang_quyen_lien_he) already exists.
    Test Files 1 failed (1); Tests 18 skipped (18)

- eval: E3
  run_id: minted-lien-he-tren-luoi-E3-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T11:33:33Z
  output: |
    FAIL tests/db/lien-he.db.test.ts: duplicate key value violates unique constraint "pg_database_datname_index"
    Test Files 1 failed (1); Tests 18 skipped (18)

- eval: E4
  run_id: minted-lien-he-tren-luoi-E4-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T11:33:33Z
  output: |
    FAIL tests/db/lien-he.db.test.ts: duplicate key value violates unique constraint "pg_database_datname_index"
    Test Files 1 failed (1); Tests 18 skipped (18)

- eval: E5
  run_id: minted-lien-he-tren-luoi-E5-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T11:33:33Z
  output: |
    FAIL tests/db/lien-he.db.test.ts: psql: FATAL: database "bang_quyen_lien_he" does not exist
    DETAIL: It seems to have just been dropped or renamed.
    Test Files 1 failed (1); Tests 18 skipped (18)

- eval: E6
  run_id: minted-lien-he-tren-luoi-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T11:33:33Z
  output: |
    gac-hydration: 0 canh bao

- eval: E7
  run_id: minted-lien-he-tren-luoi-E7-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T11:33:33Z
  output: |
    FAIL tests/db/lien-he.db.test.ts: database "bang_quyen_lien_he" does not exist
    lỗi khi áp 004_thu_quyen_tao_cua_vai_danh_tinh.sql — giao dịch đã huỷ, sổ không ghi tệp này
    Test Files 1 failed (1); Tests 18 skipped (18)

- eval: E8
  run_id: minted-lien-he-tren-luoi-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T11:33:33Z
  output: |
    (runner hoàn tất, không có dòng lỗi)

- eval: E9
  run_id: minted-lien-he-tren-luoi-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T11:33:33Z
  output: |
    proof-gate: mọi màn đang mở đã chứng minh đúng lối

- eval: E9U
  run_id: minted-lien-he-tren-luoi-E9U-r1
  exit_code: 1
  baseline: n-a
  verifier: ui-check
  verified_at: 2026-12-07T11:33:33Z
  network_observed: n-a (driver)
  output: |
    Step 1 cannot run: no test titled "ảnh cổng" in tests/e2e/lien-he.spec.ts ("No tests found").
    Frames saved: none. No frame could be opened or judged.

- eval: E12
  run_id: minted-lien-he-tren-luoi-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T11:33:33Z
  output: |
    gac-hydration: 0 canh bao

- eval: E10
  run_id: minted-lien-he-tren-luoi-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T11:33:33Z
  output: |
    (runner hoàn tất, không có dòng lỗi)

- eval: E11
  run_id: minted-lien-he-tren-luoi-E11-r1
  exit_code: 1
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-07T11:33:33Z
  output: |
    lệch: src/app/(app)/contacts/page.tsx · khuôn DataRegion · nhóm luoi
    17 tệp giao diện ngoài bản đồ

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-lien-he-tren-luoi-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-07T11:33:33Z

- cmd: npm run build
  run_id: minted-lien-he-tren-luoi-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-07T11:33:33Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-lien-he-tren-luoi-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 2
  verified_at: 2026-12-07T11:33:33Z
  output: |
    10 failed: man contacts › khung tieu-de và vung cho-tai ở 360, 414, 1024, 1440 (classifyGrid, tools/e2e_templates/recipes.ts:1183)
    1842 skipped, 100 did not run, 1936 passed (19.7m)

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Ghi chu: E1 va E7 la BLOCKED vi bo test DB khong chay duoc (database scratch bang_quyen_lien_he xung dot hoac khong ton tai). E2, E3, E4, E5 cung chay qua tests/db/lien-he.db.test.ts va dung cung loi dung database scratch, nen chua co ket qua nghiep vu cho cac eval nay; can chay lai khi database duoc dung sach.

Baseline khong do:
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E1: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b5afa60322e3f350128110db5d3d855591c98af1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E2: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b5afa60322e3f350128110db5d3d855591c98af1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E3: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b5afa60322e3f350128110db5d3d855591c98af1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E4: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b5afa60322e3f350128110db5d3d855591c98af1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E5: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b5afa60322e3f350128110db5d3d855591c98af1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E6: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b5afa60322e3f350128110db5d3d855591c98af1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E7: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b5afa60322e3f350128110db5d3d855591c98af1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E8: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b5afa60322e3f350128110db5d3d855591c98af1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E9: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b5afa60322e3f350128110db5d3d855591c98af1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E12: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b5afa60322e3f350128110db5d3d855591c98af1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E10: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b5afa60322e3f350128110db5d3d855591c98af1 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E2, E3, E4, E5, E11 failed; E1, E7, E9U blocked — cac bo test DB (E1-E5, E7) khong chay duoc vi database scratch bang_quyen_lien_he xung dot hoac khong ton tai, E9U thieu bai chup anh «ảnh cổng» trong tests/e2e/lien-he.spec.ts, E11 lech khuon DataRegion o src/app/(app)/contacts/page.tsx, make e2e do 10 bai man contacts. Returned to implementation.
