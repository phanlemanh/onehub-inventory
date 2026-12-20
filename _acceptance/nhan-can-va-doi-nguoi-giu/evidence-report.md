---
schema_version: 2
feature_slug: nhan-can-va-doi-nguoi-giu
verdict: BLOCKED
failed_evals: []
reason: "E15: vuot thoi luong khai (long_running) — lenh `GOC_18D=d7b5a71c4 bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E15` cho tra __QUA_HAN, chua co dong __EXIT=. Cach go: chay lai voi thoi gian cho tool dai hon, khong phai sua code."
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 2e059d19807be52b1aae82f3741f6df5871091c4
human_signoff:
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
| E15 | AC-5 | script | BLOCKED |
| E16 | AC-1 | ui-check | PASS |
| E17 | AC-3 | script | PASS |

Lenh fail khong gan eval: khong co.

## Evidence

- eval: E1
  run_id: minted-nhan-can-va-doi-nguoi-giu-E1-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T11:53:28Z
  output: |
    dem-ca: 1 ca đạt ở tests/db/nhan-can-doi-nguoi-giu-pha.db.test.ts

- eval: E2
  run_id: r5-l2-1-20261220115328
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T11:53:28Z
  output: |
    dem-ca: 1 ca trình duyệt đạt, 4 lượt theo khổ

- eval: E3
  run_id: minted-nhan-can-va-doi-nguoi-giu-E3-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T11:53:28Z
  output: |
    dem-ca: 1 ca đạt ở tests/db/nhan-can-doi-nguoi-giu-pha.db.test.ts

- eval: E4
  run_id: bzk7p9xjw
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T11:53:28Z
  output: |
    dem-ca: 1 ca trình duyệt đạt, 4 lượt theo khổ

- eval: E5
  run_id: minted-nhan-can-va-doi-nguoi-giu-E5-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T11:53:28Z
  output: |
    dem-ca: 1 ca đạt ở tests/db/nhan-can-doi-nguoi-giu-pha.db.test.ts

- eval: E6
  run_id: r5-l6-1-20261220115328
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T11:53:28Z
  output: |
    dem-ca: doi-nguoi-giu-tu-choi chỉ đo ở khổ 1440, 360 (khai trong chay.sh)

- eval: E7
  run_id: minted-nhan-can-va-doi-nguoi-giu-E7-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T11:53:28Z
  output: |
    dem-ca: 1 ca đạt ở tests/db/nhan-can-doi-nguoi-giu.db.test.ts

- eval: E8
  run_id: minted-nhan-can-va-doi-nguoi-giu-E8-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T11:53:28Z
  output: |
    dem-ca: 2 ca đạt ở tests/db/nhan-can-doi-nguoi-giu-pha.db.test.ts

- eval: E9
  run_id: minted-nhan-can-va-doi-nguoi-giu-E9-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T11:53:28Z
  output: |
    dem-ca: nut-theo-vai chỉ đo ở khổ 1440, 360 (khai trong chay.sh)

- eval: E10
  run_id: minted-nhan-can-va-doi-nguoi-giu-E10-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T11:53:28Z
  output: |
    dem-ca: 1 ca trình duyệt đạt, 4 lượt theo khổ

- eval: E11
  run_id: minted-nhan-can-va-doi-nguoi-giu-E11-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T11:53:28Z
  output: |
    proof-gate: mọi màn đang mở đã chứng minh đúng lối

- eval: E12
  run_id: minted-nhan-can-va-doi-nguoi-giu-E12-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T11:53:28Z
  output: |
    dem-ca: 4 ca đạt ở tests/product-invariants.test.ts

- eval: E13
  run_id: minted-nhan-can-va-doi-nguoi-giu-E13-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T11:53:28Z
  output: |
    dem-ca: 7 ca đạt ở tests/db/khoa-ban-giao-pha.db.test.ts

