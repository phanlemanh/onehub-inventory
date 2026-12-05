---
schema_version: 2
feature_slug: chuan-hoa-he-design-2
verdict: REJECT
failed_evals: [E2, E13]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 90f236cc15f84e731fe67aab813cbc4b44380114
human_signoff:
---

# Evidence Report: chuan-hoa-he-design-2

Round 2. Hai eval E2 và E13 không đạt: các bài e2e của chúng xanh nhưng bước dọn cuối của bộ chạy đăng nhập báo bộ này đã ghi 8 tệp vào `_acceptance/` (các khung E14 và E9 đang nằm chưa commit trong cây), nên lệnh kết thúc với mã lỗi. Lệnh suite `DATABASE_URL= make e2e` cũng không đạt (hai ca của máy giữ nút ở 1024 quá thời gian khi bấm Esc), lệnh này không gắn eval nào.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | FAIL |
| E3 | AC-3 | script | PASS |
| E4 | AC-3 | script | PASS |
| E5 | AC-4 | script | PASS |
| E6 | AC-5 | script | PASS |
| E7 | AC-6 | script | PASS |
| E8 | AC-7 | script | PASS |
| E9 | AC-7 | ui-check | PASS |
| E10 | AC-8 | script | PASS (mang từ vòng 1) |
| E11 | AC-8 | test | PASS (mang từ vòng 1) |
| E12 | AC-9 | script | PASS (mang từ vòng 1) |
| E13 | AC-10 | script | FAIL |
| E14 | AC-1 | ui-check | PASS |
| E15 | AC-1 | script | PASS (mang từ vòng 1) |
| E16 | AC-4 | script | PASS (mang từ vòng 1) |
| E17 | AC-9 | script | PASS (mang từ vòng 1) |
| E18 | AC-10 | script | PASS (mang từ vòng 1) |
| E19 | AC-10 | script | PASS (mang từ vòng 1) |

## Evidence

- eval: E1
  run_id: minted-chuan-hoa-he-design-2-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T03:47:43Z
  output: |
    5 passed (1.3m)

- eval: E2
  run_id: minted-chuan-hoa-he-design-2-E2-r2
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T03:47:43Z
  output: |
    e2e: 5 passed, 3 skipped (đúng khổ 1440 chạy, 360/414/1024 bỏ qua theo ma trận); e2e-db: 1 passed, 3 skipped.
    Lỗi nằm ngoài bài: bước dọn cuối canh-ho-so.ts:75 báo "the signed-in suite wrote into _acceptance/ (8 files)":
    E14-network.txt, E14-step2.png, E14-step3.png và các khung E14/E9 chưa commit.
    1 error was not a part of any test.

- eval: E3
  run_id: minted-chuan-hoa-he-design-2-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T03:47:43Z
  output: |
    8 passed (1.0m)

- eval: E4
  run_id: minted-chuan-hoa-he-design-2-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  verified_at: 2026-12-05T03:47:43Z
  output: |
    gac-hydration: 0 canh bao

- eval: E5
  run_id: minted-chuan-hoa-he-design-2-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T03:47:43Z
  output: |
    6 passed (1.4m)

- eval: E6
  run_id: minted-chuan-hoa-he-design-2-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T03:47:43Z
  output: |
    4 passed (1.2m)

- eval: E7
  run_id: minted-chuan-hoa-he-design-2-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T03:47:43Z
  output: |
    6 passed (56.3s)

- eval: E8
  run_id: minted-chuan-hoa-he-design-2-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T03:47:43Z
  output: |
    6 passed (1.1m)

- eval: E9
  run_id: minted-chuan-hoa-he-design-2-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-05T03:47:43Z
  screenshot: evidence/E9-step1.png
  observed: |
    mo-0: table only, no panel, row 1101 selected. mo-1: panel is semi-transparent, the table rows show through its text, and its left edge sits a few px right of the final position; this is clearly an in-between frame. mo-2: panel fully opaque and settled. sau-0: panel frame already shows 1202 · S1.01 with an empty body, row 1202 highlighted. sau-1: same frame position, body content partly faded, row 1202 highlighted. sau-2: body fully opaque with 4,32 tỷ. mo-360-0: phone list with no panel. mo-360-1: full-width panel with the list faintly visible through it, no horizontal offset. pha/mo-khong-chuyen-dong-1: fully opaque settled panel for 1101, identical to mo-2, no partial fade, so it is graded as NO mid-panel and the red direction holds. All of this matches Expected.
  network_observed: n-a (driver)

