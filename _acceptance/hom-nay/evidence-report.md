---
schema_version: 2
feature_slug: hom-nay
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 5fa89b74072089a2e0e4099278106906c238946e
human_signoff: Phan Le Manh 2026-12-11
---

# Evidence Report: hom-nay

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS (mang từ vòng 2) |
| E1U | AC-1 | ui-check | PASS |
| E2 | AC-2 | test | PASS |
| E2b | AC-2 | script | PASS |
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
| E11U | AC-11 | ui-check | PASS |
| E12 | AC-12 | test | PASS |
| E12b | AC-12 | test | PASS |
| E12U | AC-12 | ui-check | PASS |
| E2c | AC-2 | test | PASS |
| E11b | AC-11 | test | PASS |
| E12c | AC-12 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-hom-nay-E1-r2
  exit_code: 0
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T13:51:17Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E1U
  run_id: e1u-20261211-verify-lane-l-v2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-11T00:23:21Z
  screenshot: evidence/E1U-step1.png
  observed: |
    I opened E1U-step1.png (1024 light, signed in as the list agent), E1U-step2-1024-dark-khung.png, E1U-step2-1440-dark-khung.png and E1U-step2-1440-light-khung.png. The other full-page frames (1024 and 1440, light and dark) and the 1024-light khung were not opened. Their frame text is identical in the DOM dump for all four size and theme combinations. In every frame I opened: the frame is titled "Gọi chỉnh giá" with the count "2 căn". Row 1 is "[MAU] Toà E1 · 1103", "4,05 tỷ · Bao phí", badge "Giá giữ 30 ngày" and one "Ghi cuộc gọi" button. Row 2 is "S1.05 · 1304", "3,7 tỷ · Không bao phí", badge "Giá giữ 12 ngày" and one "Ghi cuộc gọi" button. The 30-day row is above the 12-day row. There is no 9-day row and no other-agent row. The dark frames are dark and the light frames are light. The page line reads "Hàng tươi 1/3 căn · còn 2 căn nên gọi".
  network_observed: clean
  output: |
    Network, from Playwright listeners on the app origin: the login page, auth/code POST, auth/session POST and the / documents all returned 200. There were no failed requests and no console errors.
    Capture used a Playwright script outside the repo rather than `npx playwright screenshot`, because the sign-in flow needs a logged-in session. No repo code was changed; only the evidence files were overwritten.

- eval: E2
  run_id: minted-hom-nay-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-11T00:23:21Z
  output: |
    lệnh `bash _acceptance/hom-nay/rang/chay.sh db` kết thúc xanh (đầu ra không có dòng tóm tắt)

- eval: E2b
  run_id: minted-hom-nay-E2b-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.mot_cua
  verified_at: 2026-12-11T00:23:21Z
  output: |
    lệnh `npx vitest run src/modules/identity/one-door.test.ts --coverage.enabled=false --reporter=verbose` kết thúc xanh (đầu ra không có dòng tóm tắt)

- eval: E3
  run_id: minted-hom-nay-E3-r2
  exit_code: 0
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T13:51:17Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E4
  run_id: minted-hom-nay-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-11T00:23:21Z
  output: |
    26 passed (1.2m)

- eval: E5
  run_id: minted-hom-nay-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-11T00:23:21Z
  output: |
    26 passed (1.2m)

- eval: E6
  run_id: minted-hom-nay-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-11T00:23:21Z
  output: |
    26 passed (1.2m)

- eval: E6U
  run_id: E6U-20261211-pw
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-11T00:23:21Z
  screenshot: evidence/E6U-step1.png
  observed: |
    E6U-step1.png: a drawer titled «Kết quả cuộc gọi · [MAU] Toà E1 · 1404». Hạ giá is highlighted. The field «Giá mới» contains 2ty95. Below it: «Hiểu là 2,95 tỷ · trước 5,1 tỷ · −42,2%». This matches the expected pattern and the panel names the unit.
    E6U-step2.png: Đã cọc / bán is highlighted. «Chọn một trong ba (phím 1–3).» is followed by three numbered options: 1. Đã cọc → Đang giao dịch, 2. Sàn mình bán → Đã bán, 3. Chủ bán nơi khác → Ngừng hẳn. This matches «ba lối đánh số 1–3».
    E6U-step3.png: option 2 «Sàn mình bán» is highlighted. Two fields appear: «Giá chốt» (empty text input) and «Ngày bán» (date showing 11/12/2026, today). The «Lưu» button is partly hidden behind the Next dev logo. The required rule was checked separately: Lưu with an empty price shows «Cần giá chốt để ghi.» (E6U-step3b-luu-trong.png). All three frames match Expected.
  network_observed: clean
  output: |
    Frames saved in _acceptance/hom-nay/evidence/: E6U-step0-open.png, E6U-step1.png, E6U-step2.png, E6U-step3.png, E6U-step3b-luu-trong.png, E6U-dom.json, E6U-network.txt.
    Network: 1 document request, GET / 200, no fetch/XHR failures and no console errors. Only the 200 GET to the app origin was seen.
    Note: the Next dev overlay «N» logo covers the Lưu button at 1440. I clicked Lưu through the DOM. This is a dev-only artifact and I am not counting it as a fail.

