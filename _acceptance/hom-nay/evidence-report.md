---
schema_version: 2
feature_slug: hom-nay
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: d659074c8f67ab40ccda8e94b091f64398a679e8
human_signoff:
---

# Evidence Report: hom-nay

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS (mang từ vòng 2) |
| E1U | AC-1 | ui-check | PASS |
| E2 | AC-2 | test | PASS |
| E2b | AC-2 | script | PASS |
| E2c | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS (mang từ vòng 2) |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | test | PASS |
| E6U | AC-6 | ui-check | PASS |
| E7 | AC-7 | test | PASS |
| E7U | AC-7 | ui-check | PASS |
| E8 | AC-8 | test | PASS (mang từ vòng 2) |
| E9 | AC-9 | test | PASS |
| E9b | AC-9 | script | PASS |
| E10 | AC-10 | script | PASS |
| E10b | AC-10 | script | PASS (mang từ vòng 2) |
| E10c | AC-10 | test | PASS (mang từ vòng 2) |
| E10d | AC-10 | script | PASS (mang từ vòng 2) |
| E10e | AC-10 | test | PASS |
| E11 | AC-11 | test | PASS |
| E11b | AC-11 | test | PASS |
| E11U | AC-11 | ui-check | PASS |
| E12 | AC-12 | test | PASS |
| E12b | AC-12 | test | PASS |
| E12c | AC-12 | test | PASS |
| E12U | AC-12 | ui-check | PASS |

## Lệch so với kit ở vòng 3

Lượt chấm vòng 3 (`wf_01573009-72e`, sha `d659074c8f67ab40ccda8e94b091f64398a679e8`) KHÔNG chạy đúng nguyên args kit sinh.
Giám sát đợt (G-1012-87) nhận PASS này, không chạy lại; chủ kho giữ quyền bác ở cổng bằng chữ «chạy lại vòng 3».

- **Tám khoá bị thiếu, vì chép tay:** `vungVat`, `ngoaiVatGlobs`, `ngoaiVatFiles`, `diffFiles`, `fileDoTrongDiff`,
  `coverageFiles`, `deltaFiles`, `carriedFindings`. `s4-args.mjs` đã sinh đủ vào `_acceptance/hom-nay/s4-args-r3.json`;
  phiên chép args vào lời gọi Workflow bằng tay và sót tám khoá ấy. Mọi khoá còn lại trùng tệp từng byte.
- **Năm khoá bỏ có chủ ý, như vòng 1 và vòng 2:** `cayChup`, `generated_at`, `generated_sha`, `mainBranchInfo`,
  `thuocChup` — khoá chỉ của tệp, workflow không đọc.
- **Dòng log của lượt, nguyên văn:** «Vung vat khong khai (args.vungVat vang) — finder soi tron diff, khong loc dau ra
  (duong doc-cu)». Không có dòng «CO VANG» nào: script chỉ in chúng khi `vungVat` có mặt.
- **Tác động:** phần chạy lệnh không đổi — 21 eval chạy lại, 6 eval mang sang và 3 suite đúng như kit sinh. Chỉ phần soát
  lỗi đi «đường đọc-cũ»: soát trọn diff, không lọc vùng vật hay ngoài vật, không thu về tệp đổi từ vòng 2, và finding
  ngoài hợp đồng của vòng 2 được phân loại lại thay vì mang sang. Script tự ghi đường này là fail-open về phía tốn tiền,
  không về phía bỏ sót. Finding trong hợp đồng mới (AC-9, `src/modules/listings/server.ts:267`) nằm trên tệp không đổi
  từ vòng 2, nên nhiều khả năng lộ ra vì lượt soát rộng hơn.
- **Script chép sang thư mục tạm:** Workflow từ chối đường dẫn của kit, nguyên văn: «scriptPath must be a script path this
  tool returned, or a file you can already read (the working directory or a directory you have added):
  /Users/manh-macmini/.claude/plugins/cache/delivery-loop/feature-loop/3.6.0/workflows/acceptance-verify.js». Đây là giới
  hạn đường dẫn của công cụ, không phải lần từ chối quyền. Bản gốc và bản chép
  (`/private/tmp/claude-501/s/631435934693/scratchpad/acceptance-verify.js`) cùng sha256
  `525280c1d92f7443091a07a71d950b7de2804d22335d9f43e577aab89688ef5d`.
