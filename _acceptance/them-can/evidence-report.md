---
schema_version: 2
feature_slug: them-can
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 78edef245de64450a1cce09609a399794301bdb2
human_signoff:
---

# Evidence Report: them-can

Lưu ý: hai lệnh suite `make check` và `DATABASE_URL= make e2e` đỏ (mã thoát 2) và không gắn eval nào, nên `failed_evals` để trống. Chi tiết ở mục Lệnh suite và Iterations.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-1 | script | PASS |
| E3 | AC-2 | script | PASS |
| E4 | AC-3 | script | PASS |
| E5 | AC-3 | script | PASS |
| E6 | AC-4 | script | PASS |
| E7 | AC-5 | script | PASS |
| E8 | AC-6 | script | PASS |
| E9 | AC-6 | script | PASS |
| E10 | AC-7 | script | PASS |
| E11 | AC-8 | script | PASS |
| E12 | AC-9 | ui-check | PASS |
| E13 | AC-9 | script | PASS |
| E14 | AC-9 | script | PASS |
| E15 | AC-9 | script | PASS |
| E16 | AC-10 | script | PASS |
| E17 | AC-11 | script | PASS |
| E18 | AC-12 | script | PASS |
| E19 | AC-13 | script | PASS |

## Evidence

- eval: E1
  run_id: r1-l1-1-20261207001716
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T00:17:16Z
  output: |
    __EXIT=0

- eval: E2
  run_id: minted-them-can-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T00:17:16Z
  output: |
    1 passed (29.8s)
    __EXIT=0

- eval: E3
  run_id: minted-them-can-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T00:17:16Z
  output: |
    __EXIT=0

- eval: E4
  run_id: r1-l4-1-20261207001716
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T00:17:16Z
  output: |
    __EXIT=0

- eval: E5
  run_id: r1-l5-1-20261207001716
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T00:17:16Z
  output: |
    1 passed (15.0s)
    __EXIT=0

- eval: E6
  run_id: minted-them-can-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T00:17:16Z
  output: |
    __EXIT=0

- eval: E7
  run_id: r1-l7-1-20261207001716
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T00:17:16Z
  output: |
    1 passed (27.5s)
    __EXIT=0

- eval: E8
  run_id: minted-them-can-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T00:17:16Z
  output: |
    cach-ly: 48 ca đạt, vai quy_hang_app, nối bằng quy_hang_login
    __EXIT=0

- eval: E9
  run_id: minted-them-can-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T00:17:16Z
  output: |
    1 passed (17.3s)
    __EXIT=0

- eval: E10
  run_id: r1-l10-1-20261207001716
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T00:17:16Z
  output: |
    1 passed (25.2s)
    __EXIT=0

- eval: E11
  run_id: r1-l11-1-20261207001716
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T00:17:16Z
  output: |
    2 passed (19.5s)
    __EXIT=0

- eval: E12
  run_id: minted-them-can-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-07T00:17:16Z
  screenshot: evidence/E12-step1.png
  observed: |
    I opened all 30 frames, and each shows the text its state needs.
    At 1440 the draft opens as a right panel beside the table. At 360 the draft fills the whole screen (header "Căn mới", the "Bản nháp" badge, and the "Lưu căn" button pinned to the bottom).
    - trong: empty "Mã căn" field with a grey placeholder; "Lần chào đang mở" shows owner "[Tên] ListAgent 1" and price 4,65 tỷ with "Không bắt buộc".
    - dang-tim: code "C1-1306" with a dropdown "Đang tìm...".
    - mot-can: one unit matched. Fields Toà "[MAU] Toà C1", Tầng 13, Diện tích 110,4 m², Loại hình "Căn hộ"; header "Vinhomes Ocean Park 3 – The Crown · Căn hộ".
    - nhieu-can: dropdown lists 3 units (1406 · S1.02, 1206 · S1.03, 0801 · [MAU] Toà E1).
    - da-co-tin: red field with the message "S1.02-1406 đã có tin đang mở." and a "Mở hồ sơ" link.
    - khong-thay: "Danh mục chưa có căn KHONG-CO-..." and the action "Tạo căn tay".
    - gan-dung: "Có phải căn này?", "0904 · S1.01 · The Sapphire 1", "Không phải — tạo căn tay".
    - lan-truoc: "Các lần chào: Ngừng hẳn · 15/11/2026 · 3,5 tỷ" and a ticked "Lấy lại thông tin lần chào trước".
    - can-tay: editable "Toà của sàn" and "Căn" fields, and "950tr" in the price field, with the header showing 950 triệu.
    - dang-luu: all fields greyed and the button reads "Đang lưu...".
    - loi: red text "Chưa lưu được — máy chủ báo lỗi. Chữ đã gõ còn nguyên; bấm «Thử lại»." with a "Thử lại" button.
    - can-mang: 1440 has an orange banner "Mất kết nối mạng..." and red "Cần mạng để thêm căn". At 360 only the red line is visible; no banner shows in that frame.
    - bo-nhap: a dialog "Bỏ bản nháp này?" with "Bỏ bản nháp" (red) and "Ở lại" over a blurred background. At 1440 the buttons sit side by side; at 360 they are stacked.
    - gan-can-chon: a dialog "Gắn sang căn khác" with "Mã căn S1.02-1006" and "Thôi" / "Gắn sang căn khác" buttons.
    - gan-can-tu-choi: the same dialog with a red field and the text "1406 đã có tin đang mở."
    No frame contradicts the Expected line, so the assertion passes: every state shows its text at 1440 and 360, 30/30 frames, and at 360 the draft opens full screen.
  network_observed: n-a (driver)
  output: |
    Step 3: opened and looked at all 30 files.
    Frames: E12-step1.png is a copy of them-can-trong-1440.png. The 30 files are _acceptance/them-can/evidence/ui/them-can-<state>-<1440|360>.png.
    Network: the driver is a Playwright spec, so it cannot read network or console. E12-network.txt notes this.