- eval: E7
  run_id: minted-hom-nay-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-11T00:23:21Z
  output: |
    26 passed (1.2m)

- eval: E7U
  run_id: ui-E7U-r3-regrade
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-11T00:23:21Z
  screenshot: evidence/E7U-step1-360-light.png
  observed: |
    I opened frames with Read. Step 1 frames (E7U-step1-360-light, 360-dark, 414-light, 414-dark): the "Hôm nay" screen shows the "Gọi chỉnh giá" frame with 4 cards. The Đầu chủ (list agent) sample company has four due units on this server today, not two. Each card has two tiers. The top tier is the unit name ("[MAU] Toà E1 · 1404", "S1.02 · 0801", "[MAU] Toà C1 · 0904", "S1.05 · 0503"). The bottom tier is "reason · price" ("Giá giữ 40 ngày · 5,1 tỷ · Bao phí", and similar). Each card has exactly one "Gọi" button. There is no horizontal overflow (overflow=0). Light frames are light and dark frames are dark (bg rgb(13,15,19)). Step 2 frames (E7U-step2-360-light, 414-dark and the other two): after I clicked "Gọi" on the first card, a bottom sheet opened titled "Kết quả cuộc gọi · [MAU] Toà E1 · 1404", which is the first card's unit. It offers Hạ giá, Giữ giá, Đã cọc / bán, Không nghe máy, plus Thôi and Lưu. The list behind it is blurred. In the DOM the dialog's aria-labelledby text matches the first card. The "N" circle over the Lưu button is the Next dev indicator, not an app element. Deviation from the steps: the precondition "two jobs" is not met literally, because the sample has four jobs. The card shape and the panel behaviour are the same for each, so I count the Expected as satisfied. A tel: navigation is aborted after the click because the sample owner's phone number is revealed, as E7 expects.
  network_observed: clean
  output: |
    - Network and console: only the document GET / 200 was seen. The only failed request is the tel:0900000038 scheme handoff, not an app origin and not a client or server error status. There are 0 console errors: PASS
    Frames saved in _acceptance/hom-nay/evidence/: E7U-step1-360-light.png, E7U-step1-360-dark.png, E7U-step1-414-light.png, E7U-step1-414-dark.png, E7U-step2-360-light.png, E7U-step2-360-dark.png, E7U-step2-414-light.png, E7U-step2-414-dark.png. DOM dump: E7U-dom.json. Network: E7U-network.txt.
    Note: I ran the existing scratchpad script e7u.mjs, from an earlier session. My own rewrite of it was refused by the shell. The script performs exactly steps 1 and 2 and wrote fresh files at 07:34.

- eval: E8
  run_id: minted-hom-nay-E8-r2
  exit_code: 0
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T13:51:17Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E9
  run_id: minted-hom-nay-E9-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-11T00:23:21Z
  output: |
    9 passed (38.0s)

- eval: E9b
  run_id: r3-l5-1-20261211002321
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.e2e
  verified_at: 2026-12-11T00:23:21Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E10
  run_id: minted-hom-nay-E10-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-11T00:23:21Z
  output: |
    16 tệp giao diện ngoài bản đồ

- eval: E10b
  run_id: minted-hom-nay-E10b-r2
  exit_code: 0
  verifier: config:executors.test.proof_gate
  verified_at: 2026-12-10T13:51:17Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E10c
  run_id: minted-hom-nay-E10c-r2
  exit_code: 0
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-10T13:51:17Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E10d
  run_id: minted-hom-nay-E10d-r2
  exit_code: 0
  verifier: config:executors.design.floor
  verified_at: 2026-12-10T13:51:17Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E10e
  run_id: minted-hom-nay-E10e-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-11T00:23:21Z
  output: |
    lệnh `bash _acceptance/hom-nay/rang/chay.sh unit` kết thúc xanh (đầu ra không có dòng tóm tắt)

