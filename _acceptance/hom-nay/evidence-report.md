---
schema_version: 2
feature_slug: hom-nay
verdict: REJECT
failed_evals: [E7U]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 96b0285b690c1616529332b8dd1c042698dc78f0
human_signoff:
---

# Evidence Report: hom-nay

Round 3. Nội dung thay toàn bộ round cũ; lịch sử round nằm ở mục Iterations.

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
| E7U | AC-7 | ui-check | FAIL |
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

Lệnh fail không gắn eval: `make check` (exit 2, lỗi ở bước lint: tệp chưa theo dõi `.e12u-scratch/e12u.spec.ts` sai định dạng Prettier). Lệnh `ui-check:E7U` thuộc eval E7U (nêu bên dưới).

## Evidence

- eval: E2
  run_id: minted-hom-nay-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T23:36:09Z
  output: |
    cmd: bash _acceptance/hom-nay/rang/chay.sh db (đã chạy; kết thúc không lỗi)

- eval: E11
  run_id: minted-hom-nay-E11-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T23:36:09Z
  output: |
    cmd: bash _acceptance/hom-nay/rang/chay.sh db (dùng chung lệnh với E2; kết thúc không lỗi)

- eval: E2b
  run_id: minted-hom-nay-E2b-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.mot_cua
  verified_at: 2026-12-10T23:36:09Z
  output: |
    cmd: npx vitest run src/modules/identity/one-door.test.ts --coverage.enabled=false --reporter=verbose (kết thúc không lỗi)

- eval: E4
  run_id: minted-hom-nay-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T23:36:09Z
  output: |
    26 passed (1.2m)

- eval: E5
  run_id: minted-hom-nay-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T23:36:09Z
  output: |
    26 passed (1.2m) (chung lệnh e2e-db)

- eval: E6
  run_id: minted-hom-nay-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T23:36:09Z
  output: |
    26 passed (1.2m) (chung lệnh e2e-db)

- eval: E7
  run_id: minted-hom-nay-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T23:36:09Z
  output: |
    26 passed (1.2m) (chung lệnh e2e-db)

- eval: E12b
  run_id: minted-hom-nay-E12b-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T23:36:09Z
  output: |
    26 passed (1.2m) (chung lệnh e2e-db)

- eval: E2c
  run_id: minted-hom-nay-E2c-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T23:36:09Z
  output: |
    26 passed (1.2m) (chung lệnh e2e-db)

- eval: E11b
  run_id: minted-hom-nay-E11b-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T23:36:09Z
  output: |
    26 passed (1.2m) (chung lệnh e2e-db)

- eval: E9
  run_id: minted-hom-nay-E9-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T23:36:09Z
  output: |
    9 passed (37.9s)

- eval: E9b
  run_id: b39d4xxa2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.e2e
  verified_at: 2026-12-10T23:36:09Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E10
  run_id: minted-hom-nay-E10-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-10T23:36:09Z
  output: |
    16 tệp giao diện ngoài bản đồ

- eval: E10e
  run_id: minted-hom-nay-E10e-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T23:36:09Z
  output: |
    cmd: bash _acceptance/hom-nay/rang/chay.sh unit (kết thúc không lỗi)

- eval: E12c
  run_id: minted-hom-nay-E12c-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T23:36:09Z
  output: |
    cmd: bash _acceptance/hom-nay/rang/chay.sh unit (chung lệnh với E10e; kết thúc không lỗi)

- eval: E12
  run_id: minted-hom-nay-E12-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T23:36:09Z
  output: |
    cmd: bash _acceptance/hom-nay/rang/chay.sh luat (kết thúc không lỗi)

