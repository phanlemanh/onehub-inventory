---
schema_version: 2
feature_slug: axe-cho-dung-yen
verdict: REJECT
failed_evals: ["E3","E6"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: c687499799982f8bbbb3890d273918fb5483f9e8
human_signoff:
---

# Evidence Report: axe-cho-dung-yen

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E1b | AC-2 | script | PASS |
| E2 | AC-3 | script | PASS |
| E3 | AC-4 | test | FAIL |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | ui-check | FAIL |

Lệnh fail không gắn eval: không có. Hai lệnh fail đều gắn eval: `bash _acceptance/axe-cho-dung-yen/rang/chay.sh E3` (E3) và `ui-check:E6` (E6).

## Evidence

- eval: E1
  run_id: minted-axe-cho-dung-yen-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/axe-cho-dung-yen/rang/chay.sh
  verified_at: 2026-12-08T20:40:25Z
  output: |
    chay.sh: chiều đỏ đỏ đúng — axe không chờ đứng yên: /var/folders/9d/08v498213jd2lcnpvdlky46m0000gn/T/tmp.6rONQ2cdHo/doi-cho.spec.ts:

- eval: E1b
  run_id: minted-axe-cho-dung-yen-E1b-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/axe-cho-dung-yen/rang/chay.sh
  verified_at: 2026-12-08T20:40:25Z
  output: |
    (cùng lệnh với E1, một lần chạy cho cả E1 và E1b)
    chay.sh: chiều đỏ đỏ đúng — axe không chờ đứng yên: /var/folders/9d/08v498213jd2lcnpvdlky46m0000gn/T/tmp.6rONQ2cdHo/doi-cho.spec.ts:

- eval: E2
  run_id: minted-axe-cho-dung-yen-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/axe-cho-dung-yen/rang/chay.sh
  verified_at: 2026-12-08T20:40:25Z
  output: |
    chay.sh: chiều đỏ đỏ đúng — dòng thêm ngoài phép: const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).disableRules(["color-contrast"]).analyze();

- eval: E3
  run_id: minted-axe-cho-dung-yen-E3-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/axe-cho-dung-yen/rang/chay.sh
  verified_at: 2026-12-08T20:40:25Z
  output: |
    12 hỏng: ca so-chu-nha.spec.ts:223 «bốn khổ…» hỏng ở cả bốn khổ (360, 414, 1024, 1440), mỗi khổ 3 lần lặp.
    Lỗi nằm ở tests/e2e/phone-list.ts:23 (regionReady → measure, gọi evaluateAll trên [data-slot="data-region"]),
    gọi từ openRecord (so-chu-nha.spec.ts:64) ở so-chu-nha.spec.ts:229.
    Dấu vết: node_modules/.cache/onehub-ket-qua/luot-e2e-47660/.../trace.zip

- eval: E4
  run_id: r1-l4-1-20261208204025
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/axe-cho-dung-yen/rang/chay.sh
  verified_at: 2026-12-08T20:40:25Z
  output: |
    chay.sh: 3 passed case(s) named «\[1440\].*than-ho-so»

- eval: E5
  run_id: minted-axe-cho-dung-yen-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/axe-cho-dung-yen/rang/chay.sh
  verified_at: 2026-12-08T20:40:25Z
  output: |
    chay.sh: bằng chứng của tin-rao-giu-gia-tri-rieng còn mới ở c6874997

