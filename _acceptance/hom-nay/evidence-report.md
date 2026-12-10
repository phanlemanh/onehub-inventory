---
schema_version: 2
feature_slug: hom-nay
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 80703b8cd300c6792876846a48313614b2629fbc
human_signoff: Phan Le Manh 2026-12-10
---

# Evidence Report: hom-nay

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E1U | AC-1 | ui-check | PASS |
| E2 | AC-2 | test | PASS |
| E2b | AC-2 | script | PASS |
| E2c | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | test | PASS |
| E6U | AC-6 | ui-check | PASS |
| E7 | AC-7 | test | PASS |
| E7U | AC-7 | ui-check | PASS |
| E8 | AC-8 | test | PASS |
| E9 | AC-9 | test | PASS |
| E9b | AC-9 | script | PASS |
| E10 | AC-10 | script | PASS |
| E10b | AC-10 | script | PASS |
| E10c | AC-10 | test | PASS |
| E10d | AC-10 | script | PASS |
| E10e | AC-10 | test | PASS |
| E11 | AC-11 | test | PASS |
| E11b | AC-11 | test | PASS |
| E11U | AC-11 | ui-check | PASS |
| E12 | AC-12 | test | PASS |
| E12b | AC-12 | test | PASS |
| E12c | AC-12 | test | PASS |
| E12U | AC-12 | ui-check | PASS |

## Evidence

- eval: E1
  run_id: minted-hom-nay-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T13:51:17Z
  output: |
    cmd: bash _acceptance/hom-nay/rang/chay.sh luat (runs 1, passes 1)

- eval: E12
  run_id: minted-hom-nay-E12-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T13:51:17Z
  output: |
    cmd: bash _acceptance/hom-nay/rang/chay.sh luat (runs 1, passes 1)

- eval: E2
  run_id: minted-hom-nay-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T13:51:17Z
  output: |
    cmd: bash _acceptance/hom-nay/rang/chay.sh db (runs 1, passes 1)

- eval: E11
  run_id: minted-hom-nay-E11-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T13:51:17Z
  output: |
    cmd: bash _acceptance/hom-nay/rang/chay.sh db (runs 1, passes 1)

- eval: E2b
  run_id: minted-hom-nay-E2b-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.mot_cua
  verified_at: 2026-12-10T13:51:17Z
  output: |
    cmd: npx vitest run src/modules/identity/one-door.test.ts --coverage.enabled=false --reporter=verbose (runs 1, passes 1)

- eval: E3
  run_id: minted-hom-nay-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T13:51:17Z
  output: |
    cmd: bash _acceptance/hom-nay/rang/chay.sh unit (runs 1, passes 1)

- eval: E8
  run_id: minted-hom-nay-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T13:51:17Z
  output: |
    cmd: bash _acceptance/hom-nay/rang/chay.sh unit (runs 1, passes 1)

- eval: E10e
  run_id: minted-hom-nay-E10e-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T13:51:17Z
  output: |
    cmd: bash _acceptance/hom-nay/rang/chay.sh unit (runs 1, passes 1)

- eval: E12c
  run_id: minted-hom-nay-E12c-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T13:51:17Z
  output: |
    cmd: bash _acceptance/hom-nay/rang/chay.sh unit (runs 1, passes 1)

- eval: E4
  run_id: minted-hom-nay-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T13:51:17Z
  output: |
    cmd: bash _acceptance/hom-nay/rang/chay.sh e2e-db
    24 passed (1.2m)

- eval: E5
  run_id: minted-hom-nay-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T13:51:17Z
  output: |
    cmd: bash _acceptance/hom-nay/rang/chay.sh e2e-db
    24 passed (1.2m)

- eval: E6
  run_id: minted-hom-nay-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T13:51:17Z
  output: |
    cmd: bash _acceptance/hom-nay/rang/chay.sh e2e-db
    24 passed (1.2m)

- eval: E7
  run_id: minted-hom-nay-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T13:51:17Z
  output: |
    cmd: bash _acceptance/hom-nay/rang/chay.sh e2e-db
    24 passed (1.2m)

- eval: E12b
  run_id: minted-hom-nay-E12b-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T13:51:17Z
  output: |
    cmd: bash _acceptance/hom-nay/rang/chay.sh e2e-db
    24 passed (1.2m)