- eval: E1U
  run_id: e1u-20261211-verify-lane-l
  exit_code: 0
  baseline: n-a
  verifier: ui-check
  verified_at: 2026-12-10T23:36:09Z
  screenshot: evidence/E1U-step1.png
  observed: |
    I opened with Read: E1U-step1.png (1024 light full page), E1U-step2-1440-dark-khung.png and E1U-step2-1024-light-khung.png. I did not open the other six images; the DOM dump covers all four size and theme combinations.
    - E1U-step1.png: the Hôm nay screen. The line "Hàng tươi 1/3 căn · còn 2 căn nên gọi" sits above the frame "Gọi chỉnh giá" with the count "2 căn". Row 1 is "S1.05 · 1304", "3,7 tỷ · Không bao phí", badge "Giá giữ 30 ngày" and one "Ghi cuộc gọi" button. Row 2 is "S1.03 · 0703", "4,43 tỷ · Không bao phí", badge "Giá giữ 12 ngày" and one "Ghi cuộc gọi" button. The 30-day row is above the 12-day row. There is no 9-day row and no other-agent row.
    - E1U-step2-1440-dark-khung.png: the same frame in the dark theme, with the same two rows in the same order and the same content.
    - E1U-step2-1024-light-khung.png: the same frame in the light theme, with the same two rows in the same order and the same content.
    - The DOM dump has identical frame text and exactly one "Ghi cuộc gọi" button per row for all four combinations. This matches Expected.
  network_observed: clean

- eval: E6U
  run_id: minted-hom-nay-E6U-r3
  exit_code: 0
  baseline: n-a
  verifier: ui-check
  verified_at: 2026-12-10T23:36:09Z
  screenshot: evidence/E6U-step1.png
  observed: |
    Read each saved frame. E6U-step1.png (1440x900, light): side drawer titled "Kết quả cuộc gọi · [MAU] Toà E1 · 1404" (named for the unit). "Hạ giá" is selected, the field "Giá mới" contains "2ty95", and below it the text "Hiểu là 2,95 tỷ · trước 5,1 tỷ · −42,2%" (the §3.2 form: understood price · previous price · minus percent). E6U-step2.png: "Đã cọc / bán" is selected and the follow-up step reads "Chọn một trong ba (phím 1–3)." with three numbered options: "1. Đã cọc → Đang giao dịch", "2. Sàn mình bán → Đã bán", "3. Chủ bán nơi khác → Ngừng hẳn". E6U-step3.png: "2. Sàn mình bán" is highlighted and two fields appear: "Giá chốt" (empty text input) and "Ngày bán" (date input showing 11/12/2026, DOM value 2026-12-11, today). Extra frame E6U-step3b-luu-trong.png: pressing Lưu with the empty Giá chốt leaves the drawer open, so the price is enforced as required. No inline error text or visible required marker is shown, and the input has no required attribute or aria-required (it is enforced in script). The Next dev-tools "N" badge overlaps the Lưu button in the corner; this is a dev-only overlay, not an app defect.
  network_observed: clean

- eval: E7U
  run_id: minted-hom-nay-E7U-r3
  exit_code: 1
  baseline: n-a
  verifier: ui-check
  verified_at: 2026-12-10T23:36:09Z
  screenshot: evidence/E7U-step1-360-light.png
  observed: |
    Opened / on the shared dev server http://127.0.0.1:3470 with Playwright chromium at 360 and 414 wide, light and dark. I read E7U-step1-360-light.png and E7U-step2-414-dark.png. Both show only the app shell: the top bar, the heading "Hôm nay", a blank body and the bottom tab bar (Hôm nay, Bảng hàng, Tài khoản). There is no card list, no "Gọi" button and no "Kết quả cuộc gọi" panel. The dark frame is dark and the light frame is light, but the content area is empty in both. The other six frames are not opened. Their DOM dump (E7U-dom.json) is identical: items=[], btnCount=0, dlg=null, overflow=0. The page body text is only the shell labels. This contradicts the Expected (two-tier cards with a "Gọi" button, and the panel of that listing open after the click). The Đầu chủ state with two jobs was not available on this server. SSR HTML for /, /?role=ListAgent and /?state=empty contains no data-slot="today-*" element at all.
  network_observed: clean
  output: |
    Server: port 3470 already served by `next dev -p 3470` of this worktree, so I did not start it and did not stop it. FAIL: no card list at 360/414 in either theme (items=0, expected cards with one "Gọi" each). FAIL: the "Gọi" button is missing (count 0), so the click and the "Kết quả cuộc gọi" panel (role=dialog) could not be checked (dlg=null). PASS: no horizontal overflow. The earlier E7U-dom.json from 05:33 showed 4 cards at 360 on a sample run, but this run shows none; old evidence treated as stale and overwritten. Cause of the empty list not found.