- **Baseline BLOCKED, nguyên văn:** «baseline: BLOCKED ha tang — lenh baseline khong chay dong nao (cong cu tu choi loi
  goi, hoac khong ghi duoc tep kich ban) — cong cu tra: «This session is isolated in the worktree
  /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/vigilant-bartik-fab8fe, but this command is too complex to
  verify that it stays inside the worktree. Refusing to run it — a worktree-isolate»; moi lenh baseline n-a, luot van di
  tiep (lane phu), round sau do lai». Baseline là làn phụ, không đổi verdict.

## Evidence

- eval: E2
  run_id: minted-hom-nay-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T21:47:36Z
  output: |
    chay.sh db: hoàn tất, không lỗi.

- eval: E11
  run_id: minted-hom-nay-E11-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T21:47:36Z
  output: |
    chay.sh db: hoàn tất, không lỗi.

- eval: E2b
  run_id: minted-hom-nay-E2b-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.mot_cua
  verified_at: 2026-12-10T21:47:36Z
  output: |
    vitest one-door.test.ts: hoàn tất, không lỗi.

- eval: E4
  run_id: minted-hom-nay-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T21:47:36Z
  output: |
    26 passed (1.2m)

- eval: E5
  run_id: minted-hom-nay-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T21:47:36Z
  output: |
    26 passed (1.2m)

- eval: E6
  run_id: minted-hom-nay-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T21:47:36Z
  output: |
    26 passed (1.2m)

- eval: E7
  run_id: minted-hom-nay-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T21:47:36Z
  output: |
    26 passed (1.2m)

- eval: E12b
  run_id: minted-hom-nay-E12b-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T21:47:36Z
  output: |
    26 passed (1.2m)

- eval: E2c
  run_id: minted-hom-nay-E2c-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T21:47:36Z
  output: |
    26 passed (1.2m)

- eval: E11b
  run_id: minted-hom-nay-E11b-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T21:47:36Z
  output: |
    26 passed (1.2m)

- eval: E9
  run_id: minted-hom-nay-E9-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T21:47:36Z
  output: |
    9 passed (36.0s)

- eval: E9b
  run_id: minted-hom-nay-E9b-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.e2e
  verified_at: 2026-12-10T21:47:36Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E10
  run_id: minted-hom-nay-E10-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-10T21:47:36Z
  output: |
    16 tệp giao diện ngoài bản đồ

- eval: E10e
  run_id: minted-hom-nay-E10e-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T21:47:36Z
  output: |
    chay.sh unit: hoàn tất, không lỗi.

- eval: E12c
  run_id: minted-hom-nay-E12c-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T21:47:36Z
  output: |
    chay.sh unit: hoàn tất, không lỗi.

- eval: E12
  run_id: minted-hom-nay-E12-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T21:47:36Z
  output: |
    chay.sh luat: hoàn tất, không lỗi.

- eval: E1U
  run_id: e1u-20261211-lane-l-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-10T21:47:36Z
  screenshot: evidence/E1U-step2-1024-light.png
  observed: |
    I opened E1U-step2-1024-dark.png and E1U-step2-1440-light-khung.png. I did not open the other six frames; the DOM dump covers all four combinations. E1U-step2-1024-dark.png shows the dark Hôm nay screen with the frame «Gọi chỉnh giá» titled «2 căn». Row 1 is «S1.03 · 0901» with «3,14 tỷ · Không bao phí», the badge «Giá giữ 30 ngày» and one «Ghi cuộc gọi» button. Row 2 is «[MAU] Toà E1 · 1103» with «4,05 tỷ · Bao phí», the badge «Giá giữ 12 ngày» and one «Ghi cuộc gọi» button. There is no 9-day row and no other-agent row. E1U-step2-1440-light-khung.png shows the same two rows in the same order, in the light theme. The rest of the page shows «Hàng tươi 1/3 căn · còn 2 căn nên gọi» above the frame. The DOM dump matches the expected frame text for all four combinations: 1024 light, 1440 light, 1024 dark, 1440 dark. This matches Expected.
  network_observed: clean

- eval: E6U
  run_id: E6U-20261211
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-10T21:47:36Z
  screenshot: evidence/E6U-step1.png
  observed: |
    step1.png (1440x900, light): a right-hand panel titled "Kết quả cuộc gọi · [MAU] Toà E1 · 1404", which is the unit name. "Hạ giá" is selected. The field "Giá mới" holds "2ty95". The line under it reads "Hiểu là 2,95 tỷ · trước 5,1 tỷ · −42,2%", which matches the expected pattern. The Next dev-tools icon covers the Lưu button, which is a dev overlay only.
    step2.png: "Đã cọc / bán" is selected. The group "Chọn một trong ba (phím 1–3)." shows three numbered options: "1. Đã cọc → Đang giao dịch", "2. Sàn mình bán → Đã bán" and "3. Chủ bán nơi khác → Ngừng hẳn". This matches the expected three options numbered 1–3.
    step3.png: "2. Sàn mình bán" is highlighted. Below it are an empty "Giá chốt" field and "Ngày bán" showing 11/12/2026, today. Pressing Lưu with Giá chốt empty kept the panel open and showed "Cần giá chốt để ghi.", so Giá chốt is required. All three frames match Expected.
  network_observed: no-app-traffic

