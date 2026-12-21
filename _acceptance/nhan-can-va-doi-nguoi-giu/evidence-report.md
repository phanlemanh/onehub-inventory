---
schema_version: 2
feature_slug: nhan-can-va-doi-nguoi-giu
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: fd43112352cf3128c3c17e58e9802d275ab68bfa
human_signoff: Phan Le Manh 2026-12-21
---

# Evidence Report: nhan-can-va-doi-nguoi-giu

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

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
  run_id: minted-nhan-can-va-doi-nguoi-giu-E1-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T07:08:23Z
  output: |
    dem-ca: 1 ca đạt ở tests/db/nhan-can-doi-nguoi-giu-pha.db.test.ts

- eval: E2
  run_id: r8-l2-1-20261221070823
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T07:08:23Z
  output: |
    dem-ca: 1 ca trình duyệt đạt, 4 lượt theo khổ

- eval: E3
  run_id: minted-nhan-can-va-doi-nguoi-giu-E3-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T07:08:23Z
  output: |
    dem-ca: 1 ca đạt ở tests/db/nhan-can-doi-nguoi-giu-pha.db.test.ts

- eval: E4
  run_id: r8-l4-1-20261221070823
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T07:08:23Z
  output: |
    dem-ca: 1 ca trình duyệt đạt, 4 lượt theo khổ

- eval: E5
  run_id: minted-nhan-can-va-doi-nguoi-giu-E5-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T07:08:23Z
  output: |
    dem-ca: 1 ca đạt ở tests/db/nhan-can-doi-nguoi-giu-pha.db.test.ts

- eval: E6
  run_id: r8-l6-1-20261221070823
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T07:08:23Z
  output: |
    dem-ca: doi-nguoi-giu-tu-choi chỉ đo ở khổ 1440, 360 (khai trong chay.sh)

- eval: E7
  run_id: minted-nhan-can-va-doi-nguoi-giu-E7-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T07:08:23Z
  output: |
    dem-ca: 1 ca đạt ở tests/db/nhan-can-doi-nguoi-giu.db.test.ts

- eval: E8
  run_id: minted-nhan-can-va-doi-nguoi-giu-E8-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T07:08:23Z
  output: |
    dem-ca: 2 ca đạt ở tests/db/nhan-can-doi-nguoi-giu.db.test.ts

- eval: E9
  run_id: minted-nhan-can-va-doi-nguoi-giu-E9-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T07:08:23Z
  output: |
    dem-ca: nut-theo-vai chỉ đo ở khổ 1440, 360 (khai trong chay.sh)

- eval: E10
  run_id: minted-nhan-can-va-doi-nguoi-giu-E10-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T07:08:23Z
  output: |
    dem-ca: 1 ca trình duyệt đạt, 4 lượt theo khổ

- eval: E11
  run_id: minted-nhan-can-va-doi-nguoi-giu-E11-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T07:08:23Z
  output: |
    proof-gate: mọi màn đang mở đã chứng minh đúng lối

- eval: E12
  run_id: minted-nhan-can-va-doi-nguoi-giu-E12-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T07:08:23Z
  output: |
    dem-ca: 4 ca đạt ở tests/product-invariants.test.ts

- eval: E13
  run_id: minted-nhan-can-va-doi-nguoi-giu-E13-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T07:08:23Z
  output: |
    may-phu-xuat-xu: Mini M6 phu

- eval: E14
  run_id: r8-l14-1-20261221070823
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-21T07:08:23Z
  output: |
    may-phu-xuat-xu: Mini M6 phu

- eval: E15
  run_id: minted-nhan-can-va-doi-nguoi-giu-E15-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T07:08:23Z
  output: |
    may-phu-xuat-xu: Mini M6 phu

