---
schema_version: 2
feature_slug: axe-cho-dung-yen
verdict: BLOCKED
failed_evals: []
reason: "DATABASE_URL= make e2e — lệnh chạy quá 30 phút chưa xong (bắt đầu khoảng 10:25, hết 30 phút lúc 10:55 theo giờ máy), khai long_running: 30 cho eval trong evals.yaml (giá trị mặc định, không có khai báo riêng đọc được). Lệnh được chuyển sang nền với ID bsuqvernh, tệp đầu ra /private/tmp/claude-501/-Users-manh-macmini-dev-onehub-inventory--claude-worktrees-cranky-mendel-69f83b/9b9949de-c447-4851-a064-54b690ebb2db/tasks/bsuqvernh.output vẫn rỗng, chưa có dòng __EXIT. Không có kết quả đạt/hỏng nào. Lệnh vẫn còn chạy ở nền; không chạy lại và không dừng tác vụ (TaskStop không có trong bộ công cụ). Cách xử lý: chạy lại với timeout dài hơn của công cụ, không phải sửa code."
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 5b75cac8d5bf3b05febc36e225ecba89094d7d9e
human_signoff: Phan Le Manh 2026-12-09
---

# Evidence Report: axe-cho-dung-yen

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS (mang từ vòng 2) |
| E1b | AC-2 | script | PASS (mang từ vòng 2) |
| E2 | AC-3 | script | PASS (mang từ vòng 2) |
| E3 | AC-4 | test | PASS (mang từ vòng 2) |
| E4 | AC-4 | test | PASS (mang từ vòng 2) |
| E5 | AC-5 | script | PASS (round 3) |
| E6 | AC-6 | ui-check | PASS (mang từ vòng 2) |

Lệnh suite: make check đạt, npm run build đạt, DATABASE_URL= make e2e CHƯA CÓ KẾT QUẢ (BLOCKED, xem reason).

## Evidence

- eval: E5
  run_id: minted-axe-cho-dung-yen-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/axe-cho-dung-yen/rang/chay.sh
  verified_at: 2026-12-09T03:20:19Z
  output: |
    chay.sh: bằng chứng của tin-rao-giu-gia-tri-rieng còn mới ở 7a153965

- eval: E1
  run_id: minted-axe-cho-dung-yen-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/axe-cho-dung-yen/rang/chay.sh
  verified_at: 2026-12-09T01:25:34Z
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

- eval: E1b
  run_id: minted-axe-cho-dung-yen-E1b-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/axe-cho-dung-yen/rang/chay.sh
  verified_at: 2026-12-09T01:25:34Z
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

- eval: E2
  run_id: minted-axe-cho-dung-yen-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/axe-cho-dung-yen/rang/chay.sh
  verified_at: 2026-12-09T01:25:34Z
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

- eval: E3
  run_id: bnvecpj3p
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/axe-cho-dung-yen/rang/chay.sh
  verified_at: 2026-12-09T01:25:34Z
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

- eval: E4
  run_id: r2-l4-1-20261209012534
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/axe-cho-dung-yen/rang/chay.sh
  verified_at: 2026-12-09T01:25:34Z
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

