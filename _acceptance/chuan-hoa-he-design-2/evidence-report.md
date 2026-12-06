---
schema_version: 2
feature_slug: chuan-hoa-he-design-2
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 77a10b89f6e3821c137b915de975866cd8a0b147
human_signoff:
---

# Evidence Report: chuan-hoa-he-design-2

Round 6. Nội dung này thay trọn round cũ; lịch sử các round nằm ở mục Iterations. Mọi eval của feature đều xanh, nhưng lệnh suite `DATABASE_URL= make e2e` không gắn eval nào đã dừng với mã lỗi khác 0 (4 ca đỏ trong `tests/e2e/khuon-tao-moi.spec.ts`), nên round này bị từ chối.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-3 | script | PASS |
| E5 | AC-4 | script | PASS |
| E6 | AC-5 | script | PASS |
| E7 | AC-6 | script | PASS |
| E8 | AC-7 | script | PASS (mang từ vòng 2) |
| E9 | AC-7 | ui-check | PASS |
| E10 | AC-8 | script | PASS (mang từ vòng 4) |
| E11 | AC-8 | test | PASS (mang từ vòng 3) |
| E12 | AC-9 | script | PASS (mang từ vòng 1) |
| E13 | AC-10 | script | PASS |
| E14 | AC-1 | ui-check | PASS |
| E15 | AC-1 | script | PASS (mang từ vòng 3) |
| E16 | AC-4 | script | PASS (mang từ vòng 3) |
| E17 | AC-9 | script | PASS (mang từ vòng 1) |
| E18 | AC-10 | script | PASS (mang từ vòng 3) |
| E19 | AC-10 | script | PASS (mang từ vòng 1) |

Lệnh suite không gắn eval và đã dừng với mã lỗi: `DATABASE_URL= make e2e` (xem mục Lệnh suite). Bốn ca đỏ: T2 ô rộng bằng cột giá trị (ở 1024 và 1440), «ô mã căn có gợi ý» ở 1440 (danh sách gợi ý nổi ngoài thân ngăn, dưới tiêu đề nhóm), T5 gợi ý là lớp nổi bám ô (chiều đỏ, ở 1440). Không ca nào thuộc eval khai của hợp đồng này; nguồn lỗi nằm ở bộ khuôn tạo mới (khuon-tao-moi), cần người xem ở Gate 2 xem có thuộc phạm vi của hàng này hay không.

## Evidence

- eval: E1
  run_id: minted-chuan-hoa-he-design-2-E1-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-06T00:13:40Z
  output: |
    5 passed (35.0s)

- eval: E2
  run_id: minted-chuan-hoa-he-design-2-E2-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-06T00:13:40Z
  output: |
    1 passed (18.2s)

- eval: E3
  run_id: minted-chuan-hoa-he-design-2-E3-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-06T00:13:40Z
  output: |
    8 passed (22.8s)

- eval: E4
  run_id: minted-chuan-hoa-he-design-2-E4-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  verified_at: 2026-12-06T00:13:40Z
  output: |
    gac-hydration: 0 canh bao

- eval: E5
  run_id: minted-chuan-hoa-he-design-2-E5-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-06T00:13:40Z
  output: |
    6 passed (40.1s)

- eval: E6
  run_id: minted-chuan-hoa-he-design-2-E6-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-06T00:13:40Z
  output: |
    4 passed (30.9s)

- eval: E7
  run_id: minted-chuan-hoa-he-design-2-E7-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-06T00:13:40Z
  output: |
    6 passed (22.8s)

- eval: E8
  run_id: minted-chuan-hoa-he-design-2-E8-r2
  exit_code: 0
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T03:47:43Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E9
  run_id: minted-chuan-hoa-he-design-2-E9-r6
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-06T00:13:40Z
  screenshot: evidence/E9-step1.png
  observed: |
    mo-0: bảng hàng, chưa có ngăn, ô 1101 chọn. mo-1: ngăn 1101 đã hiện nhưng mờ một phần (bảng và chữ lồng xuyên qua), mép trái ngăn lệch phải ~2px so với khung cuối. mo-2: ngăn đặc hoàn toàn, vị trí cuối. sau-0: khung ngăn đứng yên (tiêu đề 1202 · S1.01), thân trống, dòng 3 (1202) đã tô. sau-1: khung ngăn đứng yên, thân hiện mờ một phần (nhãn nhạt, lệch xuống ~3px), dòng 1202 đã tô. sau-2: thân đặc đầy đủ, nhãn đậm. mo-360-0: danh sách điện thoại, chưa có ngăn. mo-360-1: ngăn toàn màn hình mờ một phần (danh sách lồng xuyên qua), không lệch ngang. pha/mo-khong-chuyen-dong-1: ngăn 1101 đặc hoàn toàn, không có gì xuyên qua, tức không có ngăn mờ giữa chừng, đúng chiều đỏ. Tất cả khớp Expected.
  network_observed: n-a (driver)

- eval: E10
  run_id: minted-chuan-hoa-he-design-2-E10-r4
  exit_code: 0
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T23:10:21Z
  carried_from_round: 4
  output: |
    carry-forward tu round 4 — delta khong cham paths cua eval