- eval: E14
  run_id: minted-nhan-can-va-doi-nguoi-giu-E14-r5
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-20T11:53:28Z
  output: |
    may-phu-xuat-xu: Mini M6 phu

- eval: E15
  run_id: minted-nhan-can-va-doi-nguoi-giu-E15-r5
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T11:53:28Z
  status: BLOCKED — lenh vuot thoi luong khai (long_running), chua in dong ket thuc; chua co ket qua dat hay khong dat
  output: |
    Lenh cmd: GOC_18D=d7b5a71c4 bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E15
    Cuoi nhat ky: bo e2e dang chay (ca "pha khung khong-loi-trinh-duyet" da qua), roi bi cat, lenh cho tra __QUA_HAN.

- eval: E16
  run_id: 20261220115328
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-20T11:53:28Z
  screenshot: evidence/E16-step2-truoc-nhan-1440-sang.png
  observed: |
    I opened these frames with Read and compared them to Expected. step2-truoc-nhan-1440-sang: the record sits in the right pane. The footer has one blue primary button, "Nhận căn", with a hand icon, full width, in the record-footer slot. There is no "Căn chưa có đầu chủ giữ" line. step2-truoc-nhan-360-toi (dark, 360): the footer again has exactly one full-width primary "Nhận căn", pinned to the bottom, with the same layout as the footer in the other frames. step3-thong-bao-360-sang: the toast "Đã nhận căn S1.01-1603." shows and the footer still shows "Nhận căn" under the toast; the spec then asserted the button was gone. step3-day-360-toi: the footer now holds a single primary "Ghi cuộc gọi" with a phone icon, and "Nhận căn" is gone. step4-hop-360-toi: the record of S1.02-0801 is held by P, with "Hỏi đầu chủ · [Tên] P" in the footer. A "Đổi người giữ S1.02-0801" dialog sits above it. The chooser shows "[Tên] P (đang giữ)". The primary "Đổi người giữ" and "Thôi" are full width and fully visible. Nothing covers the chooser or the buttons (geometry check: unobstructed=true for chooser, Thôi, Đổi người giữ and Đóng). The 360 box is a centred dialog at y=280-521, not a bottom drawer as the step text says. Expected does not require a drawer, so I did not fail it. step4-danh-sach-360-toi and step4-danh-sach-1440-sang: the open list shows [Tên] 01..07, "[Tên] P (đang giữ)" with a check mark, "[Tên] Q" and "Chưa ai giữ". The popup covers part of the dialog only while it is open. step4-hop-1440-toi (dark, 1440): the dialog is readable, with the chooser, "Thôi" and "Đổi người giữ" all visible. Light and dark at both widths gave the same results in the logs.
  network_observed: n-a (driver)

- eval: E17
  run_id: minted-nhan-can-va-doi-nguoi-giu-E17-r5
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-20T11:53:28Z
  output: |
    26 tệp giao diện ngoài bản đồ

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nhan-can-va-doi-nguoi-giu-SUITE-make_check-r5
  exit_code: 0
  verified_at: 2026-12-20T11:53:28Z

- cmd: npm run build
  run_id: minted-nhan-can-va-doi-nguoi-giu-SUITE-build-r5
  exit_code: 0
  verified_at: 2026-12-20T11:53:28Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval khong-phan-biet (pass tren ca HEAD lan baseline): E17 (config:executors.design.khuon) — green tren code cu, chi chung minh bo cham khuon chu khong chung minh tinh nang; xac nhan la regression-guard co chu y hay viet lai de assert hanh vi moi.

Baseline khong do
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
- GOC_18D=d7b5a71c4 bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E15: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 5: E15 BLOCKED — lenh vuot thoi luong khai (long_running), chua co dong ket thuc; cac eval con lai (E1-E14, E16, E17) va hai lenh suite deu dat. Can chay lai E15 voi thoi gian cho tool dai hon. Cac vong 1-4 xem lich su commit va so-do-vong.json cua ho so.