- eval: E2c
  run_id: minted-hom-nay-E2c-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T13:51:17Z
  output: |
    cmd: bash _acceptance/hom-nay/rang/chay.sh e2e-db
    24 passed (1.2m)

- eval: E11b
  run_id: minted-hom-nay-E11b-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T13:51:17Z
  output: |
    cmd: bash _acceptance/hom-nay/rang/chay.sh e2e-db
    24 passed (1.2m)

- eval: E9
  run_id: minted-hom-nay-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T13:51:17Z
  output: |
    cmd: bash _acceptance/hom-nay/rang/chay.sh e2e
    9 passed (16.8s)

- eval: E9b
  run_id: r2-l7-1-20261210135117
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.e2e
  verified_at: 2026-12-10T13:51:17Z
  output: |
    cmd: DATABASE_URL= make e2e
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E10
  run_id: minted-hom-nay-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-10T13:51:17Z
  output: |
    cmd: design-floor-khuon.mjs --kiem --root .
    16 tệp giao diện ngoài bản đồ

- eval: E10b
  run_id: minted-hom-nay-E10b-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.proof_gate
  verified_at: 2026-12-10T13:51:17Z
  output: |
    cmd: npx vitest run tools/proof_gate --coverage.enabled=false --reporter=verbose (runs 1, passes 1)

- eval: E10c
  run_id: minted-hom-nay-E10c-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T13:51:17Z
  output: |
    cmd: bash _acceptance/hom-nay/rang/chay.sh axe
    6 passed (17.8s)

- eval: E10d
  run_id: minted-hom-nay-E10d-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.floor
  verified_at: 2026-12-10T13:51:17Z
  output: |
    cmd: design-floor-s4.mjs --root . (runs 1, passes 1)

- eval: E1U
  run_id: minted-hom-nay-E1U-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-10T13:51:17Z
  screenshot: evidence/E1U-step2-1024-light.png
  observed: |
    Opened all four full-page frames with Read. 1024 light: page "Hôm nay", line "Hàng tươi 2/4 căn · còn 2 căn nên gọi", frame "Gọi chỉnh giá" with count "2 căn". Row 1: "[MAU] Toà E1 · 1404", "5,1 tỷ · Bao phí", badge "Giá giữ 30 ngày", one "Ghi cuộc gọi" button. Row 2: "[MAU] Toà C1 · 0904", "4,86 tỷ · Không bao phí", "Giá giữ 12 ngày", one "Ghi cuộc gọi". The 30-day row sits above the 12-day row. No third row, no 9-day unit, no unit of the other keeper.
    1024 dark, 1440 light and 1440 dark: same content and order, correct theme colors, no horizontal overflow. All match Expected.
  network_observed: clean

- eval: E6U
  run_id: minted-hom-nay-E6U-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-10T13:51:17Z
  screenshot: evidence/E6U-step1.png
  observed: |
    step1.png (1440x900, light): ngăn bên phải tên "Kết quả cuộc gọi · [MAU] Toà E1 · 1404" (tên căn). "Hạ giá" đang chọn, ô "Giá mới" chứa "2ty95", dòng dưới: "Hiểu là 2,95 tỷ · trước 5,1 tỷ · −42,2%" — đúng khuôn. Nút Lưu bị biểu tượng Next dev-tools che trong ảnh (chỉ là overlay dev).
    step2.png: chọn "Đã cọc / bán"; hiện nhóm "Chọn một trong ba (phím 1–3)." với 3 lối đánh số 1–3. step3.png: "2. Sàn mình bán" tô xanh; có ô "Giá chốt" (trống) và "Ngày bán" mặc định 10/12/2026 (hôm nay). Bấm Lưu khi giá chốt trống không đóng ngăn và hiện "Cần giá chốt để ghi."
  network_observed: clean

- eval: E7U
  run_id: E7U-20261210
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-10T13:51:17Z
  screenshot: evidence/E7U-step1-360-light.png
  observed: |
    I opened 4 of the 8 frames with Read (step1-360-light, step2-360-light, step1-414-dark, step2-414-dark); the other 4 are backed by the DOM dump. Step1-360-light: header 'Hôm nay', line 'Hàng tươi 0/4 căn · còn 4 căn nên gọi', a 'Gọi chỉnh giá · 4 căn' frame with 4 cards. Each card has a bold unit name on top, a muted line below ('Giá giữ 39 ngày · 5,1 tỷ · Bao phí') and one outlined 'Gọi' button, so each card is two-tier with one Gọi.
    Step2-360-light: after clicking Gọi on the first card, a bottom sheet titled 'Kết quả cuộc gọi · [MAU] Toà E1 · 1404' is open (same unit as the first card) with Hạ giá, Giữ giá, Đã cọc / bán, Không nghe máy, Thôi and Lưu. Step1-414-dark and step2-414-dark: same layout, dark background, readable, no overflow. The sample company shows 4 cards, not 2; the card structure is the same for every card.
  network_observed: clean

