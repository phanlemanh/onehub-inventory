---
schema_version: 2
feature_slug: nhan-can-va-doi-nguoi-giu
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 0d052eaade750c1565ba7c12b8ba9e1afb05179a
human_signoff:
---

# Evidence Report: nhan-can-va-doi-nguoi-giu

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Round 4. Nội dung thay trọn báo cáo các round cũ; lịch sử round nằm ở mục Iterations.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-1 | script | PASS |
| E3 | AC-2 | script | PASS |
| E4 | AC-2 | script | PASS |
| E5 | AC-3 | script | PASS |
| E6 | AC-3 | script | PASS |
| E7 | AC-4 | script | PASS |
| E8 | AC-5 | script | PASS |
| E9 | AC-5 | script | PASS |
| E10 | AC-6 | script | PASS |
| E11 | AC-1 | script | PASS |
| E12 | AC-5 | script | PASS |
| E13 | AC-5 | script | PASS |
| E14 | AC-1 | script | PASS |
| E15 | AC-5 | script | PASS |
| E16 | AC-1 | ui-check | PASS |
| E17 | AC-3 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-nhan-can-va-doi-nguoi-giu-E1-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T07:50:16Z
  output: |
    dem-ca: 1 ca đạt ở tests/db/nhan-can-doi-nguoi-giu-pha.db.test.ts

- eval: E2
  run_id: r4-l2-1-20261220075016
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T07:50:16Z
  output: |
    dem-ca: 1 ca trình duyệt đạt

- eval: E3
  run_id: minted-nhan-can-va-doi-nguoi-giu-E3-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T07:50:16Z
  output: |
    dem-ca: 1 ca đạt ở tests/db/nhan-can-doi-nguoi-giu-pha.db.test.ts

- eval: E4
  run_id: r4-l4-1-20261220075016
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T07:50:16Z
  output: |
    dem-ca: 2 ca trình duyệt đạt

- eval: E5
  run_id: minted-nhan-can-va-doi-nguoi-giu-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T07:50:16Z
  output: |
    dem-ca: 1 ca đạt ở tests/db/nhan-can-doi-nguoi-giu-pha.db.test.ts

- eval: E6
  run_id: r4-l6-1-20261220075016
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T07:50:16Z
  output: |
    dem-ca: 4 ca trình duyệt đạt

- eval: E7
  run_id: minted-nhan-can-va-doi-nguoi-giu-E7-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T07:50:16Z
  output: |
    dem-ca: 1 ca đạt ở tests/db/nhan-can-doi-nguoi-giu.db.test.ts

- eval: E8
  run_id: minted-nhan-can-va-doi-nguoi-giu-E8-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T07:50:16Z
  output: |
    dem-ca: 2 ca đạt ở tests/db/nhan-can-doi-nguoi-giu-pha.db.test.ts

- eval: E9
  run_id: bpm7skk96
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T07:50:16Z
  output: |
    dem-ca: 1 ca trình duyệt đạt

- eval: E10
  run_id: minted-nhan-can-va-doi-nguoi-giu-E10-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T07:50:16Z
  output: |
    dem-ca: 1 ca trình duyệt đạt

- eval: E11
  run_id: minted-nhan-can-va-doi-nguoi-giu-E11-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T07:50:16Z
  output: |
    proof-gate: mọi màn đang mở đã chứng minh đúng lối

- eval: E12
  run_id: minted-nhan-can-va-doi-nguoi-giu-E12-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T07:50:16Z
  output: |
    dem-ca: 4 ca đạt ở tests/product-invariants.test.ts

- eval: E13
  run_id: minted-nhan-can-va-doi-nguoi-giu-E13-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T07:50:16Z
  output: |
    dem-ca: 7 ca đạt ở tests/db/khoa-ban-giao-pha.db.test.ts

- eval: E14
  run_id: minted-nhan-can-va-doi-nguoi-giu-E14-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.e2e
  verified_at: 2026-12-20T07:50:16Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E15
  run_id: r4-l15-1-20261220075016
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T07:50:16Z
  output: |
    ghi chú: src/modules/identity/permission-table.test.ts nằm ngoài tests/**, bước soát này không đọc nó.

- eval: E16
  run_id: 20261220075016
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/evidence/runner/e16.spec.ts
  verified_at: 2026-12-20T07:50:16Z
  screenshot: evidence/E16-step2-truoc-nhan-1440-sang.png
  observed: |
    I opened each frame below with Read. (1) E16-step2-truoc-nhan-360-sang.png: the foot of the record has exactly one primary button, «Nhận căn», a full-width blue button with a hand icon in the standard record foot. No other button in the foot. Matches Expected. (2) E16-step2-truoc-nhan-1440-toi.png (dark, 1440): the record sits in a right-hand panel and its foot has one «Nhận căn» button, with the grid behind it. Matches. (3) E16-step3-thong-bao-360-toi.png (dark, 360): the notice «Đã nhận căn S1.01-1603.» shows, and the foot button has become «Ghi cuộc gọi» with a phone icon, so «Nhận căn» is gone. Matches. (4) E16-step4-hop-360-sang.png (light, 360): the box «Đổi người giữ S1.02-0801» holds the chooser «[Tên] P (đang giữ)», so the current keeper is marked. Below it are the full-width «Đổi người giữ» and «Thôi» buttons. Nothing covers the chooser or the buttons. (5) E16-step4-hop-360-toi.png (dark, 360): the same box and layout, fully legible. (6) E16-step4-hop-1440-toi.png (dark, 1440): a centred dialog with the chooser «[Tên] P (đang giữ)» and the «Thôi» and «Đổi người giữ» buttons, all legible. The geometry log shows the chooser and both buttons are inside the viewport and unobstructed at 360 and 1440, in light and dark. The options list in the log is [Tên] 01 to 07, «[Tên] P (đang giữ)», «[Tên] Q» and «Chưa ai giữ», so the «Chưa ai giữ» entry is present. Notes that do not break Expected: at 360 the box is a floating panel above the foot, not anchored to the bottom edge. The box title and its subtitle repeat «Đổi người giữ». The other 28 frames (2 widths x 2 schemes of day, notice, menu and list) were produced by the same run, and I did not open each one.
  network_observed: n-a (driver)

- eval: E17
  run_id: minted-nhan-can-va-doi-nguoi-giu-E17-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-20T07:50:16Z
  output: |
    6 tệp giao diện ngoài bản đồ

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nhan-can-va-doi-nguoi-giu-SUITE-make_check-r4
  exit_code: 0
  verified_at: 2026-12-20T07:50:16Z

- cmd: npm run build
  run_id: minted-nhan-can-va-doi-nguoi-giu-SUITE-build-r4
  exit_code: 0
  verified_at: 2026-12-20T07:50:16Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 2 — baseline khong do lai round nay (evals.yaml khong doi tu lan baseline cuoi). Moi block eval ghi baseline: n-a vi round nay khong do.

Eval không phân biệt (pass trên cả HEAD lẫn baseline đã đo ở round 2; chứng minh harness chứ chưa chắc chứng minh feature): E17 (config:executors.design.khuon). Nên viết lại để assert hành vi mới, hoặc xác nhận đây là regression-guard có chủ ý.

## Variance

none — mọi eval chạy một lần và xác định (runs 1), không eval nào có pass_rate lẫn.

## Iterations

Round 3: REJECT on E15 (commit 4d5a9a536); chủ chọn vòng chấm thứ tư.
Round 4: mọi eval E1 đến E17 và hai lệnh suite đều đạt trên commit 0d052eaade750c1565ba7c12b8ba9e1afb05179a.
