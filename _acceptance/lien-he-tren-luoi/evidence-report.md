---
schema_version: 2
feature_slug: lien-he-tren-luoi
verdict: REJECT
failed_evals: [E11]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: ff4c8fed5276e02d27a4d05e93c06bfe74b8242b
human_signoff:
---

# Evidence Report: lien-he-tren-luoi

Round 7. Một eval không đạt: E11 (AC-9, bước chấm khuôn in dòng «lệch:» cho tệp thuộc nhóm luoi). Các eval E1-E10, E12 và E9U đạt, ba lệnh suite đạt.

Lệnh fail không gắn eval nào: không có. Lệnh duy nhất fail là lệnh của E11.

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
| E11 | AC-9 | script | FAIL |

## Evidence

- eval: E1
  run_id: minted-lien-he-tren-luoi-E1-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T02:07:37Z
  output: |
    gac-hydration: 0 canh bao

- eval: E2
  run_id: minted-lien-he-tren-luoi-E2-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T02:07:37Z
  output: |
    gac-hydration: 0 canh bao

- eval: E3
  run_id: minted-lien-he-tren-luoi-E3-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T02:07:37Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E4
  run_id: minted-lien-he-tren-luoi-E4-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T02:07:37Z
  output: |
    gac-hydration: 0 canh bao

- eval: E5
  run_id: minted-lien-he-tren-luoi-E5-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T02:07:37Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E6
  run_id: minted-lien-he-tren-luoi-E6-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T02:07:37Z
  output: |
    gac-hydration: 0 canh bao

- eval: E7
  run_id: minted-lien-he-tren-luoi-E7-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T02:07:37Z
  output: |
    gac-hydration: 0 canh bao

- eval: E8
  run_id: minted-lien-he-tren-luoi-E8-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T02:07:37Z
  output: |
    (không có dòng tóm tắt; lệnh kết thúc sạch)

- eval: E9
  run_id: minted-lien-he-tren-luoi-E9-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T02:07:37Z
  output: |
    proof-gate: mọi màn đang mở đã chứng minh đúng lối

- eval: E9U
  run_id: 20261208020737
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-08T02:07:37Z
  screenshot: /Users/manhphan/dev/onehub-inventory/.claude/worktrees/inspiring-moser-97a1e7/.acceptance-runs/lien-he-tren-luoi/s4-ui/20261208020737/E9U-step1.png
  observed: |
    luoi-1440: head "Lien he > Tat ca lien he" with blue "Them lien he" at right; table with toolbar (50 dong, Cot, Toan man hinh), filter row, 8 columns plus "..." column at right edge, So column "•••• ••• 001 +1 so", footer "50 dong"; no text cut. luoi-360: same head, "Them lien he" primary; Ten column pinned with "[Ten] Chu ban..." cut, So column a narrow strip showing "001 +1 s", "..." column at right edge, bottom nav. luoi-toi-1440/360: same in dark, readable; 360 shows Loai strip. menu-mo-1440/360: filter chip, one row, menu with Sua, Gop voi..., divider, red "Xoa lien he" last. ho-so-1440/360: record panel with title, Sua, fields (So "•••• ••• 001 +1 so" with "Hien so"), title cut at 360 only with full name in Ten field. ho-so-sua-1440/360: form with fields, "Thoi" and blue "Luu lien he" at bottom. nhap-1440/360: "Lien he moi" with "Ban nhap" badge, empty form, "Thoi / Luu lien he" at bottom. hop-gop-1440/360: dialog "Gop lien he" with explanation incl. cannot be undone, list showing last three digits, "Thoi" and "Gop lien he". hop-xoa-1440/360: dialog "Ban chac muon xoa lien he?", default blue "Xoa lien he" button plus "Thoi". khong-quyen-1440/360: heading "Khong du quyen", one explanation, "Ve trang dau" button, no rows or counts. All consistent with Expected.
  network_observed: n-a (driver)

- eval: E12
  run_id: minted-lien-he-tren-luoi-E12-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T02:07:37Z
  output: |
    gac-hydration: 0 canh bao

- eval: E10
  run_id: minted-lien-he-tren-luoi-E10-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T02:07:37Z
  output: |
    (không có dòng tóm tắt; lệnh kết thúc sạch)

- eval: E11
  run_id: minted-lien-he-tren-luoi-E11-r7
  exit_code: 1
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-08T02:07:37Z
  output: |
    bản đồ nhóm ho-so-can đổi sau khi ghim — chấm theo bản ghim
    lệch: src/app/(app)/contacts/page.tsx · khuôn DataRegion · nhóm luoi
    22 tệp giao diện ngoài bản đồ

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-lien-he-tren-luoi-SUITE-make_check-r7
  exit_code: 0
  verified_at: 2026-12-08T02:07:37Z

- cmd: npm run build
  run_id: minted-lien-he-tren-luoi-SUITE-build-r7
  exit_code: 0
  verified_at: 2026-12-08T02:07:37Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-lien-he-tren-luoi-SUITE-DATABASE_URL_make_e2e-r7
  exit_code: 0
  verified_at: 2026-12-08T02:07:37Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — mọi eval feature đạt đều không có baseline đo được (n-a) nên không có eval nào được xác nhận là không-phân-biệt. E11 xanh trên baseline và đỏ trên bản đang kiểm: đây là hồi quy do feature gây ra, không phải lỗi harness.

Không có mục judgment trong round này, nên không có hội đồng chấm nào và không có human_override cần điền.

Baseline không đo:
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E1: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 769290f93846f3c8769b2361c71d1a674fe1e417 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E2: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 769290f93846f3c8769b2361c71d1a674fe1e417 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E3: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 769290f93846f3c8769b2361c71d1a674fe1e417 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E4: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 769290f93846f3c8769b2361c71d1a674fe1e417 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E5: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 769290f93846f3c8769b2361c71d1a674fe1e417 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E6: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 769290f93846f3c8769b2361c71d1a674fe1e417 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E7: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 769290f93846f3c8769b2361c71d1a674fe1e417 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E8: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 769290f93846f3c8769b2361c71d1a674fe1e417 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E9: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 769290f93846f3c8769b2361c71d1a674fe1e417 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E12: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 769290f93846f3c8769b2361c71d1a674fe1e417 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E10: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 769290f93846f3c8769b2361c71d1a674fe1e417 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval đều chạy một lần và đồng nhất.

## Iterations

Round 7: E11 failed — bước chấm khuôn báo lệch khuôn DataRegion ở src/app/(app)/contacts/page.tsx (nhóm luoi), bản đồ nhóm ho-so-can đổi sau khi ghim. Returned to implementation.
