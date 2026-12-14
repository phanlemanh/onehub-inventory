---
schema_version: 2
feature_slug: khoa-nguoi-ban-giao
verdict: REJECT
failed_evals: ["E6","E9"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 279c2ceb2eff7f8c37cc32edce025128fb81d1f1
human_signoff:
---

# Evidence Report: khoa-nguoi-ban-giao

Bo test khong chay: eval do E6, E9 (make check, npm run build, DATABASE_URL= make e2e).

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-1 | script | PASS |
| E3 | AC-2 | script | PASS (mang từ vòng 3) |
| E4 | AC-3 | script | PASS (mang từ vòng 3) |
| E5 | AC-4 | script | PASS |
| E6 | AC-4 | script | REJECT |
| E7 | AC-5 | script | PASS |
| E7b | AC-5 | script | PASS |
| E8 | AC-6 | script | PASS |
| E9 | AC-6 | script | REJECT |
| E10 | AC-7 | script | PASS |
| E10b | AC-7 | script | PASS |
| E11 | AC-8 | script | PASS |
| E12 | AC-8 | script | PASS |
| E13 | AC-9 | script | PASS |
| E14 | AC-10 | script | PASS |
| E15 | AC-6 | ui-check | PASS |
| E16 | AC-6 | script | PASS |
| E17 | AC-6 | script | PASS |
| E18 | AC-6 | script | PASS |
| E19 | AC-10 | script | PASS (mang từ vòng 3) |

## Evidence

- eval: E1
  run_id: minted-khoa-nguoi-ban-giao-E1-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T09:44:51Z
  output: |
    chay.sh E1 ket thuc dat.

- eval: E2
  run_id: minted-khoa-nguoi-ban-giao-E2-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T09:44:51Z
  output: |
    gac-hydration: 0 canh bao

- eval: E3
  run_id: minted-khoa-nguoi-ban-giao-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T06:38:53Z
  carried_from_round: 3
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E4
  run_id: minted-khoa-nguoi-ban-giao-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T06:38:53Z
  carried_from_round: 3
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-khoa-nguoi-ban-giao-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T09:44:51Z
  output: |
    chay.sh E5 ket thuc dat.

- eval: E6
  run_id: minted-khoa-nguoi-ban-giao-E6-r4
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T09:44:51Z
  output: |
    khoa-ban-giao.spec.ts: 10 passed, 2 skipped (ca loi-khoa-tren-hop va nut-theo-vai xanh).
    may-giu-nut.spec.ts (nut CompanyAdmin): 4 khổ + dang nhap xanh, 5 passed.
    Teardown bao loi: the signed-in suite wrote into _acceptance/ (22 files),
    canh-ho-so.ts:75. Cac tep anh trong _acceptance/khoa-nguoi-ban-giao/evidence/ bi bo chay ghi de.

- eval: E7
  run_id: minted-khoa-nguoi-ban-giao-E7-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T09:44:51Z
  output: |
    chay.sh E7 ket thuc dat.

- eval: E7b
  run_id: minted-khoa-nguoi-ban-giao-E7b-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T09:44:51Z
  output: |
    gac-hydration: 0 canh bao

- eval: E8
  run_id: minted-khoa-nguoi-ban-giao-E8-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T09:44:51Z
  output: |
    chay.sh E8 ket thuc dat.

- eval: E9
  run_id: minted-khoa-nguoi-ban-giao-E9-r4
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T09:44:51Z
  output: |
    khoa-ban-giao.spec.ts: 10 passed, 2 skipped (51.4s).
    may-giu-nut.spec.ts (hai hop Ban giao): 4 khổ + dang nhap xanh, 5 passed.
    Teardown bao loi: the signed-in suite wrote into _acceptance/ (20 files),
    canh-ho-so.ts:75. Cac tep anh trong _acceptance/khoa-nguoi-ban-giao/evidence/ bi bo chay ghi de.

- eval: E10
  run_id: minted-khoa-nguoi-ban-giao-E10-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T09:44:51Z
  output: |
    chay.sh E10 ket thuc dat.

- eval: E10b
  run_id: minted-khoa-nguoi-ban-giao-E10b-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T09:44:51Z
  output: |
    gac-hydration: 0 canh bao

- eval: E11
  run_id: minted-khoa-nguoi-ban-giao-E11-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T09:44:51Z
  output: |
    chay.sh E11 ket thuc dat.

- eval: E12
  run_id: minted-khoa-nguoi-ban-giao-E12-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T09:44:51Z
  output: |
    gac-hydration: 0 canh bao

- eval: E13
  run_id: minted-khoa-nguoi-ban-giao-E13-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T09:44:51Z
  output: |
    chay.sh E13 ket thuc dat.

- eval: E14
  run_id: minted-khoa-nguoi-ban-giao-E14-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T09:44:51Z
  output: |
    chay.sh E14 ket thuc dat.

- eval: E15
  run_id: minted-khoa-nguoi-ban-giao-E15-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-14T09:44:51Z
  screenshot: evidence/E15-step1.png
  observed: |
    Opened and read: step1, 2, 3, 9, 10, 11, 17, 18, the 1440 and 360 Ban giao list frames (step20, step21), the 1440 dark Ban giao list, and members-1440 and members-360 (step19).
    Step1 (khoa 1440 sang): the lock dialog "Khoa . [Ten] LA" has three bullets and the buttons "Thoi" and "Khoa". The members list behind it is blurred, and the row with "Mo khoa" is visible at the end of its row.
    Step2 (khoa 1440 toi): the same dialog on a dark surface, text and buttons readable.
    Step3 (khoa 360 sang): the dialog is full width with a stacked "Khoa" / "Thoi" button pair. The row behind has its main part on its own line and the tags and buttons on the next line. No horizontal overflow.
    Step9 (ban giao 1440 sang): the dialog "Ban giao . [Ten] LA" has two selects (Nguoi nhan can = [Ten] LC with the hint "Chi Dau chu dang lam", and Nguoi nhan khach = [Ten] BA), the preview "Se chuyen 3 can cho [Ten] LC va 4 khach cho [Ten] BA." and the "Thoi" and "Ban giao" buttons. Behind it the framed list has 2 rows and a "Ban giao" control at the end of each row.
    Step10 (toi): the same, readable on dark.
    Step11 (360 sang): the dialog has two selects, the preview line and a stacked "Ban giao" / "Thoi" pair, with no overflow.
    Step17 (empty 1440): the frame is titled "Ban giao" with the count line "Khong ai dang cho", and the state "Khong ai dang cho ban giao / Nguoi bi khoa ma con giu can hay khach se hien o day." sits inside the mold's frame.
    Step18 (no-permission 360): the "Khong du quyen" title, an explanation, and a blue "Ve trang dau" button.
    Step19 (members 1440): the same framed list with title "Thanh vien", count "4 nguoi trong san", one row per person, a "Da khoa" tag in the same style as the "Dau chu" tag, and "Doi vai" and "Mo khoa" at the end of the row.
    Step20 and step 21 (ban giao list 1440 and 360 sang): the title and count line, the avatar, the name and a small line ("Da ban giao cho [Ten] LC, [Ten] BA . 13:40 14/12/2026" or "1 can"). The "Da khoa" tag matches the style of the role tags, with "Hoan tac ban giao" and "Ban giao" at the end of the row. At 360 the main part is on its own line with the tag and button on the next line, and the long line is cut with an ellipsis.
    Overall this matches the Expected. The "Da khoa" row is not legible in the khoa dialog frames because of the blur behind the dialog, and the 360 dialog frames show a slightly unrendered strip at the bottom.
  network_observed: n-a (driver)

- eval: E16
  run_id: minted-khoa-nguoi-ban-giao-E16-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T09:44:51Z
  output: |
    gac-hydration: 0 canh bao

- eval: E17
  run_id: minted-khoa-nguoi-ban-giao-E17-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-14T09:44:51Z
  output: |
    18 tệp giao diện ngoài bản đồ

- eval: E18
  run_id: minted-khoa-nguoi-ban-giao-E18-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.floor
  verified_at: 2026-12-14T09:44:51Z
  output: |
    design-floor-s4 ket thuc dat, khong dong hex tho.

- eval: E19
  run_id: minted-khoa-nguoi-ban-giao-E19-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T06:38:53Z
  carried_from_round: 3
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay.

Eval khong-phan-biet (pass tren ca HEAD lan baseline): E17, E18. Hai eval nay la cong cu kiem khuon va san thiet ke; nen xac nhan day la regression-guard co chu y hoac viet lai de assert hanh vi moi.

Nguyen nhan hai eval do:
- E6 va E9: moi eval chay xong cac bai Playwright (khoa-ban-giao.spec.ts va may-giu-nut.spec.ts đều xanh) nhung teardown của bộ đăng nhập (tests/e2e-db/canh-ho-so.ts:75) bao loi vi bo chay ghi de cac tep anh trong _acceptance/khoa-nguoi-ban-giao/evidence/ (22 tep o E6, 20 tep o E9). Canh ho so coi day la ghi vao thu muc _acceptance, nen lenh ket thuc khong dat. Day la loi o hang rao ghi anh cua bo chay, chua ro la loi san pham; can mot nguoi xem tep nao bi ghi de va ai duoc ghi.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: baseline được đo; chi tiết vòng này không có trong đầu vào của round 3.
Round 2: E15 bị từ chối vì cột của màn Thành viên và Bàn giao lệch hàng cạnh dòng đã khoá; sửa ở commit 1f1eafecd, vẽ lại ảnh ở 37cca0a7c, thêm chặn bàn giao rỗng ở máy chủ (0a0ee93ec, f7bf45a11).
Round 3: toàn bộ 21 eval và 3 lệnh suite đạt trên commit 37cca0a7c9dc37fa70b7ab0d7c0aa2a18d472975.
Round 4: E6, E9 không đạt — các ca Playwright xanh nhưng teardown của bộ đăng nhập báo bộ chạy ghi vào _acceptance/ (canh-ho-so.ts:75); bộ test suite không chạy vì eval đỏ. Trả về cho bước sửa.