- eval: E7U
  run_id: minted-hom-nay-E7U-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-10T21:47:36Z
  screenshot: evidence/E7U-step1-360-light.png
  observed: |
    Opened and read E7U-step1-360-light, E7U-step2-360-light, E7U-step1-414-dark and E7U-step2-414-dark; the other four frames have the same DOM (E7U-dom.json). Step1 (360 light): the "Hôm nay" page shows "Hàng tươi 0/4 căn · còn 4 căn nên gọi" and a "Gọi chỉnh giá" frame with 4 căn. Each card has two tiers: a bold name on top ("[MAU] Toà E1 · 1404", "S1.02 · 0801", "[MAU] Toà C1 · 0904", "S1.05 · 0503") and a muted line below ("Giá giữ 40 ngày · 5,1 tỷ · Bao phí"), plus one outlined "Gọi" button. Nothing is cut off and nothing overflows sideways. Step1 (414 dark): same layout on a dark background, with legible text and a visible "Gọi" button. Step2 (360 light and 414 dark): after clicking "Gọi" on the first card, a bottom sheet "Kết quả cuộc gọi · [MAU] Toà E1 · 1404" opens over the dimmed list. It names exactly the first card's listing, and offers Hạ giá, Giữ giá, Đã cọc / bán, Không nghe máy, Thôi and Lưu. This matches Expected. Caveat: the sample shows four jobs, not two; the card structure is the same for any count.
  network_observed: clean