- eval: E6
  run_id: minted-axe-cho-dung-yen-E6-r1
  exit_code: 1
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-08T20:40:25Z
  screenshot: /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/cranky-mendel-69f83b/.acceptance-runs/tin-rao-giu-gia-tri-rieng/evidence/E2b-1024.png
  observed: |
    I opened every picture the run wrote with Read, and they are under .acceptance-runs/tin-rao-giu-gia-tri-rieng/evidence/. E2b-1024.png: the grid shows the cell «72,5 m²» with a pencil icon, and there is no toast or «Hoàn tác» on the frame. E2b-1440.png: «72,5 m²» plus the toast «Đã đổi Diện tích căn 1101: 72,5 m².» and a «Hoàn tá…» button clipped by the dev badge. E3-360, E3-414, E3-1024 and E3-1440: the unit section reads Phòng ngủ 3, Diện tích 72,5 m², Tầng 15A, Hướng Tây Bắc and Loại hình Nhà phố, with dot and «Sàn gõ» after each typed value. E4-360 and E4-1440: record 1303 has a single dot after 78,5 m² («Sàn gõ») in the normal text colour, and no other value has a mark. E5-1440: row 1303 reads 75 m² with no dot, and the toast says «(Theo danh mục)». E5-360: the record's Diện tích is 75 m² with no mark. E8-1440: the import preview has one dot on 57.7 and none on 68.5. E8-360: the page says «Màn này dùng trên máy tính.», with no file area and no dot. E14b-360 and E14b-414 (light and dark): sold unit 0606 shows the lock line «Căn đã bán, không sửa» in the «Sửa» place and a plain foot line «Căn đã bán, không hỏi đầu chủ», with no dimmed button. E14b-1440-light and E14b-1440-dark: both frames are caught mid-fade, so the semi-transparent panel is overprinted on the grid and «Thêm căn» sits on the panel header. The two quiet lines are only faintly legible. E15b-320, E15b-360 and E15b-1440 (light and dark): status and price are on one line, the labels column is narrow, the «Quá 14 ngày — nên xác nhận lại» line is amber, and at 1440 the «Pháp lý» row has an amber dot. The 320 and 360 frames end above the listings section, so two even lines per listing at 320 is not visible.
  network_observed: n-a (driver)
  output: |
    Per-id verdicts on the pictures (tin-rao-giu-gia-tri-rieng): E3 PASS, E4 PASS, E5 PASS, E8 PASS.
    E2b FAIL on the picture: at 1024 no saved notice and no «Hoàn tác» on the frame (at 1440 the button is clipped by the dev badge).
    E14b FAIL on the picture: the 1440 light and dark frames are caught mid-transition, panel overprinted on the grid.
    E15b FAIL on the picture: the 320 and 360 frames cut off above the listings section, so two even lines per listing at 320 and the dot at 320 cannot be confirmed.
    All seven chay.sh runs passed their case counts; the Playwright assertions passed, but three ids do not meet their own picture checks.

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-axe-cho-dung-yen-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-08T20:40:25Z

- cmd: npm run build
  run_id: minted-axe-cho-dung-yen-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-08T20:40:25Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-axe-cho-dung-yen-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-08T20:40:25Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet): không đo được; cả năm lệnh baseline đều không chạy được trên diffBase (xem dưới), nên không có eval nào được chứng minh là không phân biệt.

Baseline khong do:
- bash _acceptance/axe-cho-dung-yen/rang/chay.sh E1: bo qua baseline: tep _acceptance/axe-cho-dung-yen/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 4682a2bee07e12c7b9b4fc79b58e91a377f0a72b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/axe-cho-dung-yen/rang/chay.sh E2: bo qua baseline: tep _acceptance/axe-cho-dung-yen/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 4682a2bee07e12c7b9b4fc79b58e91a377f0a72b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/axe-cho-dung-yen/rang/chay.sh E3: bo qua baseline: tep _acceptance/axe-cho-dung-yen/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 4682a2bee07e12c7b9b4fc79b58e91a377f0a72b — eval moi, chay tren code cu khong phan biet gi
- E4_DB_LANE=c2 E4_DB_PORT=5591 bash _acceptance/axe-cho-dung-yen/rang/chay.sh E4: bo qua baseline: tep _acceptance/axe-cho-dung-yen/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 4682a2bee07e12c7b9b4fc79b58e91a377f0a72b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/axe-cho-dung-yen/rang/chay.sh E5: bo qua baseline: tep _acceptance/axe-cho-dung-yen/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 4682a2bee07e12c7b9b4fc79b58e91a377f0a72b — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E3, E6 failed — E3: ca «bốn khổ» của so-chu-nha hỏng ở cả bốn khổ vì lỗi evaluateAll tại phone-list.ts:23 (regionReady, gọi từ openRecord); E6: E2b, E14b, E15b của tin-rao-giu-gia-tri-rieng không đạt kiểm tra bằng ảnh dù các lệnh chạy xanh. Returned to implementation.
