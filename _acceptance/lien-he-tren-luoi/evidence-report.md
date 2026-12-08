---
schema_version: 2
feature_slug: lien-he-tren-luoi
verdict: REJECT
failed_evals: ["E11"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 2ab965bf9505bbfc4623e518afb15d1917f74656
human_signoff:
---

# Evidence Report: lien-he-tren-luoi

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
  run_id: minted-lien-he-tren-luoi-E1-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T06:53:51Z
  output: |
    gac-hydration: 0 canh bao

- eval: E2
  run_id: minted-lien-he-tren-luoi-E2-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T06:53:51Z
  output: |
    gac-hydration: 0 canh bao

- eval: E3
  run_id: minted-lien-he-tren-luoi-E3-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T06:53:51Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E4
  run_id: minted-lien-he-tren-luoi-E4-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T06:53:51Z
  output: |
    gac-hydration: 0 canh bao

- eval: E5
  run_id: minted-lien-he-tren-luoi-E5-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T06:53:51Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E6
  run_id: minted-lien-he-tren-luoi-E6-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T06:53:51Z
  output: |
    gac-hydration: 0 canh bao

- eval: E7
  run_id: minted-lien-he-tren-luoi-E7-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T06:53:51Z
  output: |
    gac-hydration: 0 canh bao

- eval: E8
  run_id: minted-lien-he-tren-luoi-E8-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T06:53:51Z
  output: |
    (không có dòng tóm tắt; lệnh kết thúc bình thường)

- eval: E9
  run_id: minted-lien-he-tren-luoi-E9-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T06:53:51Z
  output: |
    proof-gate: mọi màn đang mở đã chứng minh đúng lối

- eval: E9U
  run_id: minted-lien-he-tren-luoi-E9U-r8
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-08T06:53:51Z
  screenshot: /Users/manhphan/dev/onehub-inventory/.claude/worktrees/inspiring-moser-97a1e7/.acceptance-runs/lien-he-tren-luoi/s4-ui/20261208065351/E9U-luoi-1440.png
  observed: |
    I opened all 18 frames with Read.
    luoi-1440: page head "Liên hệ > Tất cả liên hệ" with the blue "Thêm liên hệ" button at top right; a "Liên hệ" frame holding the toolbar (50 dòng, Cột, Toàn màn hình); headings with a filter row; columns #, Tên, Loại, Số ("•••• ••• 001 +1 số"), Chủ nhà căn, Người phụ trách, Nguồn, Ngày tạo, then «…»; footer "50 dòng". No clipped text.
    luoi-360: the same head and primary button; Tên column pinned with "[Tên] Chủ bán…" cut by "…" and its filter box; a narrow strip with partial headings and "001 +1 s"; «…» column; footer; bottom navigation bar.
    luoi-toi-1440 and luoi-toi-360: the same layout in dark theme with readable contrast. At 360 the strip shows a partial "Loại liên" and "Chủ bán".
    menu-mo-1440 and menu-mo-360: one row filtered; the «…» menu open with Sửa, Gộp với…, a separator, then "Xoá liên hệ" in red. At 360 the filter chip wraps over two lines and the Tên filter text "[Tên] Người mua" is cut at the box edge.
    ho-so-1440 and ho-so-360: the record panel with the title and the fields (Tên, Loại, Số "•••• ••• 001 +1 số" with "Hiện số", Email, Chủ nhà căn, Người phụ trách, Nguồn, Ghi chú, Người tạo, Ngày tạo) and the "Sửa" button. At 360 the title is cut to "[Tên] Chủ bá…" and the full name sits in the Tên field below.
    ho-so-sua-1440 and ho-so-sua-360: edit form with the bottom bar "Thôi" and a blue "Lưu liên hệ". Same at 360.
    nhap-1440 and nhap-360: "Liên hệ mới" with a "Bản nháp" badge, the empty form, and the bottom bar "Thôi / Lưu liên hệ".
    hop-gop-1440 and hop-gop-360: dialog "Gộp liên hệ" saying the merge cannot be undone; search box, candidate list, "Thôi" and "Gộp liên hệ".
    hop-xoa-1440 and hop-xoa-360: dialog "Bạn chắc muốn xoá liên hệ?" with "Thôi" and a default blue (not red) "Xoá liên hệ".
    khong-quyen-1440 and khong-quyen-360: "Không đủ quyền" with "Về trang đầu"; no table row or count. The round Next.js dev badge is a dev-build overlay, not product content.
    At 360 text is clipped only in the three allowed places (pinned Tên column and its filter box, the narrow strip between Tên and «…», the panel title). Every point answered YES; none contradicts Expected.
  network_observed: n-a (driver)
  note: khung chưa vào evidence/ của hồ sơ — còn ở chỗ tạm /Users/manhphan/dev/onehub-inventory/.claude/worktrees/inspiring-moser-97a1e7/.acceptance-runs/lien-he-tren-luoi/s4-ui/20261208065351

- eval: E12
  run_id: minted-lien-he-tren-luoi-E12-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T06:53:51Z
  output: |
    gac-hydration: 0 canh bao

- eval: E10
  run_id: minted-lien-he-tren-luoi-E10-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T06:53:51Z
  output: |
    (không có dòng tóm tắt; lệnh kết thúc bình thường)

- eval: E11
  run_id: minted-lien-he-tren-luoi-E11-r8
  exit_code: 1
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-08T06:53:51Z
  output: |
    bản đồ nhóm ho-so-can đổi sau khi ghim — chấm theo bản ghim
    lệch: src/app/(app)/contacts/page.tsx · khuôn DataRegion · nhóm luoi
    23 tệp giao diện ngoài bản đồ
  note: eval đòi bước chấm khuôn không in dòng «lệch:» nào cho tệp thuộc nhóm luoi; tệp contacts/page.tsx thuộc nhóm luoi bị báo lệch khuôn DataRegion nên eval đỏ.

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-lien-he-tren-luoi-SUITE-make_check-r8
  exit_code: 0
  verified_at: 2026-12-08T06:53:51Z

- cmd: npm run build
  run_id: minted-lien-he-tren-luoi-SUITE-build-r8
  exit_code: 0
  verified_at: 2026-12-08T06:53:51Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-lien-he-tren-luoi-SUITE-DATABASE_URL_make_e2e-r8
  exit_code: 0
  verified_at: 2026-12-08T06:53:51Z

Lệnh fail không gắn eval: không có. Lệnh duy nhất có exit khác 0 là bước chấm khuôn, gắn với E11 (`R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .`).

## Known limits

## Ngoài hợp đồng

## Analyst

none — mọi eval feature đều có baseline n-a hoặc không xanh-cả-hai-phía (không có eval nào được xác nhận không-phân-biệt)

Baseline khong do:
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

none — mọi eval nhiều lần chạy đều đồng nhất (mọi eval chạy một lần, xác định)

## Iterations

Round 8: E11 failed — bước chấm khuôn báo tệp src/app/(app)/contacts/page.tsx lệch khuôn DataRegion của nhóm luoi (bản đồ nhóm ho-so-can đổi sau khi ghim). Returned to implementation.