- eval: E13
  run_id: minted-chuan-hoa-he-design-2-E13-r2
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T03:47:43Z
  output: |
    e2e-db: 2 passed, 6 skipped; ca "the check fails on a hint nobody sees" xanh ở 1440.
    Lỗi nằm ngoài bài: bước dọn cuối canh-ho-so.ts:75 báo "the signed-in suite wrote into _acceptance/ (8 files)".
    1 error was not a part of any test.

- eval: E14
  run_id: minted-chuan-hoa-he-design-2-E14-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-05T03:47:43Z
  screenshot: evidence/E14-step1.png
  observed: |
    sau/bang-hang-ro-dong-1440: the # cell of the hovered row 1202 shows a panel-open icon instead of the number. truoc: the same row shows the number 3.
    sau/bang-hang-ngan-theo-dong-1440: the panel title is 1101 · S1.01 and only row 2 (1101) is highlighted. truoc: after the same click the panel shows 0905 (row 1), so panel and row disagree.
    sau/bang-hang-ghim-1440: the pinned panel shows 1101 with only row 2 highlighted. truoc: pinned panel shows 0905.
    sau/bang-hang-toi-1024: dark theme, panel shows 1101, open icon in the # cell of row 2. truoc: the number 2, and the dark panel looks the same.
    sau/tuy-chinh-sua-o-1440: an editor box with a blue ring sits over the "Hướng ban công" cell in row 1. truoc: no editor, only row 2 selected.
    sau/thanh-vien-1440-sang: role badges (Đầu chủ, Đầu khách, Quản trị sàn, Trưởng nhóm) are grey with dark text. truoc: the same badges are brand blue.
    sau/thanh-vien-1440-toi: the dark badges are grey-white on dark. truoc: the same badges are blue-tinted.
    sau/goi-y-but-chi-1440: tooltip "Bấm Enter để đổi ô này" is shown beside the pencil icon in the row 1101 price cell. truoc: the pencil icon only, no text.
  network_observed: n-a (driver)

### Carry-forward từ round 1

- eval: E10
  run_id: minted-chuan-hoa-he-design-2-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T03:01:08Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E11
  run_id: minted-chuan-hoa-he-design-2-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.lop_rieng_unit
  verified_at: 2026-12-05T03:01:08Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E12
  run_id: minted-chuan-hoa-he-design-2-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chuan-hoa-he-design-2/rang/chay.sh
  verified_at: 2026-12-05T03:01:08Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E15
  run_id: minted-chuan-hoa-he-design-2-E15-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-05T03:01:08Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E16
  run_id: minted-chuan-hoa-he-design-2-E16-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-05T03:01:08Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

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
  run_id: minted-chuan-hoa-he-design-2-E18-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-05T03:01:08Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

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
  run_id: minted-chuan-hoa-he-design-2-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-05T03:47:43Z

- cmd: npm run build
  run_id: minted-chuan-hoa-he-design-2-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-05T03:47:43Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-chuan-hoa-he-design-2-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 2
  verified_at: 2026-12-05T03:47:43Z
  note: lệnh này không gắn eval nào và không đạt. 1762 ca xanh, 2 ca đỏ của máy giữ nút ở 1024 (may-giu-nut.spec.ts:80, vai BuyerAgent và TeamLead) quá thời gian 30 giây ở lệnh bấm Esc trong nut-cho-do.ts:271.

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay

Eval không phân biệt (xanh cả trên bản mới lẫn bản cũ): lệnh chấm khuôn `R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .` phủ E15, E16, E17, E18, E19. Chúng chứng minh bộ chạy, không chứng minh tính năng; cần viết lại để đòi hành vi mới, hoặc xác nhận là lưới hồi quy có chủ ý.

Không có panel giám khảo: không eval nào thuộc loại judgment, không mục nào chờ người chốt.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: bộ chạy ghi BLOCKED; E1 và E14 không đạt ở lượt ấy, các eval còn lại xanh hoặc đã chuyển sang carry-forward.
Round 2: E2, E13 không đạt — bài e2e xanh nhưng bước dọn cuối của bộ chạy đăng nhập chặn vì cây có tệp khung chưa commit trong _acceptance/ (E14, E9); lệnh suite DATABASE_URL= make e2e cũng không đạt ở hai ca máy giữ nút 1024. Trả về phần thực hiện.