- eval: E11U
  run_id: minted-hom-nay-E11U-r3
  exit_code: 0
  baseline: n-a
  verifier: ui-check
  verified_at: 2026-12-10T23:36:09Z
  screenshot: evidence/E11U-step1.png
  observed: |
    E11U-step1.png (1440, light): the Hôm nay screen, "Gọi chỉnh giá, 3 căn" frame. Rows from top: S1.02 · 0801 "Giá giữ 20 ngày", [MAU] Toà E1 · 1404 "Giá giữ 12 ngày", [MAU] Toà C1 · 0904 "Giá giữ 30 ngày". The order is 20, 12, 30 as expected. Only the 30-day row carries "Đã mở số hôm nay · 06:58" (phone icon plus time). No phone number or owner name appears in the list.
    E11U-step1b-revealed.png (1440): record 0904 · [MAU] Toà C1, the owner panel showing "[Tên] Chủ hôm nay, Chủ bán, 0900 000 031". This confirms the number was opened for the 30-day listing.
    E11U-step2.png (414 dark, after «Gọi» then «Không nghe máy»): the list reads 12 days ([MAU] Toà E1 · 1404), 30 days (Toà C1 · 0904, with the mark "Đã mở số hôm nay · 06:58"), 20 days (S1.02 · 0801, with the mark "Đã mở số hôm nay · 06:58"). The order is 12, 30, 20 as expected. The 20-day card has the same mark. The marks show only the time, with no number or owner name. The toast reads "Chưa ghi gì — S1.02 · 0801 vẫn ở danh sách để gọi lại", which names the listing, not the owner.
    E11U-step2a-panel.png: saved, but I did not open it; the checks above rest on the DOM assertions and the other three frames.
    No frame contradicts Expected.
  network_observed: clean

- eval: E12U
  run_id: minted-hom-nay-E12U-r3
  exit_code: 0
  baseline: n-a
  verifier: ui-check
  verified_at: 2026-12-10T23:36:09Z
  screenshot: evidence/E12U-step1.png
  observed: |
    E12U-step1.png (1440 sáng): đầu màn có tiêu đề «Hôm nay», ngay dưới là dòng «Hàng tươi 3/5 căn · còn 2 căn nên gọi», rồi khung «Gọi chỉnh giá» với số đếm «2 căn» và đúng hai dòng căn ([MAU] Toà E1 · 1404 và · 1004, «Giá giữ 20 ngày», nút «Ghi cuộc gọi»). Giao diện sáng, không tràn ngang. E12U-step2.png (360 tối): nền tối, dòng «Hàng tươi 3/5 căn · còn 2 căn nên gọi» nằm gọn một hàng ngay trên khung «Gọi chỉnh giá», khung có «2 căn» và hai thẻ căn; không bị cắt hay tràn ngang. Cả hai khớp Expected.
  network_observed: clean

### Eval carry-forward (không chạy lại ở round 3)

- eval: E1
  run_id: minted-hom-nay-E1-r2
  exit_code: 0
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T13:51:17Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E3
  run_id: minted-hom-nay-E3-r2
  exit_code: 0
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T13:51:17Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E8
  run_id: minted-hom-nay-E8-r2
  exit_code: 0
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T13:51:17Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E10b
  run_id: minted-hom-nay-E10b-r2
  exit_code: 0
  verifier: config:executors.test.proof_gate
  verified_at: 2026-12-10T13:51:17Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E10c
  run_id: minted-hom-nay-E10c-r2
  exit_code: 0
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T13:51:17Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E10d
  run_id: minted-hom-nay-E10d-r2
  exit_code: 0
  verifier: config:executors.design.floor
  verified_at: 2026-12-10T13:51:17Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-hom-nay-SUITE-make_check-r3
  exit_code: 2
  verified_at: 2026-12-10T23:36:09Z
  note: lỗi ở bước lint, không gắn eval nào. Tệp chưa theo dõi `.e12u-scratch/e12u.spec.ts` (thư mục tạm của lượt ui-check E12U, chưa xoá được) bị Prettier báo sai định dạng.

- cmd: npm run build
  run_id: minted-hom-nay-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-10T23:36:09Z

## Known limits

## Ngoài hợp đồng

## Analyst

