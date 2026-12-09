---
schema_version: 2
feature_slug: axe-cho-dung-yen
verdict: BLOCKED
failed_evals: ["E5"]
reason: "Lenh `DATABASE_URL= make e2e` chay nguyen van trong worktree /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/cranky-mendel-69f83b, vuot tran 600s cua cong cu nen chuyen sang nen (task bqxwsew0i). Sau khoang 32 phut (~08:32 den ~09:04, tien trinh van chay) file output van rong, chua co dong __EXIT=. Khong co khai bao long_running trong evals.yaml nen ap mac dinh 30 phut. Day la cannotRun (khong phai killedByTool, khong phai pass/fail). Can kiem tra lai file output /private/tmp/claude-501/-Users-manh-macmini-dev-onehub-inventory--claude-worktrees-cranky-mendel-69f83b/9b9949de-c447-4851-a064-54b690ebb2db/tasks/bqxwsew0i.output de lay ket qua that."
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: fd7b17835664faf9581074e36ec7c19b49bbe105
human_signoff:
---

# Evidence Report: axe-cho-dung-yen

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E1b | AC-2 | script | PASS |
| E2 | AC-3 | script | PASS |
| E3 | AC-4 | test | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | script | FAIL |
| E6 | AC-6 | ui-check | PASS |

## Evidence

- eval: E1
  run_id: minted-axe-cho-dung-yen-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/axe-cho-dung-yen/rang/chay.sh
  verified_at: 2026-12-09T01:25:34Z
  output: |
    chay.sh: chiều đỏ đỏ đúng — axe không chờ đứng yên: /var/folders/9d/08v498213jd2lcnpvdlky46m0000gn/T/tmp.EuwZ8JYtfn/doi-cho.spec.ts:
    __EXIT=0

- eval: E1b
  run_id: minted-axe-cho-dung-yen-E1b-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/axe-cho-dung-yen/rang/chay.sh
  verified_at: 2026-12-09T01:25:34Z
  output: |
    (cùng lệnh với E1: bash _acceptance/axe-cho-dung-yen/rang/chay.sh E1)
    __EXIT=0

- eval: E2
  run_id: minted-axe-cho-dung-yen-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/axe-cho-dung-yen/rang/chay.sh
  verified_at: 2026-12-09T01:25:34Z
  output: |
    chay.sh: chiều đỏ đỏ đúng — dòng thêm ngoài phép: const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).disableRules(["color-contrast"]).analyze();
    __EXIT=0

- eval: E3
  run_id: bnvecpj3p
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/axe-cho-dung-yen/rang/chay.sh
  verified_at: 2026-12-09T01:25:34Z
  output: |
    chay.sh: 3 passed case(s) named «\[1440\].*bốn khổ»
    __EXIT=0

- eval: E4
  run_id: r2-l4-1-20261209012534
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/axe-cho-dung-yen/rang/chay.sh
  verified_at: 2026-12-09T01:25:34Z
  output: |
    chay.sh: 3 passed case(s) named «\[1440\].*than-ho-so»
    __EXIT=0

- eval: E5
  run_id: minted-axe-cho-dung-yen-E5-r2
  exit_code: 2
  baseline: n-a
  verifier: _acceptance/axe-cho-dung-yen/rang/chay.sh
  verified_at: 2026-12-09T01:25:34Z
  output: |
    pr-san-sang: bỏ qua theo paths: 49 tệp — DESIGN.md, design/export/system/README.md, design/export/system/assets.json, design/export/system/components.md, design/export/system/tokens.json, design/patterns/luong-nhieu-buoc.md, ...
    pr-san-sang: bằng chứng cũ: src/app/(app)/inventory/page.tsx, src/modules/identity/health.test.ts, src/modules/identity/health.ts, tests/vai-man-nut-sinh.test.ts
    __EXIT=2

- eval: E6
  run_id: minted-axe-cho-dung-yen-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-09T01:25:34Z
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
  run_id: minted-axe-cho-dung-yen-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-09T01:25:34Z

- cmd: npm run build
  run_id: minted-axe-cho-dung-yen-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-09T01:25:34Z

- cmd: DATABASE_URL= make e2e
  run_id: bqxwsew0i
  exit_code: chua-co (cannotRun — tien trinh nen van chay sau ~32 phut, chua co dong __EXIT=)
  verified_at: 2026-12-09T01:25:34Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Ghi chu: lenh `bash _acceptance/axe-cho-dung-yen/rang/chay.sh E5` (gan eval E5) thoat khac 0 vi bang chung cu sau lan gop origin/main 29868e7b; day la ket qua fail that cua E5, khong phai lenh fail ngoai eval.

Baseline khong do
- bash _acceptance/axe-cho-dung-yen/rang/chay.sh E1: bo qua baseline: tep _acceptance/axe-cho-dung-yen/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bb0cd01a3edb03cf5e1403ea8bb3fb8f3f3ba348 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/axe-cho-dung-yen/rang/chay.sh E2: bo qua baseline: tep _acceptance/axe-cho-dung-yen/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bb0cd01a3edb03cf5e1403ea8bb3fb8f3f3ba348 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/axe-cho-dung-yen/rang/chay.sh E3: bo qua baseline: tep _acceptance/axe-cho-dung-yen/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bb0cd01a3edb03cf5e1403ea8bb3fb8f3f3ba348 — eval moi, chay tren code cu khong phan biet gi
- E4_DB_LANE=c2 E4_DB_PORT=5591 bash _acceptance/axe-cho-dung-yen/rang/chay.sh E4: bo qua baseline: tep _acceptance/axe-cho-dung-yen/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bb0cd01a3edb03cf5e1403ea8bb3fb8f3f3ba348 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/axe-cho-dung-yen/rang/chay.sh E5: bo qua baseline: tep _acceptance/axe-cho-dung-yen/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bb0cd01a3edb03cf5e1403ea8bb3fb8f3f3ba348 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: lich su round 1 khong nam trong dau vao round nay; xem run-log.jsonl.
Round 2: E5 do — lan gop origin/main 29868e7b lam cu bang chung cua so-chu-nha va tin-rao-giu-gia-tri-rieng, can ghim lai tren commit sau lan gop. `DATABASE_URL= make e2e` chua ra ket qua sau ~32 phut (cannotRun), nen verdict BLOCKED; can doc lai file output cua tac vu nen bqxwsew0i.
