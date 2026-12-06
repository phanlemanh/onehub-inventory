---
schema_version: 2
feature_slug: chuan-hoa-he-design-2
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 70dfa8c8e8ab327f20e792191f7f5334472df084
human_signoff:
---

# Evidence Report: chuan-hoa-he-design-2

Round 5. Nội dung này thay toàn bộ round cũ; lịch sử round nằm ở mục Iterations.

Lý do REJECT: lệnh suite `DATABASE_URL= make e2e` thoát mã 2, không gắn eval nào (không có eval nào khai lệnh này làm ref). Hai bài của tests/e2e/chuan-hoa-mo-can.spec.ts, «AC-6 · open row is tinted and the selection follows» (ở 1024 và 1440), báo lỗi «no tinted row while the record is open: after Sau». Không có eval nào bị đánh trượt, nên `failed_evals` để trống.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS (mang từ vòng 4) |
| E2 | AC-2 | script | PASS (mang từ vòng 4) |
| E3 | AC-3 | script | PASS (mang từ vòng 4) |
| E4 | AC-3 | script | PASS (mang từ vòng 4) |
| E5 | AC-4 | script | PASS (mang từ vòng 4) |
| E6 | AC-5 | script | PASS (mang từ vòng 4) |
| E7 | AC-6 | script | PASS (mang từ vòng 4) |
| E8 | AC-7 | script | PASS (mang từ vòng 2) |
| E9 | AC-7 | ui-check | PASS (mang từ vòng 4) |
| E10 | AC-8 | script | PASS (mang từ vòng 4) |
| E11 | AC-8 | test | PASS (mang từ vòng 3) |
| E12 | AC-9 | script | PASS (mang từ vòng 1) |
| E13 | AC-10 | script | PASS |
| E14 | AC-1 | ui-check | PASS (mang từ vòng 4) |
| E15 | AC-1 | script | PASS (mang từ vòng 3) |
| E16 | AC-4 | script | PASS (mang từ vòng 3) |
| E17 | AC-9 | script | PASS (mang từ vòng 1) |
| E18 | AC-10 | script | PASS (mang từ vòng 3) |
| E19 | AC-10 | script | PASS (mang từ vòng 1) |

## Evidence

- eval: E13
  run_id: minted-chuan-hoa-he-design-2-E13-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T23:32:01Z
  output: |
    2 passed (13.4s)

- eval: E1
  run_id: minted-chuan-hoa-he-design-2-E1-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T23:10:21Z
  carried_from_round: 4
  output: |
    carry-forward tu round 4 — delta khong cham paths cua eval

- eval: E2
  run_id: minted-chuan-hoa-he-design-2-E2-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T23:10:21Z
  carried_from_round: 4
  output: |
    carry-forward tu round 4 — delta khong cham paths cua eval

- eval: E3
  run_id: minted-chuan-hoa-he-design-2-E3-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T23:10:21Z
  carried_from_round: 4
  output: |
    carry-forward tu round 4 — delta khong cham paths cua eval

- eval: E4
  run_id: minted-chuan-hoa-he-design-2-E4-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  verified_at: 2026-12-05T23:10:21Z
  carried_from_round: 4
  output: |
    carry-forward tu round 4 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-chuan-hoa-he-design-2-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T23:10:21Z
  carried_from_round: 4
  output: |
    carry-forward tu round 4 — delta khong cham paths cua eval

- eval: E6
  run_id: minted-chuan-hoa-he-design-2-E6-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T23:10:21Z
  carried_from_round: 4
  output: |
    carry-forward tu round 4 — delta khong cham paths cua eval

- eval: E7
  run_id: minted-chuan-hoa-he-design-2-E7-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T23:10:21Z
  carried_from_round: 4
  output: |
    carry-forward tu round 4 — delta khong cham paths cua eval

- eval: E8
  run_id: minted-chuan-hoa-he-design-2-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T03:47:43Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E9
  run_id: minted-chuan-hoa-he-design-2-E9-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-05T23:10:21Z
  carried_from_round: 4
  screenshot: evidence/E9-step1.png
  observed: |
    mo-0: grid at 1440 light, 1101 row selected, no panel. mo-1: panel at the right edge (left edge x≈923), see-through, with grid text and row lines showing through its body, its content ghosted; panel is slightly right of the final position. mo-2: panel fully opaque at x≈921, final. sau-0: panel frame (title 1202 · S1.01, nav icons, bottom button 'Hỏi đầu chủ' 04) stays still, body empty, grid row 1202 already highlighted. sau-1: same frame, body partly faded in (labels and values in gray), row 1202 highlighted, the frame has not moved. sau-2: body fully dark, complete. mo-360-0: phone list, no panel. mo-360-1: panel covers full width, semi-transparent with the list ghosting through, no sideways offset. pha/mo-khong-chuyen-dong-1.png: opaque final panel at x≈921, no ghosting, no mid-way fade; it is clearly different from mo-1.
  network_observed: n-a (driver)
  note: carry-forward tu round 4 — delta khong cham paths cua eval (khung của lượt gốc)