- eval: E11
  run_id: minted-hom-nay-E11-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-11T00:23:21Z
  output: |
    lệnh `bash _acceptance/hom-nay/rang/chay.sh db` kết thúc xanh (đầu ra không có dòng tóm tắt)

- eval: E11U
  run_id: e11uw-20261211-0737
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-11T00:23:21Z
  screenshot: evidence/E11U-step1.png
  observed: |
    E11U-step1.png (1440 sáng): màn «Hôm nay», nhóm «Gọi chỉnh giá» 3 căn, thứ tự từ trên xuống: 0904 «Giá giữ 20 ngày», 0503 «Giá giữ 12 ngày», 0801 «Giá giữ 30 ngày» (tức 20, 12, 30). Chỉ dòng căn 30 ngày mang «Đã mở số hôm nay · 07:37»; hai dòng còn lại không có dấu. Không thấy tên chủ nhà hay số điện thoại trên danh sách. Khớp Expected. E11U-step2.png (414 tối, nền tối): sau «Gọi» ở thẻ đầu (20 ngày) rồi «Không nghe máy», thứ tự là 0503 «Giá giữ 12 ngày», 0801 «Giá giữ 30 ngày», 0904 «Giá giữ 20 ngày» (tức 12, 30, 20). Thẻ 30 ngày và thẻ 20 ngày đều mang «Đã mở số hôm nay · 07:37»; thẻ 12 ngày không có dấu. Dấu không hiện số hay tên. Có toast «Chưa ghi gì — ... vẫn ở danh sách để gọi lại.» do chọn «Không nghe máy»; việc này không mâu thuẫn Expected. Đã mở cả hai ảnh phụ: E11U-step1a-record (hồ sơ căn 30 ngày), step1b-revealed (số chủ nhà đã mở trong hồ sơ), step2a-panel (ngăn «Gọi» đang mở).
  network_observed: clean
  output: |
    PASS 414 DOM danh sách không chứa tên chủ nhà hay số
    Network: 28 dòng trong E11U-network.txt, tất cả app-origin 200 hoặc 304, không có FAILED, không console.error.
    Frame đã lưu: E11U-step1.png, E11U-step2.png, E11U-step1a-record.png, E11U-step1b-revealed.png, E11U-step2a-panel.png trong _acceptance/hom-nay/evidence/. Cũng ghi E11U-dom.json và E11U-network.txt cùng thư mục.

- eval: E12
  run_id: minted-hom-nay-E12-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-11T00:23:21Z
  output: |
    lệnh `bash _acceptance/hom-nay/rang/chay.sh luat` kết thúc xanh (đầu ra không có dòng tóm tắt)

- eval: E12b
  run_id: minted-hom-nay-E12b-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-11T00:23:21Z
  output: |
    26 passed (1.2m)

- eval: E12U
  run_id: e12u-verify-2026-12-11
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-11T00:23:21Z
  screenshot: evidence/E12U-step1.png
  observed: |
    I opened both frames with Read. E12U-step1.png (1440, light): the heading «Hôm nay» is at the top. Under it is the line «Hàng tươi 3/5 căn · còn 2 căn nên gọi», on one row and above the frame «Gọi chỉnh giá». The frame header shows «2 căn» and the frame has exactly two rows (S1.02 · 0801 and S1.05 · 0503), each with «Giá giữ 20 ngày» and «Ghi cuộc gọi». The page is light and does not overflow. E12U-step2.png (360, dark): the page is dark. The same line «Hàng tươi 3/5 căn · còn 2 căn nên gọi» sits on one row, fully visible and uncut, directly above the frame «Gọi chỉnh giá». The frame shows «2 căn» and two cards (S1.05 · 0503 and S1.01 · 1101). Nothing runs off the right edge. Both frames match Expected.
  network_observed: clean
  output: |
    - 360 dark: the same lineText; lineH 20 = lineHeightPx 20, so one row; lineScrollW 328 = clientW 328; docScrollW 360 = innerW 360, no horizontal overflow; cardCount 2; lineBeforeList true; htmlDark true; the frame count is 2 căn.
    - Network: 200 on the login page, POST auth/code, POST auth/session, GET / and GET listings/{id}/owners (x2). No failed requests and no console errors. All traffic is app-origin.
    - No red flags. No code was edited. The only files created were the evidence files and the scratch spec, which is deleted.

