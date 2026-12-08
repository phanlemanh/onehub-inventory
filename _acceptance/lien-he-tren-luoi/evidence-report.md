---
schema_version: 2
feature_slug: lien-he-tren-luoi
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: df82946ed85013b5d2516e8b0e02b916d89bb71c
human_signoff: Manh Phan 2026-12-08
---

# Evidence Report: lien-he-tren-luoi

Round 9.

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
| E9U | AC-9 | ui-check | PASS |
| E12 | AC-11 | script | PASS |
| E10 | AC-10 | script | PASS |
| E11 | AC-9 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-lien-he-tren-luoi-E1-r9
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T08:09:54Z
  output: |
    gac-hydration: 0 canh bao

- eval: E2
  run_id: minted-lien-he-tren-luoi-E2-r9
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T08:09:54Z
  output: |
    gac-hydration: 0 canh bao

- eval: E3
  run_id: minted-lien-he-tren-luoi-E3-r9
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T08:09:54Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E4
  run_id: minted-lien-he-tren-luoi-E4-r9
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T08:09:54Z
  output: |
    gac-hydration: 0 canh bao

- eval: E5
  run_id: minted-lien-he-tren-luoi-E5-r9
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T08:09:54Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E6
  run_id: minted-lien-he-tren-luoi-E6-r9
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T08:09:54Z
  output: |
    gac-hydration: 0 canh bao

- eval: E7
  run_id: minted-lien-he-tren-luoi-E7-r9
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T08:09:54Z
  output: |
    gac-hydration: 0 canh bao

- eval: E8
  run_id: minted-lien-he-tren-luoi-E8-r9
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T08:09:54Z
  output: |
    (runner khong in dong tom tat)

- eval: E9
  run_id: minted-lien-he-tren-luoi-E9-r9
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T08:09:54Z
  output: |
    proof-gate: mọi màn đang mở đã chứng minh đúng lối

- eval: E9U
  run_id: minted-lien-he-tren-luoi-E9U-r9
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-08T08:09:54Z
  screenshot: /Users/manhphan/dev/onehub-inventory/.claude/worktrees/inspiring-moser-97a1e7/.acceptance-runs/lien-he-tren-luoi/s4-ui/20261208080954/E9U-luoi-1440.png
  observed: |
    I opened each of the 18 frames. luoi-1440: header with breadcrumb and a blue "Thêm liên hệ" at top right, toolbar "50 dòng / Cột / Toàn màn hình", filter row under the titles, footer "50 dòng", Số column "•••• ••• 001 +1 số", no text cut. luoi-360: Tên pinned with "…", Số as a narrow strip, bottom navigation bar, the last row cut by the scroll edge. luoi-toi-1440 and -360: the dark theme shows the same layout and legible text; the "Loại liên" header is clipped in the strip. menu-mo-1440 and -360: one row filtered, open menu with Sửa, Gộp với…, divider, red "Xoá liên hệ" last. ho-so-1440 and -360: the ngăn shows the details and a "Sửa" button; at 360 it is full-screen and the title is "[Tên] Chủ bá…" with the full name in the Tên liên hệ cell. ho-so-sua-1440 and -360: form with "Thôi" and "Lưu liên hệ" at the bottom. nhap-1440 and -360: "Liên hệ mới" with a "Bản nháp" badge, empty form, "Thôi / Lưu liên hệ" at the bottom. hop-gop-1440 and -360: "Gộp liên hệ" box with the result statement and "việc gộp không hoàn tác được", last-3-digit numbers in the list, "Thôi" and "Gộp liên hệ" buttons. hop-xoa-1440 and -360: "Bạn chắc muốn xoá liên hệ?" box, blue default "Xoá liên hệ" button and "Thôi". khong-quyen-1440 and -360: "Không đủ quyền" with an explanatory sentence and "Về trang đầu", no rows or counts. All frames match the question's points; no contradiction found.
  network_observed: n-a (driver)

- eval: E12
  run_id: minted-lien-he-tren-luoi-E12-r9
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T08:09:54Z
  output: |
    gac-hydration: 0 canh bao

- eval: E10
  run_id: minted-lien-he-tren-luoi-E10-r9
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T08:09:54Z
  output: |
    (runner khong in dong tom tat)

- eval: E11
  run_id: minted-lien-he-tren-luoi-E11-r9
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-08T08:09:54Z
  output: |
    22 tệp giao diện ngoài bản đồ

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-lien-he-tren-luoi-SUITE-make_check-r9
  exit_code: 0
  verified_at: 2026-12-08T08:09:54Z

- cmd: npm run build
  run_id: minted-lien-he-tren-luoi-SUITE-build-r9
  exit_code: 0
  verified_at: 2026-12-08T08:09:54Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-lien-he-tren-luoi-SUITE-DATABASE_URL_make_e2e-r9
  exit_code: 0
  verified_at: 2026-12-08T08:09:54Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên HEAD lẫn baseline): E11 (khuôn thiết kế, regression-guard có chủ ý — chấm khuôn tệp giao diện, không phụ thuộc hành vi mới).

Baseline khong do:
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E1: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 69b6ca32976cdb3e76599214478c11e7580c7be1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E2: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 69b6ca32976cdb3e76599214478c11e7580c7be1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E3: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 69b6ca32976cdb3e76599214478c11e7580c7be1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E4: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 69b6ca32976cdb3e76599214478c11e7580c7be1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E5: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 69b6ca32976cdb3e76599214478c11e7580c7be1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E6: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 69b6ca32976cdb3e76599214478c11e7580c7be1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E7: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 69b6ca32976cdb3e76599214478c11e7580c7be1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E8: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 69b6ca32976cdb3e76599214478c11e7580c7be1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E9: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 69b6ca32976cdb3e76599214478c11e7580c7be1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E12: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 69b6ca32976cdb3e76599214478c11e7580c7be1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E10: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 69b6ca32976cdb3e76599214478c11e7580c7be1 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 9: mọi eval máy và lệnh suite xanh, không mục cần người phán xét; các round trước xem run-log.jsonl.
