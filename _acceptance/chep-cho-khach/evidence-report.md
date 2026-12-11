---
schema_version: 2
feature_slug: chep-cho-khach
verdict: BLOCKED
failed_evals: []
reason: "Lenh `DATABASE_URL= make e2e` (pinned trong worktree /Users/manhphan/dev/onehub-inventory/.claude/worktrees/nervous-wescoff-8db305) chay qua 30 phut (30:05) ma khong co dong __EXIT=<n> trong dau ra; tien trinh playwright test, next dev -p 3897 va cac playwright worker van dang chay. Sau moc 30 phut phien nay dung cay tien trinh cua no bang SIGTERM; thong bao nen 'failed' (ma 144) la do viec dung nay gay ra, KHONG phai ket qua cua suite. Khong co ma thoat that. Khong sua code, khong doi branch. Cach go: chay lai voi long_running khai bao cho e2e (hoac kiem tra vi sao suite treo/cham tren may nay) truoc khi co verdict."
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: a75b864f71f8fa943b4726be6853dac5b3859c87
human_signoff:
---

# Evidence Report: chep-cho-khach

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | test | PASS |
| E8 | AC-8 | test | PASS |
| E9 | AC-9 | ui-check | PASS |
| E10 | AC-10 | test | PASS |
| E11 | AC-9 | script | PASS |
| E12 | AC-11 | test | PASS |
| E13 | AC-9 | script | PASS |

Round 3 bị chặn ở lệnh suite `DATABASE_URL= make e2e` (chưa hoàn tất, xem frontmatter `reason`). Mọi eval máy và lệnh suite còn lại đều xanh.

## Evidence

- eval: E1
  run_id: minted-chep-cho-khach-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chep-cho-khach/rang/chay.sh
  verified_at: 2026-12-11T13:10:39Z
  output: |
    __EXIT=0

- eval: E2
  run_id: minted-chep-cho-khach-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chep-cho-khach/rang/chay.sh
  verified_at: 2026-12-11T13:10:39Z
  output: |
    __EXIT=0

- eval: E3
  run_id: minted-chep-cho-khach-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chep-cho-khach/rang/chay.sh
  verified_at: 2026-12-11T13:10:39Z
  output: |
    __EXIT=0

- eval: E4
  run_id: minted-chep-cho-khach-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chep-cho-khach/rang/chay.sh
  verified_at: 2026-12-11T13:10:39Z
  output: |
    5 passed (15.8s)
    __EXIT=0

- eval: E5
  run_id: minted-chep-cho-khach-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chep-cho-khach/rang/chay.sh
  verified_at: 2026-12-11T13:10:39Z
  output: |
    __EXIT=0

- eval: E6
  run_id: minted-chep-cho-khach-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chep-cho-khach/rang/chay.sh
  verified_at: 2026-12-11T13:10:39Z
  output: |
    5 passed (11.5s)
    __EXIT=0

- eval: E7
  run_id: minted-chep-cho-khach-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chep-cho-khach/rang/chay.sh
  verified_at: 2026-12-11T13:10:39Z
  output: |
    __EXIT=0

- eval: E8
  run_id: minted-chep-cho-khach-E8-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chep-cho-khach/rang/chay.sh
  verified_at: 2026-12-11T13:10:39Z
  output: |
    __EXIT=0

- eval: E9
  run_id: minted-chep-cho-khach-E9-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chep-cho-khach/rang/chay.sh
  verified_at: 2026-12-11T13:10:39Z
  screenshot: evidence/E9-step1.png
  observed: |
    Đã mở cả 14 khung bằng Read, khớp kết quả mong đợi. copy-ready ở 360 và 1440: ngăn «Gửi cho khách · 2 căn», ghi chú «Đã bỏ 0905 (đang giao dịch) — không gửi được.», thẻ căn 0703 và 1101, «Chép tất cả»; điện thoại có «Gửi» và «Chép» cao 44 px, 1440 có «Chép chữ» và «Tải 3 ảnh».
    copy-done hiện «Đã chép» và câu «Đã chép — dán vào Zalo để gửi.»; copy-blocked hiện «Chưa chép được — chọn chữ rồi chép tay.» kèm chữ đầy đủ; share-loading nút 0703 «Đang chuẩn bị ảnh...» bị khoá; share-cancelled trở lại bình thường, không chữ lỗi; share-no-photo hiện «Chưa tải được ảnh — gửi chữ trước.»; excluded hiện ghi chú loại 0905 và «Căn chưa có ảnh «Gửi được» — chỉ gửi chữ.» ở 1101. Cả 14 khung không có ô link, không nút «Tạo link»; axe qua ở bốn khổ sáng và tối.
  network_observed: n-a (driver)
  output: |
    Driver là một lượt Playwright test, không có bộ đọc mạng; E9-network.txt ghi rõ điều này.

- eval: E10
  run_id: minted-chep-cho-khach-E10-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chep-cho-khach/rang/chay.sh
  verified_at: 2026-12-11T13:10:39Z
  output: |
    __EXIT=0

- eval: E11
  run_id: minted-chep-cho-khach-E11-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chep-cho-khach/rang/chay.sh
  verified_at: 2026-12-11T13:10:39Z
  output: |
    8 passed (1.4m)
    __EXIT=0

- eval: E12
  run_id: minted-chep-cho-khach-E12-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/chep-cho-khach/rang/chay.sh
  verified_at: 2026-12-11T13:10:39Z
  output: |
    __EXIT=0

- eval: E13
  run_id: minted-chep-cho-khach-E13-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-11T13:10:39Z
  output: |
    11 tệp giao diện ngoài bản đồ
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-chep-cho-khach-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-11T13:10:39Z

- cmd: npm run build
  run_id: minted-chep-cho-khach-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-11T13:10:39Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-chep-cho-khach-SUITE-DATABASE_URL_make_e2e-r3
  trạng thái: BLOCKED, chưa hoàn tất, không có dòng __EXIT. Chạy quá 30 phút (30:05); phiên này dừng cây tiến trình bằng SIGTERM nên thông báo nền "failed" (mã 144) do chính việc dừng gây ra, không phải kết quả của suite.
  verified_at: 2026-12-11T13:10:39Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried từ round 2 — baseline không đo lại round này (evals.yaml không đổi từ lần baseline cuối, round 2). Field baseline của từng eval ghi n-a.

Eval không phân biệt (xanh cả ở HEAD lẫn baseline, chứng minh harness chứ không phải tính năng; nên viết lại để assert hành vi mới hoặc xác nhận là regression-guard có chủ ý):
- E13 (`node "$R/scripts/design-floor-khuon.mjs" --kiem --root .`)

## Variance

none — mọi eval đều chạy một lần, không có eval nhiều lần chạy.

## Iterations

Round 1 và 2: lịch sử nằm ở các round trước, không có trong dữ liệu round này.
Round 3: E1 đến E13, make check và npm run build xanh; `DATABASE_URL= make e2e` chạy quá 30 phút nên bị dừng, verdict BLOCKED. Cần chạy lại với e2e khai báo long_running (hoặc tìm vì sao suite treo trên máy này).