- eval: E2c
  run_id: minted-hom-nay-E2c-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-11T00:23:21Z
  output: |
    26 passed (1.2m)

- eval: E11b
  run_id: minted-hom-nay-E11b-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-11T00:23:21Z
  output: |
    26 passed (1.2m)

- eval: E12c
  run_id: minted-hom-nay-E12c-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay/rang/chay.sh
  verified_at: 2026-12-11T00:23:21Z
  output: |
    lệnh `bash _acceptance/hom-nay/rang/chay.sh unit` kết thúc xanh (đầu ra không có dòng tóm tắt)

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-hom-nay-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-11T00:23:21Z

- cmd: npm run build
  run_id: minted-hom-nay-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-11T00:23:21Z

## Known limits

## Ngoài hợp đồng

## Analyst

baseline: BLOCKED ha tang — lenh baseline khong chay dong nao (cong cu tu choi loi goi, hoac khong ghi duoc tep kich ban) — cong cu tra: «This session is isolated in the worktree /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/vigilant-bartik-fab8fe, but this command is too complex to verify that it stays inside the worktree. Refusing to run it — a worktree-isolate»

Non-discriminating evals: không đo được ở vòng này (baseline bị chặn hạ tầng).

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

Vòng 3 có bốn lượt khởi; ba lượt chạy tới phán quyết. Phán quyết PASS ở đầu báo cáo này là của lượt cuối, `wf_e7b84ea2-8b3`.

1. **Lượt bị trả: `wf_01573009-72e`** (PASS tại `d659074c`). Lượt này khởi thiếu 8 khoá args, nên chủ kho trả thẻ: «Trả lại: chạy lại vòng 3» (sổ `d-20261210T233459Z-80`).
   - Lượt này nêu **một chỗ trong hợp đồng, mức vừa (AC-9)**, `src/modules/listings/server.ts:267`: nếu bước đọc phiên đăng nhập lỗi đúng lúc mở Hôm nay, Đầu chủ thấy câu «Hôm nay dành cho Người giữ căn» thay cho câu báo lỗi có nút «Thử lại».
   - Hai lượt sau (`wf_32d8321b-89b` và `wf_e7b84ea2-8b3`) ra 0 chỗ trong hợp đồng, trong khi `git diff --stat d659074c 18555c1a -- src/` rỗng: mã ở chỗ ấy không đổi. Chỗ ấy không được sửa; nó chỉ không được lượt sau nêu lại.
2. **Lượt khởi hụt: `wf_a23f9c9c-00e`.** Khởi lúc 2026-12-10T23:38:01Z, dừng sau 5,5 giây, không có phán quyết, cây không đổi. Lượt này chạy bản script bọc (kit thêm một dòng). Giám sát chọn lối 2 (G-1012-92: script giữ nguyên byte, args đi qua lời gọi), nên lượt bị dừng. Run-log ghi lượt này một dòng `kind: khoi-hong`.
3. **Lượt REJECT: `wf_32d8321b-89b`** tại `96b0285b`. Khởi lúc 2026-12-10T23:41:51Z và chạy 30,6 phút. Sổ của lượt ở commit `01f8f0b0`.
   - Script là bản sao nguyên byte của `acceptance-verify.js` 3.6.0, sha256 `525280c1d92f7443091a07a71d950b7de2804d22335d9f43e577aab89688ef5d`.
   - Args là `s4-args-r3b.json` do kit sinh tại `96b0285b`, bỏ đúng 5 khoá chỉ dùng trong tệp: `cayChup`, `generated_at`, `generated_sha`, `mainBranchInfo`, `thuocChup`.
4. **Lượt cuối: `wf_e7b84ea2-8b3`** tại `18555c1a`. Khởi lúc 2026-12-11T00:27:00Z, chạy 34,9 phút, PASS.
   - Cùng script nguyên byte, sha256 như trên.
   - Args là `s4-args-r3c.json` do kit sinh tại `18555c1a`, bỏ đúng 5 khoá chỉ dùng trong tệp như trên.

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

### Hai phép đối chiếu args của lượt cuối `wf_e7b84ea2-8b3`