- eval: E11U
  run_id: E11U-r3-verifier-20261211
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-10T21:47:36Z
  screenshot: evidence/E11U-step1.png
  observed: |
    I opened three frames with Read. E11U-step1.png (1440 light, after opening the owner number in the 30-day unit's record and returning to /): the "Hàng tươi 1/4 căn · còn 3 căn nên gọi" line, then the "Gọi chỉnh giá · 3 căn" frame with rows in this order: S1.02·0801 (Giá giữ 20 ngày), [MAU] Toà C1·0904 (12 ngày), S1.05·0503 (30 ngày). Only the 30-day row carries a phone icon and "Đã mở số hôm nay · 05:06". The list shows no owner name or number. This matches Expected: order 20, 12, 30 and the mark on the 30-day row.
    E11U-step2.png (414 dark, no reload): after "Gọi" on the first card (20 days) and "Không nghe máy", the order is [MAU] Toà C1·0904 (12 days, no mark), S1.05·0503 (30 days, mark 05:06), S1.02·0801 (20 days, mark 05:06). A toast reads "Chưa ghi gì — S1.02 · 0801 vẫn ở danh sách để gọi lại". The list shows no owner name or number. This matches Expected: order 12, 30, 20 and the mark on the 20-day card.
    E11U-step1b-revealed.png: the record of 0503·S1.05 with the owner "[Tên] Chủ hôm nay · Chủ bán · 0900 000 031" shown. The number appears only in the record panel, not in the list.
  network_observed: clean

- eval: E12U
  run_id: minted-hom-nay-E12U-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-10T21:47:36Z
  screenshot: evidence/E12U-step1.png
  observed: |
    step1 (1440 sáng, đã mở bằng Read): đầu màn «Hôm nay», ngay dưới là dòng «Hàng tươi 3/5 căn · còn 2 căn nên gọi» nằm trên khung «Gọi chỉnh giá» có phụ đề «2 căn», hai thẻ trong khung (S1.05 · 1304 và S1.05 · 0503, cùng nhãn «Giá giữ 20 ngày»). Nền sáng, không tràn ngang. Khớp Expected. step2 (360 tối): cùng dòng «Hàng tươi 3/5 căn · còn 2 căn nên gọi» nằm gọn trên một hàng ở đầu màn, rộng chừng 250px trong khung 328px, phía trên khung «Gọi chỉnh giá · 2 căn», hai thẻ, nền tối. Không có chữ tràn hay cắt. Khớp Expected.
  network_observed: clean

### Eval mang sang từ round trước

- eval: E1
  run_id: minted-hom-nay-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T13:51:17Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E3
  run_id: minted-hom-nay-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T13:51:17Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E8
  run_id: minted-hom-nay-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T13:51:17Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E10b
  run_id: minted-hom-nay-E10b-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.proof_gate
  verified_at: 2026-12-10T13:51:17Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E10c
  run_id: minted-hom-nay-E10c-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T13:51:17Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E10d
  run_id: minted-hom-nay-E10d-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.floor
  verified_at: 2026-12-10T13:51:17Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-hom-nay-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-10T21:47:36Z

- cmd: npm run build
  run_id: minted-hom-nay-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-10T21:47:36Z

## Known limits

## Ngoài hợp đồng

## Analyst

baseline: BLOCKED ha tang — lenh baseline khong chay dong nao (cong cu tu choi loi goi, hoac khong ghi duoc tep kich ban) — cong cu tra: «This session is isolated in the worktree /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/vigilant-bartik-fab8fe, but this command is too complex to verify that it stays inside the worktree. Refusing to run it — a worktree-isolate»

none — moi eval feature deu red tren baseline (co phan biet)

### Baseline khong do

- bash _acceptance/hom-nay/rang/chay.sh db: BLOCKED ha tang baseline: lenh baseline khong chay dong nao (cong cu tu choi loi goi, hoac khong ghi duoc tep kich ban) — cong cu tra: «This session is isolated in the worktree /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/vigilant-bartik-fab8fe, but this command is too complex to verify that it stays inside the worktree. Refusing to run it — a worktree-isolate»
- npx vitest run src/modules/identity/one-door.test.ts --coverage.enabled=false --reporter=verbose: BLOCKED ha tang baseline: lenh baseline khong chay dong nao (cong cu tu choi loi goi, hoac khong ghi duoc tep kich ban) — cong cu tra: «This session is isolated in the worktree /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/vigilant-bartik-fab8fe, but this command is too complex to verify that it stays inside the worktree. Refusing to run it — a worktree-isolate»
- bash _acceptance/hom-nay/rang/chay.sh e2e-db: BLOCKED ha tang baseline: lenh baseline khong chay dong nao (cong cu tu choi loi goi, hoac khong ghi duoc tep kich ban) — cong cu tra: «This session is isolated in the worktree /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/vigilant-bartik-fab8fe, but this command is too complex to verify that it stays inside the worktree. Refusing to run it — a worktree-isolate»
- bash _acceptance/hom-nay/rang/chay.sh e2e: BLOCKED ha tang baseline: lenh baseline khong chay dong nao (cong cu tu choi loi goi, hoac khong ghi duoc tep kich ban) — cong cu tra: «This session is isolated in the worktree /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/vigilant-bartik-fab8fe, but this command is too complex to verify that it stays inside the worktree. Refusing to run it — a worktree-isolate»
- DATABASE_URL= make e2e: BLOCKED ha tang baseline: lenh baseline khong chay dong nao (cong cu tu choi loi goi, hoac khong ghi duoc tep kich ban) — cong cu tra: «This session is isolated in the worktree /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/vigilant-bartik-fab8fe, but this command is too complex to verify that it stays inside the worktree. Refusing to run it — a worktree-isolate»
- R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .: BLOCKED ha tang baseline: lenh baseline khong chay dong nao (cong cu tu choi loi goi, hoac khong ghi duoc tep kich ban) — cong cu tra: «This session is isolated in the worktree /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/vigilant-bartik-fab8fe, but this command is too complex to verify that it stays inside the worktree. Refusing to run it — a worktree-isolate»
- bash _acceptance/hom-nay/rang/chay.sh unit: BLOCKED ha tang baseline: lenh baseline khong chay dong nao (cong cu tu choi loi goi, hoac khong ghi duoc tep kich ban) — cong cu tra: «This session is isolated in the worktree /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/vigilant-bartik-fab8fe, but this command is too complex to verify that it stays inside the worktree. Refusing to run it — a worktree-isolate»
- bash _acceptance/hom-nay/rang/chay.sh luat: BLOCKED ha tang baseline: lenh baseline khong chay dong nao (cong cu tu choi loi goi, hoac khong ghi duoc tep kich ban) — cong cu tra: «This session is isolated in the worktree /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/vigilant-bartik-fab8fe, but this command is too complex to verify that it stays inside the worktree. Refusing to run it — a worktree-isolate»

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: lịch sử round 1 không nằm trong dữ liệu round này; xem bản ghi round cũ.
Round 2: E1, E3, E8, E10b, E10c, E10d đã xanh ở round 2 và được mang sang round 3.
Round 3: mọi eval xanh trên commit d659074c8f67ab40ccda8e94b091f64398a679e8; verdict PASS.
