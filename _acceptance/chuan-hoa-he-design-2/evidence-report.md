---
schema_version: 2
feature_slug: chuan-hoa-he-design-2
verdict: BLOCKED
failed_evals: []
reason: 'bash _acceptance/chuan-hoa-he-design-2/rang/chay.sh E13 — Lệnh chạy xong, không bị công cụ giết. Web server của bước E13 không khởi động được vì cổng 3777 đã bị chiếm (listen EADDRINUSE); có thể một verifier khác đang chạy song song trên cùng cổng. Chưa có kết quả PASS hay FAIL của E13. Không chạy lại nhiều lần để chờ pass.'
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 26a900867d9ca6a1c26eba7c272979b00b8163d9
human_signoff:
---

# Evidence Report: chuan-hoa-he-design-2

Round 4. Nội dung thay trọn round cũ; lịch sử round nằm ở mục Iterations. E13 không có kết quả vì cổng 3777 bị chiếm, nên cả báo cáo ở trạng thái BLOCKED.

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
| E10 | AC-8 | script | PASS |
| E11 | AC-8 | test | PASS (mang từ vòng 3) |
| E12 | AC-9 | script | PASS (mang từ vòng 1) |
| E13 | AC-10 | script | BLOCKED (cổng 3777 bị chiếm, chưa có kết quả) |
| E14 | AC-1 | ui-check | PASS |
| E15 | AC-1 | script | PASS (mang từ vòng 3) |
| E16 | AC-4 | script | PASS (mang từ vòng 3) |
| E17 | AC-9 | script | PASS (mang từ vòng 1) |
| E18 | AC-10 | script | PASS (mang từ vòng 3) |
| E19 | AC-10 | script | PASS (mang từ vòng 1) |

## Evidence

- eval: E1
  run_id: minted-chuan-hoa-he-design-2-E1-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T23:10:21Z
  output: |
    5 passed (38.6s)

- eval: E2
  run_id: minted-chuan-hoa-he-design-2-E2-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T23:10:21Z
  output: |
    1 passed (18.3s)

- eval: E3
  run_id: minted-chuan-hoa-he-design-2-E3-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T23:10:21Z
  output: |
    8 passed (26.3s)

- eval: E4
  run_id: minted-chuan-hoa-he-design-2-E4-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  verified_at: 2026-12-05T23:10:21Z
  output: |
    gac-hydration: 0 canh bao

- eval: E5
  run_id: minted-chuan-hoa-he-design-2-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T23:10:21Z
  output: |
    6 passed (41.9s)

- eval: E6
  run_id: minted-chuan-hoa-he-design-2-E6-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T23:10:21Z
  output: |
    4 passed (33.5s)

- eval: E7
  run_id: minted-chuan-hoa-he-design-2-E7-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T23:10:21Z
  output: |
    6 passed (23.7s)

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
  screenshot: evidence/E9-step1.png
  observed: |
    mo-0: grid at 1440 light, 1101 row selected, no panel. mo-1: panel at the right edge (left edge x≈923), see-through, with grid text and row lines showing through its body, its content ghosted; panel is slightly right of the final position. mo-2: panel fully opaque at x≈921, final. sau-0: panel frame (title 1202 · S1.01, nav icons, bottom button 'Hỏi đầu chủ' 04) stays still, body empty, grid row 1202 already highlighted. sau-1: same frame, body partly faded in (labels and values in gray), row 1202 highlighted, the frame has not moved. sau-2: body fully dark, complete. mo-360-0: phone list, no panel. mo-360-1: panel covers full width, semi-transparent with the list ghosting through, no sideways offset. pha/mo-khong-chuyen-dong-1.png: opaque final panel at x≈921, no ghosting, no mid-way fade; it is clearly different from mo-1.
  network_observed: n-a (driver)
  output: |
    PASS 360 mid-frame (mo-360-1): panel semi-transparent over the list, no sideways offset (full width).
    PASS red direction: pha/mo-khong-chuyen-dong-1.png shows an opaque, final panel with no mid-way fade, so it is graded as NO mid-way panel.