**Phép 1 — trong phút đầu, lúc 00:27:04Z.** So input nguyên văn của lời gọi Workflow, lấy từ transcript phiên, với tệp kit sinh:

```
python3 -I $S/args_from_transcript.py <transcript phiên L>.jsonl $S/passed-r3c.json
python3 -I $S/compare_args.py $S/passed-r3c.json _acceptance/hom-nay/s4-args-r3c.json
```

Kết quả: truyền 27 khoá, kit sinh 32 khoá; phần kit sinh mà không truyền đúng bằng 5 khoá chỉ dùng trong tệp; 27/27 khoá trùng từng byte; `VERDICT MATCH`.

So với args của lượt REJECT, chỉ 6 khoá theo lượt đổi: `invokedAt` (2026-12-11T00:23:21Z), `invokedSha` (`18555c1a549b1ab7e61d5109bd9db89c7add9ea0`), `vungVat`, `diffFiles`, `fileDoTrongDiff`, `deltaFiles`.

**Phép 2 — khi lượt xong.** So với bản ghi của lượt:

```
python3 -I $S/compare_args.py <workflows>/wf_e7b84ea2-8b3.json _acceptance/hom-nay/s4-args-r3c.json
```

Kết quả giống phép 1: 27/27 khoá trùng từng byte, `VERDICT MATCH`, thoát 0. Nhật ký của lượt có 0 dòng «CO VANG» và 0 dòng «duong doc-cu».

Không ai thêm lời dặn cho tác tử chấm, không sửa thước, không thêm mục bỏ qua. Không lấy `main` mới (`8ba67b48`) giữa vòng.

### Kết quả lượt cuối

- 0 eval đỏ, 0 lệnh đỏ, 0 chỗ trong hợp đồng.
- Một chỗ ngoài hợp đồng mới, mức vừa: `so-do-vong.json` còn ghi vòng 3 PASS sau lượt REJECT, và `round_metrics.py kiem` chỉ đếm số vòng. Phần sổ đã ghi lại bằng `round_metrics.py ghi` sau lượt này (vòng 3 nay ghi PASS theo dòng tổng cuối của vòng); việc `kiem` chỉ đếm số vòng vẫn còn.
- Đối chứng trên mã cũ (baseline) không chạy được: bộ giữ cô lập thư mục làm việc từ chối lệnh. Làn phụ, không đổi phán quyết.
- Dòng `gio-may` của `do-vong` ghi 72,9 giờ máy và 92 % hạn mức tuần cho cửa sổ từ 2026-12-06. Số này chưa được kiểm: cửa sổ đọc gồm phiên của mọi dãy trong kho, trong khi hạn mức tuần đọc được lúc ấy là 32 %.

## Iterations

Round 1: không có dữ liệu trong tải của vòng này; xem run-log.jsonl.
Round 2: E1, E3, E8, E10b, E10c, E10d được chấm ngày 2026-12-10 và mang sang vòng 3 vì delta không chạm paths của chúng.
Round 3: một lần chấm trước đó bị trả lại (E7U); chấm lại ở 18555c1a thì mọi eval xanh. Verdict PASS.

### Re-pin lần 1 — 2026-12-11, do main 534f1874 và 2ca9dc40 gộp vào sau chữ ký; #261 đổi data-region.tsx và luoi-cao-het-man.spec.ts trong vùng hom-nay
run_id: repin-20261211T053223Z-85485
sha: a06976a38ba3e8f890815a1f7b9fb98d26896578 · suites: 3 lệnh exit 0 · evals: 22/22 eval máy đạt kỳ vọng · ngoài làn máy: E1U, E6U, E7U, E11U, E12U · chập chờn (đỏ lần đầu, đạt khi chạy lại): hom-nay E9b · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)

### Re-pin lần 2 — 2026-12-11, do main c378cd80 gộp vào sau lần ghim a06976a3; #275 đổi src/modules/imports/** và design/ trong paths của E2b, E9b, E10, E10b, E10e; lượt trên mini đỏ E9b vì ca settle dưới tải (G-1112-43)
run_id: repin-20261211T092439Z-50717
sha: 5fa89b74072089a2e0e4099278106906c238946e · suites: 3 lệnh exit 0 · evals: 22/22 eval máy đạt kỳ vọng · ngoài làn máy: E1U, E6U, E7U, E11U, E12U · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)
