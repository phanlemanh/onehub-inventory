---
schema_version: 2
feature_slug: them-can
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 2cbf62223eee5cedb96c75c98e4a5acb80947f09
human_signoff:
---

# Evidence Report: them-can

Round 2. REJECT vì lệnh suite `DATABASE_URL= make e2e` đỏ (5 ca trong tests/e2e/may-giu-nut.spec.ts), lệnh này không gắn eval nào; và còn một finding trong hợp đồng (AC-8) ở review-findings.md. Cả 19 eval của hợp đồng đều đạt.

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
  run_id: r2-l1-1-20261207024802
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T02:48:02Z
  output: |
    (không có dòng tóm tắt; lệnh kết thúc sạch)

- eval: E2
  run_id: r2-l2-1-20261207024802
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T02:48:02Z
  output: |
    1 passed (43.6s)

- eval: E3
  run_id: r2-l3-1-20261207024802
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T02:48:02Z
  output: |
    (không có dòng tóm tắt; lệnh kết thúc sạch)

- eval: E4
  run_id: minted-them-can-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T02:48:02Z
  output: |
    (không có dòng tóm tắt; lệnh kết thúc sạch)

- eval: E5
  run_id: r2-l5-1-20261207024802
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T02:48:02Z
  output: |
    1 passed (18.5s)

- eval: E6
  run_id: bv5u6gyre
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T02:48:02Z
  output: |
    (không có dòng tóm tắt; lệnh kết thúc sạch)

- eval: E7
  run_id: minted-them-can-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T02:48:02Z
  output: |
    1 passed (39.8s)

- eval: E8
  run_id: r2-l8-1-20261207024802
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T02:48:02Z
  output: |
    cach-ly: 48 ca đạt, vai quy_hang_app, nối bằng quy_hang_login

- eval: E9
  run_id: minted-them-can-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T02:48:02Z
  output: |
    1 passed (31.6s)

- eval: E10
  run_id: r2-l10-1-20261207024802
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T02:48:02Z
  output: |
    1 passed (15.8s)

- eval: E11
  run_id: bdc3b90xg
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T02:48:02Z
  output: |
    2 passed (24.3s)

- eval: E12
  run_id: minted-them-can-E12-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-07T02:48:02Z
  screenshot: evidence/E12-step1.png
  observed: |
    All 30 frames were opened and read.
    trong: "Căn mới / Bản nháp" panel, an empty "Mã căn" field with a greyed S1.05-1260 hint, "Lần chào đang mở" with the agent [Tên] ListAgent 1 and "Giá chào 4,65 tỷ / Không bắt buộc", and a "Lưu căn" button.
    dang-tim: Mã căn "C1-1306" with a dropdown reading "Đang tìm...".
    mot-can: The unit is filled in (Vinhomes Ocean Park 3 – The Crown · Căn hộ; Toà [MAU] Toà C1, Tầng 13, Diện tích 110,4 m², Loại hình Căn hộ).
    nhieu-can: Dropdown with 3 candidates (1406 · S1.02 · The Sapphire 1; 1206 · S1.03; 0801 · [MAU] Toà E1 · Vinhomes Ocean Park 2).
    da-co-tin: Red field with the message "S1.02-1406 đã có tin đang mở." and a link "Mở hồ sơ".
    khong-thay: Dropdown "Danh mục chưa có căn KHONG-CO-… / Tạo căn tay".
    gan-dung: Dropdown "Có phải căn này? 0904 · S1.01 · The Sapphire 1 / Không phải — tạo căn tay".
    lan-truoc: Section "Các lần chào" with "Ngừng hẳn · 15/11/2026 · 3,5 tỷ" and a ticked "Lấy lại thông tin lần chào trước"; price 3,5 tỷ.
    can-tay: Free fields Mã căn, Toà "Toà của sàn", Căn, and Giá chào "950tr"; the header shows "950 triệu".
    dang-luu: All fields greyed out and the button reads "Đang lưu...".
    loi: Red text "Chưa lưu được — máy chủ báo lỗi. Chữ đã gõ còn nguyên; bấm «Thử lại»." with a "Thử lại" button.
    can-mang: Orange banner "Mất kết nối mạng..." (1440) and red text "Cần mạng để thêm căn" under the price field.
    bo-nhap: Blurred background with the dialog "Bỏ bản nháp này? Chữ bạn vừa gõ chưa được lưu; bỏ thì mất, ở lại thì còn nguyên." and the buttons "Bỏ bản nháp" and "Ở lại".
    gan-can-chon: Dialog "Gắn sang căn khác" ("Tin này đang ở căn 1303...") with Mã căn S1.02-1006 and the buttons "Thôi" and "Gắn sang căn khác".
    gan-can-tu-choi: The same dialog with a red field and "1406 đã có tin đang mở."
    At 360 the same texts show, and the draft opens full-screen as a single column; the dialogs stack their buttons vertically. No state contradicts the Expected line.
  network_observed: n-a (driver)
  output: |
    Step3: opened all 30 PNGs.
    Assertions: 30/30 files non-empty PASS; each state shows its text at 1440 and 360 PASS; at 360 the draft fills the whole screen (no table or sidebar visible) PASS; at 1440 it is a right-hand panel over the table PASS.
    Extra frame copy: E12-step1.png (copy of trong-1440), E12-network.txt (n-a (driver)).

