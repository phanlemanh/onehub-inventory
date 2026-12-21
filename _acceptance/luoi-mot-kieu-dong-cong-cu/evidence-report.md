---
schema_version: 2
feature_slug: luoi-mot-kieu-dong-cong-cu
verdict: REJECT
failed_evals: ["E9","E11"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 0ffe79f6a19af0a3ca22cdd23a67bb9355ce0c27
human_signoff:
---

# Evidence Report: luoi-mot-kieu-dong-cong-cu

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Round 2. Bộ test không chạy: eval đỏ E9.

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
| E9 | AC-9 | script | FAIL |
| E10 | AC-10 | script | PASS |
| E11 | AC-1 | ui-check | FAIL |
| E12 | AC-1 | script | PASS (mang từ vòng 1) |

## Evidence

- eval: E1
  run_id: minted-luoi-mot-kieu-dong-cong-cu-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-21T22:14:34Z
  output: |
    đạt: E1 một kiểu dòng công cụ ở 1024 và 1440; chiều đỏ

- eval: E2
  run_id: minted-luoi-mot-kieu-dong-cong-cu-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-21T22:14:34Z
  output: |
    đạt: E2 không còn nút «Cột», ô tích trong «Hiển thị»; chiều đỏ

- eval: E3
  run_id: minted-luoi-mot-kieu-dong-cong-cu-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-21T22:14:34Z
  output: |
    đạt: E3 hàng công cụ điện thoại của Bảng hàng như BH-4

- eval: E4
  run_id: minted-luoi-mot-kieu-dong-cong-cu-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-21T22:14:34Z
  output: |
    đạt: E4 sàn chiều cao của khung

- eval: E5
  run_id: minted-luoi-mot-kieu-dong-cong-cu-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-21T22:14:34Z
  output: |
    đạt: E5 nút việc chính: cỡ, không biểu tượng, vai; chiều đỏ

- eval: E6
  run_id: minted-luoi-mot-kieu-dong-cong-cu-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-21T22:14:34Z
  output: |
    đạt: E6 toàn màn hình của một bảng Cài đặt; chiều đỏ

- eval: E7
  run_id: minted-luoi-mot-kieu-dong-cong-cu-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-21T22:14:34Z
  output: |
    đạt: E7 bàn phím, tên, trợ năng sáng và tối; chiều đỏ

- eval: E8
  run_id: minted-luoi-mot-kieu-dong-cong-cu-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-21T22:14:34Z
  output: |
    đạt: E8 mọi bảng đã khai, không nút cột riêng, một thứ tự; chiều đỏ

- eval: E9
  run_id: minted-luoi-mot-kieu-dong-cong-cu-E9-r2
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-21T22:14:34Z
  output: |
    «Cột»: 773 tệp, 23 dòng được phép, 5 dòng thừa
    «Nhóm theo …»: 23 dòng được phép, 0 dòng thừa
    design/behaviors.md: 4 trên 4 câu đã duyệt
    old test still presses Cột: tests/luoi-mot-kieu.test.tsx (5 dòng: columnsMenu, "Các cột"/"Cột" trong thông báo, sheet.columnButton, columnsMenu đổi chữ, COPY columnButton)
    KHÔNG đạt: E9 quét, 5 chỗ
    Các chiều đỏ (bài cũ bấm «Cột», bấm nút nhóm, mục miễn thừa, không đọc được bài nào, bớt một phép so, nới ngưỡng chiều cao, sửa bốn câu nguyên tắc, câu cũ quay lại, nut_chung còn «Cột») đều đạt.
    Số expect( mỗi tệp không giảm so với main ghim.

- eval: E10
  run_id: minted-luoi-mot-kieu-dong-cong-cu-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-21T22:14:34Z
  output: |
    đạt: E10 chưa kéo thì bằng main từng cột; chiều đỏ

- eval: E11
  run_id: minted-luoi-mot-kieu-dong-cong-cu-E11-r2
  exit_code: 1
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-21T22:14:34Z
  screenshot: evidence/E11-step1.png
  observed: |
    I opened the saved frames in sau/ and truoc/ and the two reference figures. I did not start a server or take new captures.
    PASS parts: at 1440 all 8 grids show an empty left side (or «Trạng thái» on inventory), «Hiển thị» then fullscreen on the right, main buttons at top right with no icon, top border on every grid; at 360 «Hiển thị» keeps its text; dark mode legible; truoc frames show «Cột» on the left of seven grids.
    FAIL part: sent-1440-ho-so.png has the record panel open (title «[Tên] Người nhận 2", from x≈920 to the right edge) and it covers the main button «Gửi căn» (x≈1332-1399 in sent-1440.png). The toolbar shrinks to a «Hiển thị» icon next to fullscreen but the main button is hidden, contradicting «hồ sơ mở không che nút nào».
    Minor, not counted: the «2 dòng» footer is clipped at the bottom of the 900 px frames on settings pages; templates has no main button, as in the reference.
  network_observed: n-a (driver)

- eval: E12
  run_id: minted-luoi-mot-kieu-dong-cong-cu-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-21T21:10:23Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

Lệnh fail không gắn eval riêng: không có. Hai lệnh đỏ đều thuộc eval đã khai: `bash _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh E9` (E9) và `ui-check:E11` (E11).

Bộ test không chạy: eval đỏ E9 (make check, npm run build, DATABASE_URL= make e2e).

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay. Mọi eval ghi baseline n-a vì round này không đo.

Eval không phân biệt (xanh cả trên HEAD lẫn baseline, chứng minh harness hơn là feature): E12 (lệnh `design-floor-khuon.mjs --kiem --root .`). Cần xác nhận đây là regression-guard có chủ ý hoặc viết lại để khẳng định hành vi mới.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: bản chấm lượt 1 trả về — bằng chứng màn hình chưa đủ và một ảnh chụp giữa lúc chuyển động. Returned to implementation (commit 0ffe79f6).
Round 2: E9, E11 failed — E9: bài cũ tests/luoi-mot-kieu.test.tsx vẫn mang chữ «Cột» ở 5 dòng chưa nằm trong danh sách miễn; E11: ngăn hồ sơ mở trên /sent che nút «Gửi căn». Returned to implementation.