- eval: E6
  run_id: minted-axe-cho-dung-yen-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-09T01:25:34Z
  carried_from_round: 2
  screenshot: evidence/E6-step1.png
  observed: |
    E3-360.png: record 1101 unit section lists Phòng ngủ 3, Diện tích 72,5 m², Tầng 15A, Hướng Tây Bắc, each with a dot and «Sàn gõ» (typed source); a toast says «Đã đổi thông tin căn 1101.» with Hoàn tác. Loại hình is below the fold at 360. E3-414.png: the same, and Loại hình Nhà phố with «Sàn gõ» is visible. E3-1024.png and E3-1440.png: the same record in the side panel, with Tầng 15A, Hướng Tây Bắc, Diện tích 72,5 m², Loại hình Nhà phố, all marked «Sàn gõ». Matches expected.
    E4-360.png: record 1303, one dot with «Sàn gõ» after Diện tích 78,5 m²; Phòng ngủ 2, Tầng 13 and the others have no mark; the value is in the same dark text colour as the other values. E4-1440.png: same, and the grid is behind the panel. Matches expected (grid count and contrast are asserted by the passing cases).
    E5-360.png: record 1303 reads Diện tích 75 m² with no mark after it; the toast says «Đã đổi Diện tích căn 1303: 75 m² (Theo danh mục).» with Hoàn tác. E5-1440.png: grid row 1303 Diện tích cell reads 75 m² with no mark and the same toast; no dot beside this cell (other rows 0606 and 0801 have dots). Matches expected.
    E8-1440.png: Nạp tệp, step 4 «Xem trước», two rows from e8.csv. Row op1/S1.01-0501 has DT 57.7 with one dot mark after it; row 0502 DT 68.5 has no mark; the apply button reads «Áp 2 dòng · 2 ô giữ chữ gốc». E8-360.png: «Nạp tệp» with «Màn này dùng trên máy tính.»; no file picker, no mark. Matches expected.
    E14b-360-light/dark and E14b-414-light/dark: sold unit 0606 (Đã bán). A quiet line with a lock «Căn đã bán, không sửa» sits where «Sửa» would be; the foot has a quiet line «Căn đã bán, không hỏi đầu chủ» and no dimmed button; the dark pictures are readable. E14b-1440-light/dark: the same in the side panel, grid on the left. Matches expected for the sold unit. The 1201 (Ngừng hẳn), open-unit and 44px/28px height measurements are not in the pictures and rest on the passing cases.
  network_observed: n-a (driver)

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-axe-cho-dung-yen-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-09T03:20:19Z

- cmd: npm run build
  run_id: minted-axe-cho-dung-yen-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-09T03:20:19Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-axe-cho-dung-yen-SUITE-DATABASE_URL_make_e2e-r3
  status: BLOCKED, chưa xong sau 30 phút, không có dòng __EXIT nên không có mã thoát (tác vụ nền bsuqvernh, tệp đầu ra rỗng)
  verified_at: 2026-12-09T03:20:19Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 2 — baseline không đo lại round này. Mọi eval ghi baseline: n-a. Không có eval không-phân-biệt được liệt kê.

## Variance

none — không có eval nhiều lần chạy nào có pass_rate lẫn.

## Iterations

Round 1: không có dữ liệu trong payload round này.
Round 2: E1, E1b, E2, E3, E4, E6 đạt; E5 còn chờ ghim lại bằng chứng của hai hồ sơ.
Round 3: E5 đạt sau repin (bằng chứng của tin-rao-giu-gia-tri-rieng còn mới ở 7a153965); make check và npm run build đạt; DATABASE_URL= make e2e chạy quá 30 phút chưa xong nên BLOCKED. Cách xử lý: chạy lại với timeout dài hơn.

### Re-pin lần 1 — 2026-12-09, do main 701f309a (#238) và 9e34103c (#257, #259) chạm paths E3/E4/E6 sau pin 7a153965; tin-rao ghim lại ở f15d5fe2
run_id: repin-20261209T120206Z-34835
sha: f15d5fe24920c7718b9f75fdb7db328334ccfbb2 · suites: 3 lệnh exit 0 · evals: 6/6 eval máy đạt kỳ vọng · ngoài làn máy: E6 · diff chạm vật đo ngoài làn máy: E6 — chưa chứng lại, đi vòng S4 delta · AC không có chốt máy: AC-6 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)

### Re-pin lần 2 — 2026-12-10, do ghim lai sau khi gop main c0c2f394 (#256) va a0fdf1d4 (#262) va sau khi ghim lai so-chu-nha, tin-rao-giu-gia-tri-rieng (5b75cac8)
run_id: repin-20261209T234355Z-49129
sha: 5b75cac8d5bf3b05febc36e225ecba89094d7d9e · suites: 3 lệnh exit 0 · evals: 6/6 eval máy đạt kỳ vọng · ngoài làn máy: E6 · AC không có chốt máy: AC-6 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)
