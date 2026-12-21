---
schema_version: 2
feature_slug: nhan-can-va-doi-nguoi-giu
verdict: REJECT
failed_evals: ["E13","E15"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 747de1c5a1b6e2e24837415979bd1d95b15ab885
human_signoff:
---

# Evidence Report: nhan-can-va-doi-nguoi-giu

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Round 7. Báo cáo này thay toàn bộ báo cáo các round cũ; lịch sử nằm ở mục Iterations.

bo test khong chay: eval do E13, E15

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
| E13 | AC-5 | script | REJECT |
| E14 | AC-1 | script | PASS |
| E15 | AC-5 | script | REJECT |
| E16 | AC-1 | ui-check | PASS |
| E17 | AC-3 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-nhan-can-va-doi-nguoi-giu-E1-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T03:52:29Z
  output: |
    dem-ca: 1 ca đạt ở tests/db/nhan-can-doi-nguoi-giu.db.test.ts

- eval: E2
  run_id: minted-nhan-can-va-doi-nguoi-giu-E2-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T03:52:29Z
  output: |
    dem-ca: 1 ca trình duyệt đạt, 4 lượt theo khổ

- eval: E3
  run_id: minted-nhan-can-va-doi-nguoi-giu-E3-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T03:52:29Z
  output: |
    dem-ca: 1 ca đạt ở tests/db/nhan-can-doi-nguoi-giu-pha.db.test.ts

- eval: E4
  run_id: minted-nhan-can-va-doi-nguoi-giu-E4-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T03:52:29Z
  output: |
    dem-ca: 1 ca trình duyệt đạt, 4 lượt theo khổ

- eval: E5
  run_id: minted-nhan-can-va-doi-nguoi-giu-E5-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T03:52:29Z
  output: |
    dem-ca: 1 ca đạt ở tests/db/nhan-can-doi-nguoi-giu-pha.db.test.ts

- eval: E6
  run_id: minted-nhan-can-va-doi-nguoi-giu-E6-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T03:52:29Z
  output: |
    dem-ca: doi-nguoi-giu-tu-choi chỉ đo ở khổ 1440, 360 (khai trong chay.sh)

- eval: E7
  run_id: dem-ca-boJMJ4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T03:52:29Z
  output: |
    dem-ca: 1 ca đạt ở tests/db/nhan-can-doi-nguoi-giu.db.test.ts

- eval: E8
  run_id: minted-nhan-can-va-doi-nguoi-giu-E8-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T03:52:29Z
  output: |
    dem-ca: 2 ca đạt ở tests/db/nhan-can-doi-nguoi-giu-pha.db.test.ts

- eval: E9
  run_id: minted-nhan-can-va-doi-nguoi-giu-E9-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T03:52:29Z
  output: |
    dem-ca: nut-theo-vai chỉ đo ở khổ 1440, 360 (khai trong chay.sh)

- eval: E10
  run_id: minted-nhan-can-va-doi-nguoi-giu-E10-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T03:52:29Z
  output: |
    dem-ca: 1 ca trình duyệt đạt, 4 lượt theo khổ

- eval: E11
  run_id: minted-nhan-can-va-doi-nguoi-giu-E11-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T03:52:29Z
  output: |
    proof-gate: mọi màn đang mở đã chứng minh đúng lối

- eval: E12
  run_id: dem-ca-6iixwq
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T03:52:29Z
  output: |
    dem-ca: 4 ca đạt ở tests/product-invariants.test.ts

- eval: E13
  run_id: minted-nhan-can-va-doi-nguoi-giu-E13-r7
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T03:52:29Z
  output: |
    Test Files  2 failed (2); Tests  2 failed | 86 passed (88); Duration 397.88s
    FAIL tests/vai-man-nut-sinh.test.ts > khong-gan-ca-mo-dun > today names exactly its two actions...
      Error: Test timed out in 20000ms.
    FAIL tests/vong-doi-thao-tac.test.ts > man-khai-hien > every user screen and the App Shell list what they show...
      Error: Test timed out in 20000ms.
    Cả hai ca đỏ do hết 20 giây của ca (chạy cả bộ mất 398 giây); 86 ca khác đạt.

- eval: E14
  run_id: minted-nhan-can-va-doi-nguoi-giu-E14-r7
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.e2e
  verified_at: 2026-12-21T03:52:29Z
  output: |
    may-phu-xuat-xu: Mini M6 phu

- eval: E15
  run_id: minted-nhan-can-va-doi-nguoi-giu-E15-r7
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-21T03:52:29Z
  output: |
    E15 gốc: 4383634d2d6315cf7b71799ba2a186d964da55a4
    e15-chia: tests/db lượt 1 thoát 0 (Mac Studio, tại chỗ)
    e15-chia: e2e-db mảnh 1/2 thoát 1 (Mini M6 phu); mảnh 2/2 thoát 1 (Mac Studio, tại chỗ)
    gop-db: danh sách 67 tệp; cộng hai lượt 1006 đạt, 0 bỏ qua, 0 đỏ
    gop-manh: danh sách 2786 ca, phủ 2786 ca khác nhau, thiếu 0; đỏ 2 (mảnh 1) và 1 (mảnh 2)
    gop-manh: unexpected: 360 › dong-hop-xoa.spec.ts › ... ảnh cổng · hai khổ · axe
    gop-manh: unexpected: 1024 › khoa-ban-giao.spec.ts › mo-khoa-tren-man
    gop-manh: unexpected: 1440 › them-can-tren-luoi.spec.ts › chup them can tren luoi
    Các đối chứng của bước soát chi-mot-ky-vong đều đỏ đúng; lượt thật từ 4383634d2: xanh
    Ba ca e2e-db đỏ ở lượt chia mảnh nên eval không đạt.

- eval: E16
  run_id: 20261221035229
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-21T03:52:29Z
  screenshot: evidence/E16-step2-truoc-nhan-1440-sang.png
  observed: |
    I opened these frames with Read.
    - E16-step2-truoc-nhan-360-sang.png: the footer at the bottom holds one full-width primary button «Nhận căn» with a hand icon; nothing else is in the footer. E16-step2-truoc-nhan-1440-toi.png: the record panel on the right has the same single button «Nhận căn», light blue on dark.
    - E16-step3-thong-bao-360-toi.png and E16-step3-thong-bao-1440-sang.png: the toast «Đã nhận căn S1.01-1603.» is visible. The footer still shows «Nhận căn» at that instant. E16-step3-day-360-toi.png (footer after the toast closes) shows one button «Ghi cuộc gọi» with a phone icon. This matches the expected «Ghi cuộc gọi».
    - E16-step4-hop-360-sang.png and E16-step4-hop-360-toi.png: title «Đổi người giữ S1.02-0801», label «Đầu chủ», select «[Tên] P (đang giữ)», then two full-width buttons «Đổi người giữ» (primary) and «Thôi», all readable and not covered. The footer below shows «Hỏi đầu chủ · [Tên] P». The box is a centred card over the record, not a bottom drawer.
    - E16-step4-danh-sach-360-sang.png: the list shows [Tên] 01..07, «[Tên] P (đang giữ)» with a tick, «[Tên] Q» and «Chưa ai giữ». E16-step4-hop-1440-toi.png and E16-step4-danh-sach-1440-toi.png: a centred dialog with «Thôi» and «Đổi người giữ» buttons on the right, and the same list including the tick and «Chưa ai giữ». The sang/toi frames at both widths read well.
    Compared with Expected, every point is met. The only differences are the two notes below.
    Note 1: at 360 the real box is the shared centred dialog, not a bottom sheet as Design.md §4 says; the expected line only asks for readable, unobstructed controls, which holds.
    Note 2: the step 3 frame taken during the toast still shows «Nhận căn»; the settled footer crop shows «Ghi cuộc gọi».
  network_observed: n-a (driver)

- eval: E17
  run_id: minted-nhan-can-va-doi-nguoi-giu-E17-r7
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-21T03:52:29Z
  output: |
    6 tệp giao diện ngoài bản đồ

Lệnh fail không gắn eval nào: không có. Hai lệnh đỏ đều thuộc eval đã khai (E13 và E15).

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 6 — baseline khong do lai round nay

Eval không-phân-biệt (xanh cả trên code HEAD lẫn baseline), cần viết lại để assert hành vi mới hoặc xác nhận là regression-guard có chủ ý:
- E17 (lệnh `design-floor-khuon.mjs --kiem`): không phân biệt; nên viết lại để assert hành vi mới hoặc xác nhận đây là regression-guard có chủ ý.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 7: E13, E15 failed. E13 đỏ vì hai ca hết 20 giây của ca (tests/vai-man-nut-sinh.test.ts và tests/vong-doi-thao-tac.test.ts), 86 ca khác đạt. E15 đỏ vì ba ca e2e-db đỏ ở lượt chia mảnh (dong-hop-xoa, khoa-ban-giao, them-can-tren-luoi), trong khi lượt thật từ gốc 4383634d2 xanh. Returned to implementation.