- eval: E10
  run_id: minted-chuan-hoa-he-design-2-E10-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T23:10:21Z
  output: |
    6 passed (47.1s)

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

- eval: E13
  run_id: minted-chuan-hoa-he-design-2-E13-r4
  verdict: BLOCKED
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T23:10:21Z
  output: |
    [WebServer] Failed to start server
    [WebServer] Error: listen EADDRINUSE: address already in use :::3777
    Error: Process from config.webServer was not able to start.
    Chưa có kết quả PASS hay FAIL của E13; không chạy lại để chờ pass.

- eval: E14
  run_id: minted-chuan-hoa-he-design-2-E14-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-05T23:10:21Z
  screenshot: evidence/E14-step1.png
  observed: |
    Step1 sau ro-dong: hang 3 (1202) dang re hien icon mo thay cho so thu tu o cot #, cac hang khac van hien so; truoc: hang 3 van hien so 3, khong icon. Step2 sau ngan-theo-dong: ngan 1101 · S1.01 mo, dung mot dong (hang 2) to xanh co icon o cot #; truoc: o 1101 duoc chon nhung ngan van hien 0905, khong dong nao to. Step3 sau ghim: ngan ghim 1101, hang 2 to va icon; truoc: ngan 1101 ghim nhung hang 2 khong to. Step4 sau toi 1024: nen toi, ngan 1101, hang 2 to voi icon; truoc: hang 2 chi hien so 2. Step5 sau tuy-chinh: khung sua xanh noi tren o Huong ban cong; truoc: khong co khung sua, chi o Loai so duoc chon. Step6 sau thanh-vien sang: nhan vai (Dau chu, Dau khach, Quan tri san, Truong nhom) nen xam chu den; truoc: nhan xanh duong. Step7 sau thanh-vien toi: nhan xam trung tinh tren nen toi; truoc: nhan xanh/tim. Step8 sau goi-y: tooltip den Bam Enter de doi o nay hien canh but chi o 2,71 ty, hang 2 co icon o cot #; truoc: chi co but chi, khong chu goi y, khong icon. Khop Expected.
  network_observed: n-a (driver)
  output: |
    A5 chu goi y canh but chi (sau: tooltip Bam Enter de doi o nay canh but chi o 2,71 ty; truoc: chi co but chi): PASS
    A6 ghim va toi 1024 cung dung: hang 2 to va icon mo, ngan 1101 (truoc: khong to, ngan khong dung): PASS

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
  run_id: minted-chuan-hoa-he-design-2-SUITE-make_check-r4
  exit_code: 0
  verified_at: 2026-12-05T23:10:21Z

- cmd: npm run build
  run_id: minted-chuan-hoa-he-design-2-SUITE-build-r4
  exit_code: 0
  verified_at: 2026-12-05T23:10:21Z

- cmd: DATABASE_URL= make e2e
  run_id: b2ipyyosp
  exit_code: 0
  verified_at: 2026-12-05T23:10:21Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 3 — baseline khong do lai round nay. Mọi eval ghi baseline n-a vì round này không đo.

Eval không phân biệt (pass trên cả HEAD lẫn baseline), lệnh `design-floor-khuon.mjs --kiem --root .`: E15, E16, E18. Hãy viết lại để assert hành vi mới, hoặc xác nhận đây là regression-guard có chủ ý.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1 và lệnh suite e2e không đạt theo run-log. Trả về cho bước làm.
Round 2: E13 không đạt theo run-log. Trả về cho bước làm.
Round 3: chạy lại, các eval khuôn và E11 xanh (xem run-log.jsonl).
Round 4: E13 BLOCKED vì cổng 3777 bị chiếm; các eval còn lại xanh hoặc carry-forward. Cần chạy lại E13 khi cổng rảnh.