- eval: E13
  run_id: minted-them-can-E13-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T00:17:16Z
  output: |
    1 passed (15.5s)
    __EXIT=0

- eval: E14
  run_id: minted-them-can-E14-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-07T00:17:16Z
  output: |
    __EXIT=0

- eval: E15
  run_id: minted-them-can-E15-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-07T00:17:16Z
  output: |
    35 tệp giao diện ngoài bản đồ
    __EXIT=0

- eval: E16
  run_id: minted-them-can-E16-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T00:17:16Z
  output: |
    __EXIT=0

- eval: E17
  run_id: r1-l16-1-20261207001716
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T00:17:16Z
  output: |
    __EXIT=0

- eval: E18
  run_id: r1-l17-1-20261207001716
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T00:17:16Z
  output: |
    1 passed (15.4s)
    __EXIT=0

- eval: E19
  run_id: minted-them-can-E19-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T00:17:16Z
  output: |
    1 passed (13.1s)
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-them-can-SUITE-make_check-r1
  exit_code: 2
  verified_at: 2026-12-07T00:17:16Z
  # Đỏ: 4 tệp test hỏng (8 test), gồm tools/proof_gate/proof-gate.test.ts "lưới xanh trên chính kho" (proof-gate báo 12 lỗi) và ca "thêm vòng implemented khai Bảng hàng mà thiếu chứng minh thì đỏ". Không gắn eval nào.

- cmd: npm run build
  run_id: minted-them-can-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-07T00:17:16Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-them-can-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 2
  verified_at: 2026-12-07T00:17:16Z
  # Đỏ: 15 ca hỏng, 1828 qua, 1629 bỏ qua. Ca hỏng thuộc khuon-tao-moi.spec.ts (Thêm căn ở đầu màn, Hỏi-2 save slot empty), may-giu-nut.spec.ts, them-can-ho-so.spec.ts (ten can 360), ho-so-can-khuon.spec.ts (E5 no action for the viewer). Không gắn eval nào.

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không-phân-biệt (xanh cả trên HEAD lẫn baseline, chứng minh harness chứ không phải tính năng): E14, E15. Cả hai là cổng thiết kế dùng chung (design floor, khuôn); coi là regression-guard có chủ ý, hoặc viết lại để khẳng định hành vi mới.

Lệnh suite đỏ không gắn eval: `make check` và `DATABASE_URL= make e2e` (xem mục Lệnh suite). Verdict REJECT đến từ hai lệnh này, không từ eval nào.

Baseline không đo:
- bash _acceptance/them-can/rang/chay.sh E1: bo qua baseline: tep _acceptance/them-can/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can/rang/chay.sh E2: bo qua baseline: tep _acceptance/them-can/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can/rang/chay.sh E3: bo qua baseline: tep _acceptance/them-can/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can/rang/chay.sh E4: bo qua baseline: tep _acceptance/them-can/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can/rang/chay.sh E5: bo qua baseline: tep _acceptance/them-can/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can/rang/chay.sh E6: bo qua baseline: tep _acceptance/them-can/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can/rang/chay.sh E7: bo qua baseline: tep _acceptance/them-can/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can/rang/chay.sh E8: bo qua baseline: tep _acceptance/them-can/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can/rang/chay.sh E9: bo qua baseline: tep _acceptance/them-can/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can/rang/chay.sh E10: bo qua baseline: tep _acceptance/them-can/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can/rang/chay.sh E11: bo qua baseline: tep _acceptance/them-can/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can/rang/chay.sh E13: bo qua baseline: tep _acceptance/them-can/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can/rang/chay.sh E16: bo qua baseline: tep _acceptance/them-can/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can/rang/chay.sh E17: bo qua baseline: tep _acceptance/them-can/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can/rang/chay.sh E18: bo qua baseline: tep _acceptance/them-can/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/them-can/rang/chay.sh E19: bo qua baseline: tep _acceptance/them-can/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: mọi eval E1 đến E19 xanh, nhưng hai lệnh suite `make check` (proof-gate và 3 tệp test khác đỏ) và `DATABASE_URL= make e2e` (15 ca đỏ) đỏ và không gắn eval nào. Verdict REJECT, trả về cho bước triển khai.