- eval: E16
  run_id: 20261221070823
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-21T07:08:23Z
  screenshot: evidence/E16-1440-light-1-truoc-khi-nhan.png
  observed: |
    Frames opened with Read.
    - E16-1440-light-1-truoc-khi-nhan.png: the 1440 record panel for S1.01-1603 (Đang bán). The foot has one primary button, «Nhận căn», full width. Caveat: the frame was taken mid-fade, so the table behind shows as a ghost over the panel header and body, and the «Chép» hint text sits beside the button. It was not settled. Frame 2 at the same width is clean, so I read this as an animation artifact, not a layout defect.
    - E16-1440-light-2-sau-khi-nhan.png: settled. The notice «Đã nhận căn S1.01-1603.» is visible, and the foot has the single primary button «Ghi cuộc gọi» in the same foot slot, with no «Nhận căn».
    - E16-360-light-1-truoc-khi-nhan.png and E16-360-dark-1-truoc-khi-nhan.png: the foot is one full-width primary button, «Nhận căn», pinned to the bottom. Both themes are legible.
    - E16-360-dark-2-sau-khi-nhan.png: the notice «Đã nhận căn S1.01-1603.» sits above the foot, and the foot is «Ghi cuộc gọi».
    - E16-360-light-3-hop-doi-nguoi-giu.png: T on S1.02-0801. The box «Đổi người giữ S1.02-0801» has the field «Đầu chủ» showing «[Tên] P (đang giữ)», then the full-width buttons «Đổi người giữ» and «Thôi». Nothing is covered, and the foot «Hỏi đầu chủ · [Tên] P» is intact below it. At 360 the box is a centred card (y 279 to 520 of 800), not a bottom drawer as the step's parenthesis says. The Expected text does not require a drawer, so I noted it only.
    - E16-360-dark-4-hop-mo-danh-sach.png: the options list shows [Tên] 01..07, «[Tên] P (đang giữ)» with a check mark and highlighted row, [Tên] Q, and «Chưa ai giữ». It is legible in dark.
    - E16-1440-dark-3-hop-doi-nguoi-giu.png: a centred dialog over a blurred backdrop, with «Đầu chủ» showing «[Tên] P (đang giữ)» and the buttons «Thôi» and «Đổi người giữ» both visible.
    - E16-1440-dark-4-hop-mo-danh-sach.png: the options list is the same as at 360, with P marked «(đang giữ)» and a check, and «Chưa ai giữ» as the last item.
    The other frames (light and dark at both widths) are the same states, and their DOM assertions match.
  network_observed: n-a (driver)

- eval: E17
  run_id: minted-nhan-can-va-doi-nguoi-giu-E17-r8
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-21T07:08:23Z
  output: |
    6 tệp giao diện ngoài bản đồ

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nhan-can-va-doi-nguoi-giu-SUITE-make_check-r8
  exit_code: 0
  verified_at: 2026-12-21T07:08:23Z

- cmd: npm run build
  run_id: minted-nhan-can-va-doi-nguoi-giu-SUITE-build-r8
  exit_code: 0
  verified_at: 2026-12-21T07:08:23Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (pass trên cả nhánh lẫn baseline):
- E17: baseline green, nên eval này chứng minh bước chấm khuôn chứ chưa chứng minh tính năng mới; coi là regression-guard có chủ ý hoặc viết lại để assert hành vi mới.

Baseline không đo:
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E1: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E2: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E3: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E4: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E5: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E6: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E7: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E8: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E9: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E10: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E11: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E12: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E13: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- GOC_18D=4383634d2 bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E15db: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 8: tất cả eval máy và ui-check xanh trên đầu nhánh fd43112; E13 và E15 chạy riêng trên Mini M6 vì mã không đổi từ vòng 7; chứng của trọn tests/e2e-db là job CI e2e-db trên đúng đầu nhánh PR #383 (Lối ra 18d vòng 8, lối 1). Không có mục phán đoán nào chờ người: mọi eval là script hoặc ui-check, không eval nào khai input cho hội đồng chấm.