baseline: BLOCKED ha tang — lenh baseline khong chay dong nao (cong cu tu choi loi goi, hoac khong ghi duoc tep kich ban) — cong cu tra: «This session is isolated in the worktree /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/vigilant-bartik-fab8fe, but this command is too complex to verify that it stays inside the worktree. Refusing to run it — a worktree-isolate»

Eval không phân biệt: không đo được ở round này (baseline BLOCKED hạ tầng), nên không kết luận được eval nào xanh cả hai phía.

Baseline khong do:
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

## Hồ sơ các lượt của vòng 3 (dãy L ghi)

Vòng 3 có ba lượt khởi. Phán quyết REJECT ở đầu báo cáo này là của lượt thứ ba.

1. **Lượt bị trả: `wf_01573009-72e`** (PASS tại `d659074c`). Lượt này khởi thiếu 8 khoá args, nên chủ kho trả thẻ: «Trả lại: chạy lại vòng 3» (sổ `d-20261210T233459Z-80`).
2. **Lượt khởi hụt: `wf_a23f9c9c-00e`.** Khởi lúc 2026-12-10T23:38:01Z, dừng sau 5,5 giây, không có phán quyết, cây không đổi. Lượt này chạy bản script bọc (kit thêm một dòng). Giám sát chọn lối 2 (G-1012-92: script giữ nguyên byte, args đi qua lời gọi), nên lượt bị dừng. Run-log ghi lượt này một dòng `kind: khoi-hong`.
3. **Lượt chạy lại: `wf_32d8321b-89b`.** Khởi lúc 2026-12-10T23:41:51Z và chạy 30,6 phút.
   - Script là bản sao nguyên byte của `acceptance-verify.js` 3.6.0, sha256 `525280c1d92f7443091a07a71d950b7de2804d22335d9f43e577aab89688ef5d`.
   - Args là `s4-args-r3b.json` do kit sinh tại `96b0285b`, bỏ đúng 5 khoá chỉ dùng trong tệp: `cayChup`, `generated_at`, `generated_sha`, `mainBranchInfo`, `thuocChup`.

### Hai phép đối chiếu args của lượt `wf_32d8321b-89b`

**Phép 1 — trong phút đầu, lúc 23:42:20Z.** So input nguyên văn của lời gọi Workflow, lấy từ transcript phiên, với tệp kit sinh:

```
python3 -I $S/args_from_transcript.py <transcript phiên L>.jsonl $S/passed-r3b.json
python3 -I $S/compare_args.py $S/passed-r3b.json _acceptance/hom-nay/s4-args-r3b.json
```

Kết quả:
- truyền 27 khoá, kit sinh 32 khoá;
- phần kit sinh mà không truyền đúng bằng 5 khoá chỉ dùng trong tệp;
- không có khoá nào được truyền mà kit không sinh;
- 27/27 khoá trùng từng byte;
- `VERDICT MATCH`.

**Phép 2 — khi lượt xong.** So với bản ghi của lượt:

```
python3 -I $S/compare_args.py <workflows>/wf_32d8321b-89b.json _acceptance/hom-nay/s4-args-r3b.json
```

Kết quả giống phép 1: 27/27 khoá trùng từng byte, `VERDICT MATCH`, thoát 0.

Nhật ký của lượt có 0 dòng «CO VANG» và 0 dòng «duong doc-cu».

### Vì sao lượt `wf_32d8321b-89b` REJECT

Cả hai chỗ đỏ đều do chính lượt chấm dựng môi trường, không phải do sản phẩm.

- **E7U.** Lượt dựng máy chủ `127.0.0.1:3470` lúc 06:45:40 +07: `next dev -p 3470`, cwd là worktree L, pid 15493, cha 15468.
  - Máy chủ không đặt `DATABASE_URL=` trống. Next nạp `.env.local`, nên «/» đi nhánh có cơ sở dữ liệu.
  - Tác tử E7U chỉ gọi `GET /`, không đăng nhập. `E7U-network.txt` có 4 dòng `200 document GET /` và không có dòng `/login` nào.
  - Khi chưa đăng nhập, «/» chỉ có tiêu đề. Đó đúng là hành vi đã sửa sau chữ ký.
  - Ở lượt bị trả, 3470 là máy chủ dữ liệu mẫu, nên cùng thao tác thấy 4 thẻ.
  - Đầu chủ đã đăng nhập vẫn xanh ở cả hai eval phủ cùng chỗ: E7 (`goi-3-o`, e2e-db) và khung E11U bước 2 ở 414.
  - Giám sát tự kiểm lại (G-1112-1): 3470 trả «/» chỉ có «Đăng nhập», không có «Gọi».