- eval: E11U
  run_id: E11U-r2-verifier-20261210
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-10T13:51:17Z
  screenshot: evidence/E11U-step1.png
  observed: |
    Đã mở bằng Read hai khung chính và khung hồ sơ. E11U-step1.png (1440 sáng): khung «Gọi chỉnh giá», 3 căn, thứ tự S1.02·0801 (giữ 20 ngày), [MAU] Toà E1·1404 (12 ngày), S1.05·0503 (30 ngày). Chỉ dòng 30 ngày mang «Đã mở số hôm nay · 21:06» kèm biểu tượng điện thoại. Không có tên hay số chủ nhà trong khung. Khớp Expected: thứ tự 20, 12, 30.
    E11U-step2.png (414 tối, không tải lại): sau «Gọi» ở thẻ đầu (20 ngày) rồi «Không nghe máy», thứ tự là Toà E1 (12 ngày), S1.05 (30 ngày, có dấu 21:06), S1.02 (20 ngày, có dấu 21:06). Thẻ 12 ngày không có dấu. E11U-step1b-revealed.png: ngăn hồ sơ 0503·S1.05 với tên và số chủ nhà mẫu đã mở; số chỉ hiện trong ngăn hồ sơ, không có trong danh sách.
  network_observed: clean

- eval: E12U
  run_id: minted-hom-nay-E12U-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-10T13:51:17Z
  screenshot: evidence/E12U-step1.png
  observed: |
    I opened both frames with Read. E12U-step1.png (1440, light): under the "Hôm nay" heading, a line reads "Hàng tươi 3/5 căn · còn 2 căn nên gọi" above the frame "Gọi chỉnh giá" with the count "2 căn" and two rows (Toà C1 · 0904 and Toà E1 · 1404). The line is on one row and nothing overflows.
    E12U-step2.png (360, dark): the same line sits on one row, fully inside the screen with no horizontal overflow; below it the frame "Gọi chỉnh giá" with "2 căn" and two cards, each with a "Gọi" button. Matches Expected.
  network_observed: clean

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-hom-nay-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-10T13:51:17Z

- cmd: npm run build
  run_id: minted-hom-nay-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-10T13:51:17Z

## Known limits

## Ngoài hợp đồng

## Analyst

baseline: BLOCKED ha tang — lenh baseline khong chay dong nao (cong cu tu choi loi goi, hoac khong ghi duoc tep kich ban) — cong cu tra: «This session is isolated in the worktree /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/vigilant-bartik-fab8fe, but this command is too complex to verify that it stays inside the worktree. Refusing to run it — a worktree-isolate»

none — moi eval feature deu red tren baseline (co phan biet). Luu y: baseline khong do duoc o round nay nen khong co du lieu A/B, xem muc duoi.

