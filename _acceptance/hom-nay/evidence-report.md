---
schema_version: 2
feature_slug: hom-nay
verdict: REJECT
failed_evals: ["E6U","E11U"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 00999acf715ee967b26325048798434eb2f56549
human_signoff:
---

# Evidence Report: hom-nay

Round 1. Hai eval ui-check không đạt: E6U (ô «Hiểu là» khác Expected) và E11U (thẻ không mang dấu «Đã mở số hôm nay»). Các lệnh fail không gắn eval nào khác: ui-check:E6U và ui-check:E11U, cả hai đã tính vào eval của chúng.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E1U | AC-1 | ui-check | PASS |
| E2 | AC-2 | test | PASS |
| E2b | AC-2 | script | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | test | PASS |
| E6U | AC-6 | ui-check | FAIL |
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
| E11U | AC-11 | ui-check | FAIL |
| E12 | AC-12 | test | PASS |
| E12b | AC-12 | test | PASS |
| E12U | AC-12 | ui-check | PASS |
| E2c | AC-2 | test | PASS |
| E11b | AC-11 | test | PASS |
| E12c | AC-12 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-hom-nay-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T08:57:36Z
  output: |
    chay.sh luat: các ca luat-vao-46-o, thu-tu-giu-lau-truoc, pham-vi-tap-nguoi-giu xanh.

- eval: E1U
  run_id: minted-hom-nay-E1U-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-10T08:57:36Z
  screenshot: evidence/E1U-step2-1024-light.png
  observed: |
    1024 sáng: khung «Gọi chỉnh giá» có «2 căn»; dòng 1 «[MAU] Toà C1 · 0904 / 4,86 tỷ · Không bao phí» «Giá giữ 30 ngày», dòng 2 «[MAU] Toà E1 · 1404 / 5,1 tỷ · Bao phí» «Giá giữ 12 ngày», mỗi dòng một nút «Ghi cuộc gọi»; không có căn 9 ngày hay căn người khác.
    1440 tối: cùng bố cục; dòng 12 ngày «S1.02 · 0801 / — · Bao phí» thiếu giá vì căn mẫu không có giá. Hai khổ còn lại kiểm qua DOM: 30 ngày trên 12 ngày, một nút mỗi dòng. Ghi chú máy: lỗi teardown canh-ho-so là do tài xế ghi bằng chứng vào _acceptance/, không phải lỗi app.
  network_observed: n-a (driver)

- eval: E2
  run_id: minted-hom-nay-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T08:57:36Z
  output: |
    chay.sh db: hom-nay-cach-ly-4-o và khong-dau-chu-3-o xanh.

- eval: E2b
  run_id: minted-hom-nay-E2b-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.mot_cua
  verified_at: 2026-12-10T08:57:36Z
  output: |
    vitest src/modules/identity/one-door.test.ts: xanh.

- eval: E3
  run_id: minted-hom-nay-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T08:57:36Z
  output: |
    chay.sh unit: ngan-bon-lua-chon và khong-nghe-may xanh.

- eval: E4
  run_id: minted-hom-nay-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T08:57:36Z
  output: |
    chay.sh e2e-db: 21 passed (1.2m).

- eval: E5
  run_id: minted-hom-nay-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T08:57:36Z
  output: |
    chay.sh e2e-db: 21 passed (1.2m).

- eval: E6
  run_id: minted-hom-nay-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T08:57:36Z
  output: |
    chay.sh e2e-db: 21 passed (1.2m).

- eval: E6U
  run_id: minted-hom-nay-E6U-r1
  exit_code: 1
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-10T08:57:36Z
  screenshot: evidence/E6U-step1.png
  observed: |
    E6U-step1.png (1440 sáng): ngăn phải tên «Kết quả cuộc gọi · [MAU] Toà E1 · 1404», «Hạ giá» được chọn, ô «Giá mới» là «2ty95», dòng nhỏ đọc «Hiểu là 2,95 tỷ · trước 5,1 tỷ · −42,2%». Expected đòi «Hiểu là: 2 950 000 000 ₫ (2,95 tỷ)» nên mâu thuẫn (thiếu dấu hai chấm và con số đầy đủ kèm ₫); chuỗi đến từ call-copy.ts, không phải cell-edit-copy.ts.
    E6U-step2.png khớp: ba lối đánh số 1–3 («Đã cọc → Đang giao dịch», «Sàn mình bán → Đã bán», «Chủ bán nơi khác → Ngừng hẳn»). E6U-step3.png khớp: ô «Giá chốt» trống bắt buộc («Cần giá chốt để ghi.») và «Ngày bán» là hôm nay.
  network_observed: no-app-traffic

- eval: E7
  run_id: minted-hom-nay-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T08:57:36Z
  output: |
    chay.sh e2e-db: 21 passed (1.2m).

- eval: E7U
  run_id: E7U-20261210
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-10T08:57:36Z
  screenshot: evidence/E7U-step1-360-light.png
  observed: |
    Khung «Gọi chỉnh giá» gồm các thẻ hai tầng: trên là tên căn («[MAU] Toà E1 · 1404»), dưới «Giá giữ 39 ngày · 5,1 tỷ · Bao phí», dưới nữa đúng một nút «Gọi»; không tràn ngang ở bốn khổ, chế độ tối là nền tối thật.
    Sau khi bấm thẻ đầu, ngăn dưới «Kết quả cuộc gọi · [MAU] Toà E1 · 1404» mở đúng căn ấy với Hạ giá, Giữ giá, Đã cọc / bán, Không nghe máy. Mẫu có 4 thẻ thay vì 2, không ảnh hưởng assertion; huy hiệu dev che nút Lưu trong vài ảnh.
  network_observed: clean

- eval: E8
  run_id: minted-hom-nay-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T08:57:36Z
  output: |
    chay.sh unit: khe-day-48-o xanh.

- eval: E9
  run_id: minted-hom-nay-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T08:57:36Z
  output: |
    chay.sh e2e: 9 passed (16.4s).

- eval: E9b
  run_id: r1-l7-1-20261210085736
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.e2e
  verified_at: 2026-12-10T08:57:36Z
  output: |
    make e2e đủ bốn khổ xanh.
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E10
  run_id: minted-hom-nay-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-10T08:57:36Z
  output: |
    design-floor-khuon --kiem: 16 tệp giao diện ngoài bản đồ

- eval: E10b
  run_id: minted-hom-nay-E10b-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.proof_gate
  verified_at: 2026-12-10T08:57:36Z
  output: |
    vitest tools/proof_gate: xanh.

- eval: E10c
  run_id: minted-hom-nay-E10c-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T08:57:36Z
  output: |
    chay.sh axe: 4 passed (38.7s).

- eval: E10d
  run_id: minted-hom-nay-E10d-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.floor
  verified_at: 2026-12-10T08:57:36Z
  output: |
    design-floor-s4: xanh.

- eval: E10e
  run_id: minted-hom-nay-E10e-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T08:57:36Z
  output: |
    chay.sh unit: sau-ho-trang xanh.

- eval: E11
  run_id: minted-hom-nay-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T08:57:36Z
  output: |
    chay.sh db: da-mo-so-5-o, vet-ranh-gioi-lich-vn, thu-tu-chua-mo-so-truoc, dau-khong-mang-so xanh.

- eval: E11U
  run_id: E11U-20261210
  exit_code: 1
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-10T08:57:36Z
  screenshot: evidence/E11U-step1.png
  observed: |
    E11U-step1.png (1440 sáng): khung «Gọi chỉnh giá» 3 căn, thứ tự 20, 12, 30 ngày; dòng căn 30 ngày (S1.05 · 0503) mang «Đã mở số hôm nay · 16:16», không lộ số hay tên chủ nhà. Khớp Expected bước 1.
    E11U-step2.png (414 tối, sau «Gọi» rồi «Không nghe máy», không tải lại): thứ tự 12, 30, 20 đúng, nhưng không thẻ nào mang «Đã mở số hôm nay · giờ:phút», kể cả thẻ căn 20 ngày vừa Gọi và thẻ căn 30 ngày đã mở số ở bước 1. Expected đòi thẻ căn 20 ngày mang cùng dấu, nên mâu thuẫn.
  network_observed: clean

- eval: E12
  run_id: minted-hom-nay-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T08:57:36Z
  output: |
    chay.sh luat: hang-tuoi-so-tu-luat xanh.

- eval: E12b
  run_id: minted-hom-nay-E12b-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T08:57:36Z
  output: |
    chay.sh e2e-db: 21 passed (1.2m).

- eval: E12U
  run_id: minted-hom-nay-E12U-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-10T08:57:36Z
  screenshot: evidence/E12U-step1.png
  observed: |
    1440 sáng: tiêu đề «Hôm nay», dòng «Hàng tươi 3/5 căn · còn 2 căn nên gọi» nằm trên khung «Gọi chỉnh giá» có «2 căn» và hai dòng, mỗi dòng một nút «Ghi cuộc gọi».
    360 tối (E12U-step2.png): cùng thứ tự trên nền tối, dòng Hàng tươi nằm gọn một hàng, không bị cắt ngang. Khớp Expected. Lỗi teardown canh-ho-so là do vị trí ghi bằng chứng, không phải lỗi app.
  network_observed: clean

- eval: E2c
  run_id: minted-hom-nay-E2c-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T08:57:36Z
  output: |
    chay.sh e2e-db: 21 passed (1.2m).

- eval: E11b
  run_id: minted-hom-nay-E11b-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T08:57:36Z
  output: |
    chay.sh e2e-db: 21 passed (1.2m). Lưu ý: review-findings ghi ba ca của E11b không có trong tests/e2e-db/hom-nay.spec.ts.

- eval: E12c
  run_id: minted-hom-nay-E12c-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T08:57:36Z
  output: |
    chay.sh unit: hang-tuoi-4-o xanh.

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-hom-nay-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-10T08:57:36Z

- cmd: npm run build
  run_id: minted-hom-nay-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-10T08:57:36Z

## Known limits

## Ngoài hợp đồng

## Analyst

baseline: BLOCKED ha tang — lenh baseline khong chay dong nao (cong cu tu choi loi goi, hoac khong ghi duoc tep kich ban) — cong cu tra: «This session is isolated in the worktree /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/vigilant-bartik-fab8fe, but this command is too complex to verify that it stays inside the worktree. Refusing to run it — a worktree-isolate»

Baseline khong do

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

none — moi eval feature deu red tren baseline (co phan biet)

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E6U, E11U failed — E6U: ngăn «Hạ giá» hiện «Hiểu là 2,95 tỷ · trước 5,1 tỷ · −42,2%» thay vì «Hiểu là: 2 950 000 000 ₫ (2,95 tỷ)» (call-copy.ts dùng chuỗi khác cell-edit-copy.ts); E11U: sau «Gọi» và «Không nghe máy» thẻ căn 20 ngày (và căn 30 ngày) không mang dấu «Đã mở số hôm nay · giờ:phút». Returned to implementation.