- **`make check` thoát 2.** Chỉ Prettier báo lỗi, ở tệp chưa theo dõi `.e12u-scratch/e12u.spec.ts`. Tác tử ui-check E12U tạo thư mục nháp này trong worktree lúc 07:02 +07. `npm run build` vẫn xanh.

Nội dung `.e12u-scratch/` trước khi xoá, 6 tệp, 36 KB (sha256):

```
61ad441229de505152dfdd7eb96600706f96724e6fc73efd679c8b3a1c1234d7  playwright.config.ts
017b7b60f54219b6ef11ac75620a235009ae87394bb90a5418e409e756f2f119  e12u.spec.ts
e22df5d0991eb28c09093b1e678b3fa8cd1fab48185d38e67cf79fb6e63ad5ea  node_modules/.cache/onehub-ket-qua/luot-e2e-db-28573/.last-run.json
dbda1480b66bace8022eefab28ac204182816e1474e2f8e92afc413561989c1e  node_modules/.cache/onehub-ket-qua/luot-e2e-db-29218/.last-run.json
e22df5d0991eb28c09093b1e678b3fa8cd1fab48185d38e67cf79fb6e63ad5ea  node_modules/.cache/onehub-ket-qua/luot-e2e-db-31677/.last-run.json
20fb0459bfe37eddea32c0b25dae3b45346eaa94b7dc3c1ecae879265ee5c70d  node_modules/.cache/onehub-ket-qua/luot-e2e-db-29218/e12u-E12U-e12u/error-context.md
```

Giám sát quyết (G-1112-1): chấm lại vòng 3 thêm một lần. Đây là quyết định về ngân sách lượt chấm, không phải lời của chủ kho.

Trước lượt ấy, dãy L làm hai việc:
- xoá `.e12u-scratch/`;
- dựng lại 3470 bằng `DATABASE_URL= next dev -p 3470`, như các vòng trước.

Rồi chạy thử, ghi kết quả ở mục dưới:
- `make check` phải thoát 0;
- `GET /` trên 3470 phải có thẻ mẫu kèm «Gọi».

Nếu lượt ấy REJECT vì bất kỳ lý do gì, vòng dừng và thẻ «Lối ra» về chủ kho.

### Chạy thử trước lượt chấm cuối (2026-12-11, tại `01f8f0b0`)

- `.e12u-scratch/` đã xoá. Một bản sao nằm ngoài kho, trong thư mục nháp của phiên L.
- Máy chủ cũ đã dừng: pid 15375 (`npm run dev`, mồ côi), 15468 và 15493. 3470 dựng lại bằng `DATABASE_URL= npx next dev -p 3470` trong worktree L.
- `make check` thoát 0. Dòng cuối: «make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance».
- `GET /` trên 3470:
  - Ở khổ 375, mở trong khung trình duyệt và không đăng nhập: 4 thẻ mẫu, mỗi thẻ đúng một nút «Gọi» (`[MAU] Toà E1 · 1404`, `S1.02 · 0801`, `[MAU] Toà C1 · 0904`, `S1.05 · 0503`). Không có chữ «Đăng nhập» trong thân trang.
  - HTML máy chủ trả về có `today-list` và `today-result`. Nút «Gọi» chỉ hiện ở khổ điện thoại, nên `curl` không thấy nút này.

## Iterations

Round 3: E7U failed — ở 360 và 414 (sáng và tối) màn Hôm nay chỉ có khung vỏ, danh sách thẻ trống, không có nút «Gọi», không mở được ngăn kết quả; chưa tìm ra nguyên nhân danh sách trống trên server 3470. Thêm nữa `make check` đỏ ở bước lint vì tệp tạm `.e12u-scratch/e12u.spec.ts` chưa theo dõi. Returned to implementation.
Round 2: E1, E3, E8, E10b, E10c, E10d đã xanh ở round 2 và được mang sang round 3 (delta không chạm paths của chúng).