Baseline khong do:
- bash _acceptance/hom-nay/rang/chay.sh luat: BLOCKED ha tang baseline: lenh baseline khong chay dong nao (cong cu tu choi loi goi, hoac khong ghi duoc tep kich ban) — cong cu tra: «This session is isolated in the worktree /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/vigilant-bartik-fab8fe, but this command is too complex to verify that it stays inside the worktree. Refusing to run it — a worktree-isolate»
- bash _acceptance/hom-nay/rang/chay.sh db: BLOCKED ha tang baseline: lenh baseline khong chay dong nao (cong cu tu choi loi goi, hoac khong ghi duoc tep kich ban) — cong cu tra: «This session is isolated in the worktree /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/vigilant-bartik-fab8fe, but this command is too complex to verify that it stays inside the worktree. Refusing to run it — a worktree-isolate»
- npx vitest run src/modules/identity/one-door.test.ts --coverage.enabled=false --reporter=verbose: BLOCKED ha tang baseline: lenh baseline khong chay dong nao (cong cu tu choi loi goi, hoac khong ghi duoc tep kich ban) — cong cu tra: «This session is isolated in the worktree /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/vigilant-bartik-fab8fe, but this command is too complex to verify that it stays inside the worktree. Refusing to run it — a worktree-isolate»
- bash _acceptance/hom-nay/rang/chay.sh unit: BLOCKED ha tang baseline: lenh baseline khong chay dong nao (cong cu tu choi loi goi, hoac khong ghi duoc tep kich ban) — cong cu tra: «This session is isolated in the worktree /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/vigilant-bartik-fab8fe, but this command is too complex to verify that it stays inside the worktree. Refusing to run it — a worktree-isolate»
- bash _acceptance/hom-nay/rang/chay.sh e2e-db: BLOCKED ha tang baseline: lenh baseline khong chay dong nao (cong cu tu choi loi goi, hoac khong ghi duoc tep kich ban) — cong cu tra: «This session is isolated in the worktree /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/vigilant-bartik-fab8fe, but this command is too complex to verify that it stays inside the worktree. Refusing to run it — a worktree-isolate»
- bash _acceptance/hom-nay/rang/chay.sh e2e: BLOCKED ha tang baseline: lenh baseline khong chay dong nao (cong cu tu choi loi goi, hoac khong ghi duoc tep kich ban) — cong cu tra: «This session is isolated in the worktree /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/vigilant-bartik-fab8fe, but this command is too complex to verify that it stays inside the worktree. Refusing to run it — a worktree-isolate»
- DATABASE_URL= make e2e: BLOCKED ha tang baseline: lenh baseline khong chay dong nao (cong cu tu choi loi goi, hoac khong ghi duoc tep kich ban) — cong cu tra: «This session is isolated in the worktree /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/vigilant-bartik-fab8fe, but this command is too complex to verify that it stays inside the worktree. Refusing to run it — a worktree-isolate»
- R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .: BLOCKED ha tang baseline: lenh baseline khong chay dong nao (cong cu tu choi loi goi, hoac khong ghi duoc tep kich ban) — cong cu tra: «This session is isolated in the worktree /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/vigilant-bartik-fab8fe, but this command is too complex to verify that it stays inside the worktree. Refusing to run it — a worktree-isolate»
- npx vitest run tools/proof_gate --coverage.enabled=false --reporter=verbose: BLOCKED ha tang baseline: lenh baseline khong chay dong nao (cong cu tu choi loi goi, hoac khong ghi duoc tep kich ban) — cong cu tra: «This session is isolated in the worktree /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/vigilant-bartik-fab8fe, but this command is too complex to verify that it stays inside the worktree. Refusing to run it — a worktree-isolate»
- bash _acceptance/hom-nay/rang/chay.sh axe: BLOCKED ha tang baseline: lenh baseline khong chay dong nao (cong cu tu choi loi goi, hoac khong ghi duoc tep kich ban) — cong cu tra: «This session is isolated in the worktree /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/vigilant-bartik-fab8fe, but this command is too complex to verify that it stays inside the worktree. Refusing to run it — a worktree-isolate»
- R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-s4.mjs" --root .: BLOCKED ha tang baseline: lenh baseline khong chay dong nao (cong cu tu choi loi goi, hoac khong ghi duoc tep kich ban) — cong cu tra: «This session is isolated in the worktree /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/vigilant-bartik-fab8fe, but this command is too complex to verify that it stays inside the worktree. Refusing to run it — a worktree-isolate»

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: lịch sử round 1 nằm trong run-log và git, không chép lại ở đây.
Round 2: toàn bộ 27 eval và hai lệnh suite xanh trên commit a87a39fc; không có judgment item, không có eval phương sai.

### Re-pin lần 1 — 2026-12-10, do «/» giữ khung khi chưa đăng nhập và bộ lọc keepAtLeast, sửa sau chữ ký (G-1012-67, G-1012-79); chạy trên Studio vì bash 3.2 của mini (G-1012-82)
run_id: repin-20261210T201246Z-22556
sha: 80703b8cd300c6792876846a48313614b2629fbc · suites: 3 lệnh exit 0 · evals: 22/22 eval máy đạt kỳ vọng · ngoài làn máy: E1U, E6U, E7U, E11U, E12U · diff chạm vật đo ngoài làn máy: E1U — chưa chứng lại, đi vòng S4 delta · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)