- eval: E10
  run_id: minted-chuan-hoa-he-design-2-E10-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T23:10:21Z
  carried_from_round: 4
  output: |
    carry-forward tu round 4 — delta khong cham paths cua eval

- eval: E11
  run_id: minted-chuan-hoa-he-design-2-E11-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.lop_rieng_unit
  verified_at: 2026-12-05T15:31:05Z
  carried_from_round: 3
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E12
  run_id: minted-chuan-hoa-he-design-2-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T03:01:08Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E14
  run_id: minted-chuan-hoa-he-design-2-E14-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-05T23:10:21Z
  carried_from_round: 4
  screenshot: evidence/E14-step1.png
  observed: |
    Step1 sau ro-dong: hang 3 (1202) dang re hien icon mo thay cho so thu tu o cot #, cac hang khac van hien so; truoc: hang 3 van hien so 3, khong icon. Step2 sau ngan-theo-dong: ngan 1101 · S1.01 mo, dung mot dong (hang 2) to xanh co icon o cot #; truoc: o 1101 duoc chon nhung ngan van hien 0905, khong dong nao to. Step3 sau ghim: ngan ghim 1101, hang 2 to va icon; truoc: ngan 1101 ghim nhung hang 2 khong to. Step4 sau toi 1024: nen toi, ngan 1101, hang 2 to voi icon; truoc: hang 2 chi hien so 2. Step5 sau tuy-chinh: khung sua xanh noi tren o Huong ban cong; truoc: khong co khung sua, chi o Loai so duoc chon. Step6 sau thanh-vien sang: nhan vai (Dau chu, Dau khach, Quan tri san, Truong nhom) nen xam chu den; truoc: nhan xanh duong. Step7 sau thanh-vien toi: nhan xam trung tinh tren nen toi; truoc: nhan xanh/tim. Step8 sau goi-y: tooltip den Bam Enter de doi o nay hien canh but chi o 2,71 ty, hang 2 co icon o cot #; truoc: chi co but chi, khong chu goi y, khong icon. Khop Expected.
  network_observed: n-a (driver)
  note: carry-forward tu round 4 — delta khong cham paths cua eval (khung của lượt gốc)

- eval: E15
  run_id: minted-chuan-hoa-he-design-2-E15-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-05T15:31:05Z
  carried_from_round: 3
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E16
  run_id: minted-chuan-hoa-he-design-2-E16-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-05T15:31:05Z
  carried_from_round: 3
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E17
  run_id: minted-chuan-hoa-he-design-2-E17-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-05T03:01:08Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E18
  run_id: minted-chuan-hoa-he-design-2-E18-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-05T15:31:05Z
  carried_from_round: 3
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E19
  run_id: minted-chuan-hoa-he-design-2-E19-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-05T03:01:08Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-chuan-hoa-he-design-2-SUITE-make_check-r5
  exit_code: 0
  verified_at: 2026-12-05T23:32:01Z

- cmd: npm run build
  run_id: minted-chuan-hoa-he-design-2-SUITE-build-r5
  exit_code: 0
  verified_at: 2026-12-05T23:32:01Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-chuan-hoa-he-design-2-SUITE-DATABASE_URL_make_e2e-r5
  exit_code: 2
  verified_at: 2026-12-05T23:32:01Z
  note: lệnh suite không gắn eval nào. 2 bài đỏ, cùng một bài ở hai khổ (1024 và 1440): tests/e2e/chuan-hoa-mo-can.spec.ts dòng 640 «AC-6 · open row is tinted and the selection follows», lỗi «no tinted row while the record is open: after Sau» tại checkTint (dòng 632, gọi ở dòng 653). 1806 bài xanh, 1604 bài bỏ qua. Nội dung này trùng phạm vi của E7 (AC-6, carry-forward từ round 4), nên E7 cần được chạy lại ở vòng sau.

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 3 — baseline khong do lai round nay

Eval không-phân-biệt (pass trên cả HEAD lẫn baseline, chứng minh harness chứ không phải feature; nên viết lại để assert hành vi mới hoặc xác nhận là regression-guard có chủ ý): E15, E16, E18 (cùng lệnh khuôn: design-floor-khuon.mjs --kiem --root .).

Baseline không đo lại ở round này: field baseline của từng eval ghi n-a.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E13 nằm trong round gốc (E12, E17, E19 chốt ở round này) — xem run-log.
Round 2: E13 đỏ, E8 chốt ở round này — xem run-log.
Round 3: E11, E15, E16, E18 chốt; E13 xanh.
Round 4: E1-E7, E9, E10, E14 chốt.
Round 5: E13 xanh; make check và npm run build xanh; lệnh suite e2e đỏ ở 2 bài AC-6 (1024 và 1440), không gắn eval. Trả về implementation.