- eval: E13
  run_id: r2-l12-1-20261207024802
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T02:48:02Z
  output: |
    1 passed (26.4s)

- eval: E14
  run_id: minted-them-can-E14-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-07T02:48:02Z
  output: |
    (không có dòng tóm tắt; lệnh kết thúc sạch)

- eval: E15
  run_id: minted-them-can-E15-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-07T02:48:02Z
  output: |
    35 tệp giao diện ngoài bản đồ

- eval: E16
  run_id: minted-them-can-E16-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T02:48:02Z
  output: |
    (không có dòng tóm tắt; lệnh kết thúc sạch)

- eval: E17
  run_id: r2-l16-1-20261207024802
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T02:48:02Z
  output: |
    (không có dòng tóm tắt; lệnh kết thúc sạch)

- eval: E18
  run_id: minted-them-can-E18-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T02:48:02Z
  output: |
    1 passed (29.5s)

- eval: E19
  run_id: r2-l18-1-20261207024802
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T02:48:02Z
  output: |
    1 passed (8.1s)

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-them-can-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-07T02:48:02Z

- cmd: npm run build
  run_id: minted-them-can-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-07T02:48:02Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-them-can-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 2
  verified_at: 2026-12-07T02:48:02Z
  output: |
    5 ca đỏ, 1838 đạt, 1629 bỏ qua (19.0m). Tất cả nằm trong tests/e2e/may-giu-nut.spec.ts:
    - [360] và [414], dòng 98, inventory × ListAgent và inventory × TeamLead (4 ca).
    - [1440] dòng 182, ca phá trên trang thật «pha: ten 'Close', hai nut chinh o dau man». Dòng 208 đòi thông điệp khớp /^hai nut chinh: /, nhưng chỉ nhận được các thông điệp «ngoai cho: ...» và «chu tieng Anh: Close».
    gac-hydration: 0 cảnh báo; gac-bien-dich: 0 dòng biên dịch, 0 dòng tải lại trong pha bài.

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh trên cả HEAD lẫn baseline, chứng minh harness chứ không phải tính năng):
- E14: `design-floor-s4.mjs`, cổng sàn thiết kế; xanh cả hai phía. Cần xác nhận đây là regression-guard có chủ ý hoặc viết lại để khẳng định hành vi mới.
- E15: `design-floor-khuon.mjs --kiem`, bước chấm khuôn; xanh cả hai phía. Cùng yêu cầu như E14.

Lệnh fail không gắn eval: `DATABASE_URL= make e2e` (5 ca ở tests/e2e/may-giu-nut.spec.ts, xem khối suite). Đây là lý do REJECT của vòng này, cùng finding AC-8 trong review-findings.md.

Baseline khong do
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

Round 1: REJECT — suite và finding trong hợp đồng chưa đạt. Returned to implementation (commit 2cbf6222 sửa các finding vòng 1).
Round 2: REJECT — mọi eval đạt, nhưng lệnh suite `DATABASE_URL= make e2e` đỏ ở 5 ca của tests/e2e/may-giu-nut.spec.ts và còn finding AC-8 (gắn sang căn khác từ căn chờ đã khớp bị chặn ở giao diện). Returned to implementation.