- eval: E11
  run_id: minted-chuan-hoa-he-design-2-E11-r3
  exit_code: 0
  verifier: config:executors.test.lop_rieng_unit
  verified_at: 2026-12-05T15:31:05Z
  carried_from_round: 3
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E12
  run_id: minted-chuan-hoa-he-design-2-E12-r1
  exit_code: 0
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T03:01:08Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E13
  run_id: minted-chuan-hoa-he-design-2-E13-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-06T00:13:40Z
  output: |
    2 passed (17.2s)

- eval: E14
  run_id: minted-chuan-hoa-he-design-2-E14-r6
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-06T00:13:40Z
  screenshot: evidence/E14-step1.png
  observed: |
    Frame by frame, sau against truoc. ro-dong (hover on 1202): sau has an open icon in the # cell of row 3, truoc shows only the number 3. ngan-theo-dong (record open, then click 1101): sau panel header '1101 · S01.01' with one tinted row, row 2, matching the click; truoc panel still shows '0905 · S1.01' while row 2 is selected, so panel and row disagree. ghim: sau panel 1101 with unpin icon active and only row 2 highlighted with a blue left edge; truoc panel 0905 with row 2 selected, mismatch. toi-1024 (dark): sau has the open icon at row 2 (1101), panel 1101, one row highlighted; truoc has no icon. tuy-chinh-sua-o: sau shows an editor frame with blue ring layered above the cell 'Hướng ban công' in row 1; truoc has no editor, just a selection outline on row 2 'Loại số'. thanh-vien-sang: sau role labels (Đầu chủ, Đầu khách, Quản trị sàn, Trưởng nhóm) are gray with dark text; truoc the same labels are blue brand. thanh-vien-toi: sau labels are neutral gray with white text on dark; truoc they are blue-tinted. goi-y-but-chi: sau shows a dark tooltip 'Bấm Enter để đổi ô này' beside the pencil in cell 2,71 tỷ; truoc shows the pencil with no text. All sau frames match Expected and all truoc frames lack those features.
  network_observed: n-a (driver)

- eval: E15
  run_id: minted-chuan-hoa-he-design-2-E15-r3
  exit_code: 0
  verifier: config:executors.design.khuon
  verified_at: 2026-12-05T15:31:05Z
  carried_from_round: 3
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E16
  run_id: minted-chuan-hoa-he-design-2-E16-r3
  exit_code: 0
  verifier: config:executors.design.khuon
  verified_at: 2026-12-05T15:31:05Z
  carried_from_round: 3
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E17
  run_id: minted-chuan-hoa-he-design-2-E17-r1
  exit_code: 0
  verifier: config:executors.design.khuon
  verified_at: 2026-12-05T03:01:08Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E18
  run_id: minted-chuan-hoa-he-design-2-E18-r3
  exit_code: 0
  verifier: config:executors.design.khuon
  verified_at: 2026-12-05T15:31:05Z
  carried_from_round: 3
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E19
  run_id: minted-chuan-hoa-he-design-2-E19-r1
  exit_code: 0
  verifier: config:executors.design.khuon
  verified_at: 2026-12-05T03:01:08Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-chuan-hoa-he-design-2-SUITE-make_check-r6
  exit_code: 0
  verified_at: 2026-12-06T00:13:40Z

- cmd: npm run build
  run_id: minted-chuan-hoa-he-design-2-SUITE-build-r6
  exit_code: 0
  verified_at: 2026-12-06T00:13:40Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-chuan-hoa-he-design-2-SUITE-DATABASE_URL_make_e2e-r6
  exit_code: 2
  verified_at: 2026-12-06T00:13:40Z
  output: |
    4 failed, 1604 skipped, 1804 passed (13.8m)
    [1024] tests/e2e/khuon-tao-moi.spec.ts T2 · ô rộng bằng cột giá trị
    [1440] tests/e2e/khuon-tao-moi.spec.ts ô mã căn có gợi ý · typing S1.05-1260 floats the list outside the panel body, under its group heading
    [1440] tests/e2e/khuon-tao-moi.spec.ts T2 · ô rộng bằng cột giá trị
    [1440] tests/e2e/khuon-tao-moi.spec.ts T5 · gợi ý là lớp nổi bám ô · chiều đỏ (nhận thêm dòng «T5: suggestion list pushes the rows below»)

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 3 — baseline khong do lai round nay.

Baseline khong do: E1-E7, E9, E13, E14 và các lệnh suite không đo baseline round này (evals.yaml không đổi từ lần đo cuối, round 3); field baseline của chúng ghi n-a.

Eval không phân biệt (xanh trên cả bản đang chấm lẫn baseline), cần viết lại để khẳng định hành vi mới hoặc xác nhận là regression-guard có chủ ý: lệnh `design-floor-khuon.mjs --kiem --root .` chung cho E15, E16, E18.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E12, E17, E19 chạy lần đầu, xanh; các eval còn lại trả về triển khai.
Round 2: E8 (chuyển động ngăn) chạy xanh; phần còn lại giữ.
Round 3: E11, E15, E16, E18 xanh; baseline đo lần cuối.
Round 4: E10 xanh; E13 bị chặn vì dev server va cổng (port collision).
Round 5: E13 xanh; bộ e2e dùng chung bắt được độ trễ màu tô dòng mở (AC-6), đã sửa bằng a4b8ace6.
Round 6: mọi eval xanh, nhưng lệnh suite `DATABASE_URL= make e2e` còn 4 ca đỏ ở khuon-tao-moi.spec.ts. Từ chối; chuyển người xem ở Gate 2.
