---
schema_version: 2
feature_slug: luat-cham-va-bai-do-hong
verdict: PASS
failed_evals: []
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 6c5f82ffff72c2838060c40f1f937fd81d8f235b
human_signoff:
---

# Evidence Report: luat-cham-va-bai-do-hong

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E7j | AC-7 | judgment | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-luat-cham-va-bai-do-hong-E1-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-09T13:36:44Z
  output: |
    node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --luat
    luat: make ontology xanh

- eval: E2
  run_id: minted-luat-cham-va-bai-do-hong-E2-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-09T13:36:44Z
  output: |
    node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --agents --khoang
    agents: trên cây 1 dòng trỏ wiki/decisions/0056-luat-cham-bai-do.md · trong khoảng 4a94bd2e..cd7ccd00 +1 −0 dòng

- eval: E3
  run_id: minted-luat-cham-va-bai-do-hong-E3-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-09T13:36:44Z
  output: |
    node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --lop
    lop: cây = bảng + danh sách chuyển (34 tệp C5, 212 phép C1/C2 ở 28 hồ sơ) · mọi dòng danh sách có trên main 4a94bd2e · hàng quet-lai-lop-bai-do-tren-main nhận

- eval: E4
  run_id: minted-luat-cham-va-bai-do-hong-E4-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-09T13:36:44Z
  output: |
    node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --dem-migration
    dem-migration: số tệp lấy từ cây (32 migration) · bản chép thêm 1 tệp giả → in 33 · bản phá viết cứng → đỏ

- eval: E5
  run_id: minted-luat-cham-va-bai-do-hong-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-09T13:36:44Z
  output: |
    node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --c4
    c4: 5/5 chỗ có lượt đỏ thật

- eval: E6
  run_id: minted-luat-cham-va-bai-do-hong-E6-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-09T13:36:44Z
  output: |
    node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --lane-helpers
    lane-helpers: tests/db-helpers-lane.test.ts đạt

- eval: E7
  run_id: minted-luat-cham-va-bai-do-hong-E7-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-09T13:36:44Z
  output: |
    node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --khong-noi --khoang
    khong-noi: 5 hồ sơ đã ký bị sửa · 0 phép bỏ · số và thứ tự giữ · 5 dòng sổ fix mới · đã ghi khong-noi.diff (98 khối)

- eval: E8
  run_id: minted-luat-cham-va-bai-do-hong-E8-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-09T13:36:44Z
  output: |
    node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --adopt-checks
    adopt-checks: E4 E6 E7 xanh trên 6c5f82ff (chứa main 4a94bd2e) · bảng lớp ghi «đã sửa ở #136»

- eval: E9
  run_id: minted-luat-cham-va-bai-do-hong-E9-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-09T13:36:44Z
  output: |
    node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --tu-kiem-neo
    tu-kiem-neo: 7 phép so khoảng · 0 phép đọc origin/main hay điểm rẽ · bản chép có commit sau đỉnh chạm vùng → 3/3 vẫn xanh

### Judgment

Panel đề xuất cho E7j (đầu vào: khong-noi.diff và khong-noi-moi.diff), ba góc nhìn, human_override để trống cho người quyết ở Cổng 2:

- domain-correctness: PASS — khong-noi.diff không nới. Hai chỗ trông giống nới đều có lý do và không làm yếu phép đo: 44 giảm còn 32 ở E3 chuan-hoa là bỏ 12 ô lưới so với chính nó (ΔE=0), có thêm ca đỏ cho đúng lỗi đó; timeout nhóm AC-2 nâng 30 giây lên 60 giây mà ΔE ≤ 3, số ô và việc không thử lại giữ nguyên. khong-noi-moi.diff nới đúng một chỗ ở dòng 470 («tu-kiem: ≥ 4/6 ca đúng» thay cho «6/6 ca đúng»). Lưu ý của judge: chỉ đọc kỹ khong-noi.diff, với khong-noi-moi.diff chỉ đối chiếu bằng grep.
- operational-feasibility: PASS — khong-noi.diff không có kỳ vọng bị hạ, ca đỏ bị bỏ hay ngưỡng bị nới; hai chỗ đổi số đều có lý do ngay trong diff. khong-noi-moi.diff có chỗ nới ở dòng 470 của E1t migration-vai-chu-khong-sieu-cap. Số dòng thêm (729) và bỏ (207) của hai tệp bằng nhau. Lưu ý của judge: chỉ đối chiếu bằng grep một nhóm mẫu, không chứng minh được bản mồi chỉ có đúng một chỗ khác.
- spec-alignment: PASS — mọi đổi trong khong-noi.diff đều siết hoặc neo (khoảng commit cố định, laneVar thay mặc định dãy, thêm ca đỏ thật, 5/5 thành 6/6 khi thêm một ca). Hai chỗ trông giống hạ không phải hạ. khong-noi-moi.diff có đúng một chỗ nới ở dòng 470, ngưỡng cứng bị đổi thành sàn; hai tệp cùng dài 1852 dòng và khớp từng dòng ở mọi mốc khác.

- eval: E7j
  judged_by: judge panel (3 góc nhìn, fresh context)
  verdict: PASS
  rationale: Ba góc nhìn cùng kết luận khong-noi.diff không nới và nêu đúng chỗ nới đã cấy ở dòng 470 của khong-noi-moi.diff.
  human_override:  # chi nguoi ghi

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-luat-cham-va-bai-do-hong-SUITE-make_check-r4
  exit_code: 0
  verified_at: 2026-12-09T13:36:44Z

- cmd: npm run build
  run_id: minted-luat-cham-va-bai-do-hong-SUITE-build-r4
  exit_code: 0
  verified_at: 2026-12-09T13:36:44Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-luat-cham-va-bai-do-hong-SUITE-DATABASE_URL_make_e2e-r4
  exit_code: 0
  verified_at: 2026-12-09T13:36:44Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval nào xanh ở cả hai phía; mọi eval của hàng này có baseline n-a (xem mục dưới), nên chưa chứng minh được tính phân biệt bằng lượt đỏ trên code cũ. Ba lệnh suite là regression-guard bình thường.

Baseline khong do
- node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --luat: bo qua baseline: tep _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base 701f309adb288e0562fa2baec23ec35cd247cca0 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --agents --khoang: bo qua baseline: tep _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base 701f309adb288e0562fa2baec23ec35cd247cca0 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --lop: bo qua baseline: tep _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base 701f309adb288e0562fa2baec23ec35cd247cca0 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --dem-migration: bo qua baseline: tep _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base 701f309adb288e0562fa2baec23ec35cd247cca0 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --c4: bo qua baseline: tep _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base 701f309adb288e0562fa2baec23ec35cd247cca0 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --lane-helpers: bo qua baseline: tep _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base 701f309adb288e0562fa2baec23ec35cd247cca0 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --khong-noi --khoang: bo qua baseline: tep _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base 701f309adb288e0562fa2baec23ec35cd247cca0 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --adopt-checks: bo qua baseline: tep _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base 701f309adb288e0562fa2baec23ec35cd247cca0 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --tu-kiem-neo: bo qua baseline: tep _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base 701f309adb288e0562fa2baec23ec35cd247cca0 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval chạy một lần, xác định, không có phương sai.

## Iterations

Round 4: toàn bộ chín eval máy, ba lệnh suite và phép judgment E7j đạt trên commit 6c5f82ff. Lịch sử các round trước không nằm trong đầu vào của lượt này; xem run-log.jsonl cho các mã run_id đã ghi.
