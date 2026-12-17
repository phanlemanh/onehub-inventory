---
schema_version: 2
feature_slug: xoa-du-lieu-khong-sot
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: eed1b46835f46dcd353d766c013f01296e106fe0
human_signoff: Manh Phan 2026-12-17
---

# Evidence Report: xoa-du-lieu-khong-sot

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
| E9 | AC-9 | ui-check | PASS |
| E10 | AC-9 | script | PASS |
| E11 | AC-9 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-xoa-du-lieu-khong-sot-E1-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/xoa-du-lieu-khong-sot/rang/chay.sh
  verified_at: 2026-12-17T08:43:43Z
  output: |
    gac-hydration: 0 canh bao

- eval: E2
  run_id: minted-xoa-du-lieu-khong-sot-E2-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/xoa-du-lieu-khong-sot/rang/chay.sh
  verified_at: 2026-12-17T08:43:43Z
  output: |
    gac-hydration: 0 canh bao

- eval: E3
  run_id: minted-xoa-du-lieu-khong-sot-E3-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/xoa-du-lieu-khong-sot/rang/chay.sh
  verified_at: 2026-12-17T08:43:43Z
  output: |
    dem-ca: 109 ca đạt ở src/modules/contacts/ui/erase-paths.test.tsx

- eval: E4
  run_id: minted-xoa-du-lieu-khong-sot-E4-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/xoa-du-lieu-khong-sot/rang/chay.sh
  verified_at: 2026-12-17T08:43:43Z
  output: |
    dem-ca: 2 ca đạt ở src/modules/contacts/contacts-http.test.ts

- eval: E5
  run_id: minted-xoa-du-lieu-khong-sot-E5-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/xoa-du-lieu-khong-sot/rang/chay.sh
  verified_at: 2026-12-17T08:43:43Z
  output: |
    dem-ca: 24 ca đạt ở tests/db/bang-quyen.db.test.ts

- eval: E6
  run_id: minted-xoa-du-lieu-khong-sot-E6-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/xoa-du-lieu-khong-sot/rang/chay.sh
  verified_at: 2026-12-17T08:43:43Z
  output: |
    gac-hydration: 0 canh bao

- eval: E7
  run_id: minted-xoa-du-lieu-khong-sot-E7-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/xoa-du-lieu-khong-sot/rang/chay.sh
  verified_at: 2026-12-17T08:43:43Z
  output: |
    dem-ca: 3 ca đạt ở tests/xoa-du-lieu-khong-sot.db.test.ts

- eval: E8
  run_id: minted-xoa-du-lieu-khong-sot-E8-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/xoa-du-lieu-khong-sot/rang/chay.sh
  verified_at: 2026-12-17T08:43:43Z
  output: |
    gac-hydration: 0 canh bao

- eval: E9
  run_id: 20261217084343
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-17T08:43:43Z
  screenshot: evidence/E9-step1.png
  observed: |
    I opened all five frames with Read.
    E9-step1 (360 light): the grid has 6 rows. Rows 1-4 ([Tên] Chủ 11, 13, 12, 14) show dimmer grey "Chủ bán" than rows 5-6 (Chủ 21, Khách N). There is one toast at the bottom: "Còn 4 liên hệ đã gỡ mang cùng số với yêu cầu xoá ngày 16/12, chưa xoá. Các dòng ấy ở đầu danh sách; mở «…» để xoá tiếp." It wraps cleanly with no clipping. The "Loại liên hệ" header is clipped at the scroll edge.
    E9-step2 (1440 light): the same 4 dim rows are at the top. Their number cells ("011", "012") and their "Người phụ trách" cells are grey compared with rows 5-6. There is one toast with the same text. There is no overflow and no mid-word cut. The footer reads "6 dòng".
    E9-step3 (360 dark): the dark theme is applied. Rows 1-4 are slightly dimmer than rows 5-6. The toast is on a dark panel with bright text and is readable.
    E9-step4 (1440 dark): the same, with 4 dim rows and one readable toast. The dimming is subtle, but the grey versus bold white difference is visible.
    E9-step5 (1440 light, after the last erase): only 2 rows, "[Tên] Chủ 21" and "[Tên] Khách N". The footer reads "2 dòng". There is no dim row and no reminder line.
    All of this matches Expected. The Expected clauses about P1-3, P1-4, P1-2 (tables scanned, lookup, version) were not part of this eval's steps and were not assessed here.
  network_observed: n-a (driver)
  output: |
    Step log (P2-5): buoc.log is saved. The latest run block (08:44:20 to 08:44:30Z) records the answer cut ("POST .../erase — server returned 200, page got the connection closed") and a page.reload() line before every captured frame (light and dark at 360 and 1440, and before the khong-dong-den-han frame). The file also holds earlier runs appended to it.
    Frames saved: E9-step1.png (E9U-dong-den-han-360), E9-step2.png (E9U-dong-den-han-1440), E9-step3.png (E9U-dong-den-han-toi-360), E9-step4.png (E9U-dong-den-han-toi-1440), E9-step5.png (E9U-khong-dong-den-han-1440). The original E9U-*.png files and buoc.log are copied alongside them. Network: the driver is Playwright with no network reader, so none was read.

- eval: E10
  run_id: minted-xoa-du-lieu-khong-sot-E10-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/xoa-du-lieu-khong-sot/rang/chay.sh
  verified_at: 2026-12-17T08:43:43Z
  output: |
    gac-hydration: 0 canh bao

- eval: E11
  run_id: minted-xoa-du-lieu-khong-sot-E11-r5
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-17T08:43:43Z
  output: |
    7 tệp giao diện ngoài bản đồ

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-xoa-du-lieu-khong-sot-SUITE-make_check-r5
  exit_code: 0
  verified_at: 2026-12-17T08:43:43Z

- cmd: npm run build
  run_id: minted-xoa-du-lieu-khong-sot-SUITE-build-r5
  exit_code: 0
  verified_at: 2026-12-17T08:43:43Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-xoa-du-lieu-khong-sot-SUITE-DATABASE_URL_make_e2e-r5
  exit_code: 0
  verified_at: 2026-12-17T08:43:43Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay.

Baseline khong do: round nay khong do lai baseline (evals.yaml khong doi tu lan baseline cuoi, round 1); moi eval ghi n-a.

Eval khong-phan-biet (xanh ca tren code hien tai lan baseline cu): E11 (bước chấm khuôn thiết kế) — giữ nguyên là regression-guard có chủ ý, không viết lại. Lệnh suite xanh-cả-hai-phía là regression-guard thường, không liệt kê.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 5: all 11 evals (E1-E11) and the three suite commands passed on commit eed1b468; verdict PASS, no judgment item and no variance. Earlier rounds are not restated here.
