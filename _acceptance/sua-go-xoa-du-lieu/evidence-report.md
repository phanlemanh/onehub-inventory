---
schema_version: 2
feature_slug: sua-go-xoa-du-lieu
verdict: REJECT
failed_evals: ["E15","E10U"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 16096b2da5b042e4e01c140cfbdf8dd3e5573cdf
human_signoff:
---

# Evidence Report: sua-go-xoa-du-lieu

Vòng 2. Hai eval hỏng: E15 (bộ e2e bốn khổ, hai bài 360 và 414 của màn Liên hệ đỏ) và E10U (hỏi bằng ảnh: hộp sửa chủ nhà không thấy «Thôi / Lưu», và chưa có khung tối nào chứa chữ đỏ). Lệnh hỏng gắn eval: `DATABASE_URL= make e2e` (E15) và `ui-check:E10U` (E10U). Không có lệnh hỏng nào không gắn eval.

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
| E10 | AC-10 | script | PASS |
| E10U | AC-10 | ui-check | FAIL |
| E11 | AC-10 | script | PASS (mang từ vòng 1) |
| E14 | AC-10 | script | PASS |
| E12 | AC-4 | script | PASS |
| E13 | AC-9 | script | PASS |
| E15 | AC-10 | script | FAIL |

## Evidence

- eval: E1
  run_id: minted-sua-go-xoa-du-lieu-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T05:05:09Z
  output: |
    gac-hydration: 0 canh bao

- eval: E2
  run_id: minted-sua-go-xoa-du-lieu-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T05:05:09Z
  output: |
    gac-hydration: 0 canh bao

- eval: E3
  run_id: minted-sua-go-xoa-du-lieu-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T05:05:09Z
  output: |
    (không in dòng nào ngoài mã thoát)

- eval: E4
  run_id: minted-sua-go-xoa-du-lieu-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T05:05:09Z
  output: |
    (không in dòng nào ngoài mã thoát)

- eval: E5
  run_id: minted-sua-go-xoa-du-lieu-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T05:05:09Z
  output: |
    gac-hydration: 0 canh bao

- eval: E6
  run_id: minted-sua-go-xoa-du-lieu-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T05:05:09Z
  output: |
    gac-hydration: 0 canh bao

- eval: E7
  run_id: minted-sua-go-xoa-du-lieu-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T05:05:09Z
  output: |
    gac-hydration: 0 canh bao

- eval: E8
  run_id: minted-sua-go-xoa-du-lieu-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T05:05:09Z
  output: |
    gac-hydration: 0 canh bao

- eval: E9
  run_id: minted-sua-go-xoa-du-lieu-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T05:05:09Z
  output: |
    (không in dòng nào ngoài mã thoát)

- eval: E10
  run_id: minted-sua-go-xoa-du-lieu-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T05:05:09Z
  output: |
    proof-gate: mọi màn đang mở đã chứng minh đúng lối

- eval: E10U
  run_id: 20261215050509
  exit_code: 1
  baseline: n-a
  verifier: ui-check (driver Playwright, khung lưu ở evidence/)
  verified_at: 2026-12-15T05:05:09Z
  screenshot: evidence/E10U-hop-xoa-ten-so-360.png
  observed: |
    hop-xoa-ten-so-360/1440: modal "Xoá tên và số theo yêu cầu?" with "[Tên] Người mua 02 · MAU (•••• ••• 042)", "Việc này không hoàn tác được.", call-notes reminder paragraph, date field "Ngày nhận yêu cầu" 15/12/2026, primary button "Xoá tên và số" and "Thôi" (stacked at 360, side by side at 1440). hop-xoa-ten-so-toi-360/1440: same modal in dark, text and buttons readable, no red text present. loi-ngay-360/1440: date 16/12/2026 focused, red message "Ngày nhận yêu cầu không được sau hôm nay." directly under the date field. menu-ho-so-mo-360/1440: record head "…" menu open with "Gắn sang căn khác", "Thêm căn khác", separator, "Xoá căn" in red last; head has no other delete button. hop-xoa-can-360/1440: "Bạn chắc muốn xoá căn?" with "0503 rời Bảng hàng; sàn vẫn ghi ai xoá và lúc nào.", buttons "Xoá căn" and "Thôi". chu-nha-da-xoa-360/1440: record 1301, owner section lists a live owner with masked phone and a row "Xoá theo yêu cầu · Chủ bán" with no number and no "Hiện số" button. hop-sua-chu-nha-360/1440: record 0902 owner section with an inline "Tên chủ nhà" input holding "[Tên] Chủ bán 13 · MAU", cut off at the bottom of the panel; no "Thôi" or "Lưu" visible, not shaped like the Contacts edit dialog.
  network_observed: n-a (driver)
  output: |
    Lần chạy đầu với đúng lệnh chữ thoát mã 1 (2 bài hỏng): trang chuyển sang form đăng nhập vì shell có DATABASE_URL từ .env.local nên không phải sàn mẫu. Chạy lại với DATABASE_URL trống: 2 passed, 2 skipped (414 và 1024 bỏ qua theo thiết kế), gac-hydration 0 cảnh báo, gac-bien-dich 0 dòng.
    14 khung E10U-<trạng thái>-<360|1440>.png lưu ở .acceptance-runs/sua-go-xoa-du-lieu/e10u và chép sang _acceptance/sua-go-xoa-du-lieu/evidence/.
    Trả lời có/không: 1 CÓ; 2 CÓ; 3 CÓ; 4 CÓ; 5 CÓ; 6 CÓ; 7 CÓ; 8 CÓ.
    9 KHÔNG: hop-sua-chu-nha-360 và -1440 chỉ thấy ô «Tên chủ nhà» nội dòng ở đáy panel đã cuộn; không thấy «Thôi» hay «Lưu», và không phải hộp thoại như hộp sửa Liên hệ.
    10 MỘT PHẦN: khung tối đọc được thân, chữ phụ và nút, nhưng không khung tối nào có chữ đỏ (lỗi ngày và mục «Xoá căn» chỉ có ở khung sáng) nên phần đỏ-trên-tối chưa xác nhận được.
    11 CÓ ở mọi khung, trừ hop-sua-chu-nha-360 và -1440 bị cắt ở mép dưới panel. Tiêu đề 360 bị rút bằng dấu chấm lửng nguyên từ, không cắt giữa từ.
    Kết luận: hỏng ở điểm 9, điểm 10 chưa đủ. Không ghi là đạt.

- eval: E11
  run_id: minted-sua-go-xoa-du-lieu-E11-r1
  exit_code: 0
  verifier: config:executors.design.khuon
  verified_at: 2026-12-15T02:24:21Z
  carried_from_round: 1
  # carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E14
  run_id: minted-sua-go-xoa-du-lieu-E14-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-15T05:05:09Z
  output: |
    28 tệp giao diện ngoài bản đồ

- eval: E12
  run_id: minted-sua-go-xoa-du-lieu-E12-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T05:05:09Z
  output: |
    (không in dòng nào ngoài mã thoát)

- eval: E13
  run_id: minted-sua-go-xoa-du-lieu-E13-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T05:05:09Z
  output: |
    (không in dòng nào ngoài mã thoát)

- eval: E15
  run_id: minted-sua-go-xoa-du-lieu-E15-r2
  exit_code: 2
  baseline: red
  verifier: không có nguồn
  verified_at: 2026-12-15T05:05:09Z
  output: |
    Lệnh: DATABASE_URL= make e2e. Kết quả: 2 failed, 2562 skipped, 2340 passed (29.6m).
    Hai bài đỏ: [360] và [414] tests/e2e/lien-he.spec.ts:770 «bốn khổ, bảng trạng thái — hộp: the «…» menu, merge, still an owner».
    Lỗi ở targetsHold (lien-he.spec.ts:167): danh sách nút dưới 44 px khác danh sách ghim SHARED_SHORT; dư mục «dropdown-menu-item «Xoá tên và số» 28px».
    gac-hydration: 0 canh bao; gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai.

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-sua-go-xoa-du-lieu-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-15T05:05:09Z

- cmd: npm run build
  run_id: minted-sua-go-xoa-du-lieu-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-15T05:05:09Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không-phân-biệt (xanh cả trên HEAD lẫn baseline): E14 (lệnh `design-floor-khuon.mjs --kiem --root .`). Là regression-guard có chủ ý của nhóm luoi, không phải bằng chứng của tính năng.

### Baseline khong do

- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E1: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E2: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E3: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E4: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E5: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E6: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E7: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E8: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E9: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E10: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E12: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E13: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval nhiều lần chạy đều đồng đều (không eval nào có runs lớn hơn 1).

## Iterations

Round 1: các lỗi ngoài hợp đồng của vòng 1 đã được sửa riêng (xem commit baef371fd); E11 đạt ở vòng này và được mang sang vòng 2.
Round 2: E15, E10U failed — E15: hai bài 360 và 414 của màn Liên hệ đỏ vì mục «Xoá tên và số» cao 28 px lọt danh sách nút dưới 44 px; E10U: hộp sửa chủ nhà không có «Thôi / Lưu» nhìn thấy và khung tối chưa chứa chữ đỏ. Returned to implementation.
