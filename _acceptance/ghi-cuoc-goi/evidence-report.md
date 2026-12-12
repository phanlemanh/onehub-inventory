---
schema_version: 2
feature_slug: ghi-cuoc-goi
verdict: BLOCKED
failed_evals: []
reason: "ui-check:E7U không chạy được. Dev server 3470 do verifier bật dùng DATABASE_URL trong .env.local nên /inventory chuyển sang /login (đăng nhập bằng mã email); verifier không được nhập mã đăng nhập. Chế độ mẫu không cần đăng nhập (?role=ListAgent) chỉ có khi DATABASE_URL để trống. Verifier định tắt server rồi bật lại với DATABASE_URL trống, nhưng pkill và kill 90531 đều bị bộ phân loại quyền từ chối, nên server (PID 90531, cổng 3470) vẫn chạy. Cần người có quyền tắt nó, hoặc cho phép bật lại với DATABASE_URL trống, hoặc cung cấp phiên đăng nhập sẵn."
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: c306d4e74f2ffdd8610c81a6bd83e3a05598486f
human_signoff:
---

# Evidence Report: ghi-cuoc-goi

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E1U | AC-1 | ui-check | PASS |
| E1K | AC-1 | script | PASS |
| E1P | AC-1 | script | PASS |
| E11 | AC-1 | script | PASS |
| E2 | AC-2 | test | PASS |
| E2A | AC-2 | test | PASS |
| E2U | AC-2 | ui-check | PASS |
| E2F | AC-2 | script | PASS |
| E3 | AC-3 | test | PASS |
| E3U | AC-3 | ui-check | PASS |
| E4 | AC-4 | test | PASS |
| E4b | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | test | PASS |
| E7 | AC-7 | test | PASS (mang từ vòng 1) |
| E7b | AC-7 | test | PASS |
| E7U | AC-7 | ui-check | BLOCKED (không chạy được) |
| E8 | AC-8 | test | PASS (mang từ vòng 1) |
| E8b | AC-8 | script | PASS (mang từ vòng 1) |
| E8c | AC-8 | test | PASS (mang từ vòng 1) |
| E8d | AC-8 | script | PASS (mang từ vòng 1) |
| E9 | AC-9 | test | PASS |
| E9U | AC-9 | ui-check | PASS |
| E10 | AC-10 | test | PASS |
| E10b | AC-10 | test | PASS (mang từ vòng 1) |
| E10c | AC-10 | test | PASS |

Verdict tổng là BLOCKED vì E7U không chạy được; `failed_evals` để trống vì không eval nào đỏ.

## Evidence

- eval: E1
  run_id: minted-ghi-cuoc-goi-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T04:40:57Z
  output: |
    bash _acceptance/ghi-cuoc-goi/rang/chay.sh luat (cover E1, E3): đạt

- eval: E3
  run_id: minted-ghi-cuoc-goi-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T04:40:57Z
  output: |
    bash _acceptance/ghi-cuoc-goi/rang/chay.sh luat (cover E1, E3): đạt

- eval: E1K
  run_id: minted-ghi-cuoc-goi-E1K-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-12T04:40:57Z
  output: |
    23 tệp giao diện ngoài bản đồ

- eval: E1P
  run_id: minted-ghi-cuoc-goi-E1P-r2
  exit_code: 0
  baseline: red
  verifier: config:executors.test.proof_gate
  verified_at: 2026-12-12T04:40:57Z
  output: |
    npx vitest run tools/proof_gate: đạt

- eval: E2
  run_id: minted-ghi-cuoc-goi-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T04:40:57Z
  output: |
    11 passed (24.8s)

- eval: E2A
  run_id: minted-ghi-cuoc-goi-E2A-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T04:40:57Z
  output: |
    3 passed (58.0s)

- eval: E2F
  run_id: minted-ghi-cuoc-goi-E2F-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-12T04:40:57Z
  output: |
    design-floor-s4: đạt

- eval: E4
  run_id: minted-ghi-cuoc-goi-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T04:40:57Z
  output: |
    chay.sh tinh-gia: đạt

- eval: E4b
  run_id: minted-ghi-cuoc-goi-E4b-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T04:40:57Z
  output: |
    chay.sh man (cover E4b, E5, E6, E9, E10): đạt

- eval: E5
  run_id: minted-ghi-cuoc-goi-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T04:40:57Z
  output: |
    chay.sh man (cover E4b, E5, E6, E9, E10): đạt

- eval: E6
  run_id: minted-ghi-cuoc-goi-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T04:40:57Z
  output: |
    chay.sh man (cover E4b, E5, E6, E9, E10): đạt

- eval: E9
  run_id: minted-ghi-cuoc-goi-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T04:40:57Z
  output: |
    chay.sh man (cover E4b, E5, E6, E9, E10): đạt

- eval: E10
  run_id: minted-ghi-cuoc-goi-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T04:40:57Z
  output: |
    chay.sh man (cover E4b, E5, E6, E9, E10): đạt

- eval: E7b
  run_id: minted-ghi-cuoc-goi-E7b-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T04:40:57Z
  output: |
    6 passed (45.2s)

- eval: E10c
  run_id: minted-ghi-cuoc-goi-E10c-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T04:40:57Z
  output: |
    chay.sh ra-ngoai: đạt

- eval: E11
  run_id: minted-ghi-cuoc-goi-E11-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T04:40:57Z
  output: |
    pha-thu: 20/20

- eval: E1U
  run_id: 20261212044057
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-12T04:40:57Z
  screenshot: evidence/E1U-step1-1024-light.png
  observed: |
    I opened frames with Read: step1-1024-light, step2-1440-light, step2-1024-dark, step3-1440-dark and step4. The step1, step2 and step3 frames for 1024 and 1440 in both themes were saved in the same run, and I read the other combinations through their measurements.

    - step1-1024-light: Bảng hàng with a toolbar and filter row, and an empty body with only the add-row input. The frame was taken before rows loaded. Not a criterion of this eval.
    - step2-1440-light: the record is in call mode in the pinned column. The head shows the unit name and the five facts. Below it come the group «Kết quả cuộc gọi» with four buttons (Hạ giá, Giữ giá, Đã cọc / bán, Không nghe máy) and the tabs Tính giá, Còn thiếu (badge 1), Lịch sử. The note field sits at the bottom with exactly two buttons, «Thôi» and «Lưu cuộc gọi». No sliding sheet, no overlay and no dialog. The table beside it is still readable. The dev-tools «N» badge covers the end of the «Lưu cuộc gọi» label in the picture, but the DOM text is whole.
    - step2-1024-dark: the same layout in dark mode, with the table visible to the left of the pinned column. The foot again has «Thôi» and «Lưu cuộc gọi», partly covered by the dev badge.
    - step3-1440-dark: after typing a note and pressing «Thôi», a dialog «Bỏ thay đổi?» appears with «Bỏ thay đổi» and «Ở lại».
    - step4 (414): no call mode. A side sheet «Kết quả cuộc gọi · S1.05 · 0503» opens with the four result buttons and «Thôi» / «Lưu cuộc gọi». The mode attribute count is 0. This is the row 14 result panel.

    Measurements, all four combinations (work area = region width):
    - 1024 (second column folded by the app_shell_cot2=0 cookie, as the doer's spec does): work area 880. Panel 409 before, 399 in call, 409 after. Table visible 481 (513 measured from the region's left padding).
    - 1440: work area 1071. Panel 511 before, 590 in call, 511 after. Table visible 481 (513 from padding).
    - Light and dark gave identical numbers. No horizontal scroll in any combination.

    Judgement: the frames and measurements match Expected.
  network_observed: clean

- eval: E2U
  run_id: 20261212044057
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-12T04:40:57Z
  screenshot: evidence/E2U-step1-1440-folded-light.png
  observed: |
    I opened each frame with Read. Frames are under /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/vigilant-bartik-fab8fe/_acceptance/ghi-cuoc-goi/evidence/, and every one shows the same pattern. Under the panel header and the head block (name plus five facts, "Chưa gọi lần nào") sits the "Kết quả cuộc gọi" group. Below it is one tab row, "Tính giá", "Còn thiếu" with a "1" badge, "Lịch sử". The "Ghi chú cuộc gọi" box sits at the bottom, above "Thôi" and "Lưu cuộc gọi".

    Frames:
    - E2U-step1-1440-folded-light and E2U-step1-1440-folded-dark: panel 767 wide, four buttons in one row (Hạ giá H, Giữ giá G, Đã cọc / bán B, Không nghe máy K). Text is whole and nothing scrolls sideways.
    - E2U-step1-1440-open-light and E2U-step1-1440-open-dark: panel 590 wide, two rows of two buttons.
    - E2U-step1-1024-light and E2U-step1-1024-dark: panel 399 wide, two rows of two buttons. The "Giá chủ báo" body scrolls vertically inside its region above the note box. This is not clipping and there is no horizontal scroll.
    - E2U-step2-tab1, tab2, tab3 (light and dark, 1440 folded): "Tính giá" shows Bao phí/Không bao phí, Giá chủ báo, Về tay and Phí môi giới. "Còn thiếu" shows the hint and the "Tài chính" options. "Lịch sử" shows "Chưa có việc nào được ghi cho căn này." The result group and the note box stay in place on all three.
    - E2U-step2-1024-tab2-light, E2U-step2-1024-tab3-light, E2U-step2-1440open-tab2-light and E2U-step2-1440open-tab3-light: same layout as the other tab frames, with two button rows.
    - E2U-step3-before: second column open, panel 590, two button rows.
    - E2U-step3-after: second column folded, panel 767, four buttons in one row. The layout flips as the panel crosses 672.
    - E2U-step3-back: second column opened again, panel 590 and two rows.

    Light and dark both read clearly. The tab badge, button hint letters and note counter keep their contrast.

    One deviation from the spec's own setup: I stubbed /api/v1/company/fee-schedule with an empty list instead of the default schedule. This does not change the layout assertions. The dev server was started with DATABASE_URL blank so the sample company renders without sign-in.
  network_observed: clean

- eval: E3U
  run_id: 20261212044057
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-12T04:40:57Z
  screenshot: evidence/E3U-step1.png
  observed: |
    E3U-step1.png: bản ghi căn «1404 · [MAU] Toà E1» ở chế độ đọc sau khi gieo dữ liệu, nút «Ghi cuộc gọi» ở chân; chỉ là bước gieo, chưa phải đầu ngăn Gọi. E3U-step2.png (1440, chế độ Gọi): tiêu đề «[MAU] Toà E1 · 1404»; Giá chào «3,83 tỷ · Bao phí»; Lên bảng «40 ngày»; Đổi giá «23 ngày trước»; Xác nhận «chưa»; Mức đủ thông tin «3/5 · thiếu Nội thất, Hiện trạng»; dưới đó dòng «Gọi lần trước · 3 ngày trước · Giữ giá · «[Tên] hẹn xem nhà chiều thứ bảy»»; rồi «Kết quả cuộc gọi» (Hạ giá, Giữ giá, Đã cọc / bán, Không nghe máy) và ba tab Tính giá, Còn thiếu (2), Lịch sử. Khớp Expected, không mâu thuẫn. E3U-step2-panel.png (ảnh cắt riêng ngăn Gọi) cùng nội dung.
  network_observed: clean

- eval: E9U
  run_id: 20261212044057
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-12T04:40:57Z
  screenshot: evidence/E9U-step1.png
  observed: |
    Frames were opened with Read.
    E9U-step1.png (1440x900, record 0503 · S1.05 in call mode): «Hạ giá» is selected, the new-price box reads «3,5 tỷ» with the hint «Hiểu là 3,5 tỷ · trước 3,83 tỷ · −8,6%», the note box reads «[Tên] hẹn gọi lại» (17/500), and the «Thôi» and «Lưu cuộc gọi» buttons show. This is the state before any save.
    E9U-step2.png (browser offline, «Lưu cuộc gọi» pressed): the record stays in call mode. «Hạ giá» is still selected, the price box still reads «3,5 tỷ» and the note still reads «[Tên] hẹn gọi lại». A red line under the note reads «Chưa lưu — mất kết nối mạng. Lựa chọn vẫn giữ nguyên; có mạng lại thì bấm lưu lại.» The page banner at the top reads «Mất kết nối mạng. Thiết bị đang không có mạng nên thay đổi mới chưa lưu được…». No «đã lưu» sentence appears; E9U-offline.json shows daLuu=false.
    E9U-step3.png (network back on, «Lưu cuộc gọi» pressed): the record is back in read mode (call mode count 0, no failed or ask block). The price shows «3,5 tỷ», there is a toast «Đã lưu cuộc gọi của S1.05 · 0503.», and the foot button is «Ghi cuộc gọi». This matches the expected save and return to Xem.
    «Lịch sử»: the sample company (no database) has no history lines in Xem, by design (tests/e2e/ghi-cuoc-goi.spec.ts:127), so E9U-step3-lichsu.png and E9U-history.json show no history item. That sub-assertion was checked on the database lane instead.
    Limitation: in the sample run, E9U-network.txt shows no save request at all, only fee-schedule GETs, so the offline failure and the online save came from the sample company's local save path and not from a real HTTP save.
  network_observed: clean

- eval: E7U
  run_id: minted-ghi-cuoc-goi-E7U-r2
  status: BLOCKED (không chạy được)
  verifier: config:executors.ui-check
  baseline: n-a
  network_observed: n-a (tool-error: không chạy được steps, chưa đọc network)
  reason: |
    Không chạy được E7U. Dev server 3470 dùng DATABASE_URL trong .env.local nên /inventory chuyển sang /login (mã email), verifier không được nhập mã. pkill và kill 90531 bị bộ phân loại quyền từ chối nên không tắt được server để bật lại với DATABASE_URL trống.
    Đã chạy: tạo thư mục evidence; bật npm run dev ở nền, cổng 3470 trả 200; mở /inventory?role=ListAgent&record=4d415500-0001-4000-8000-00000000001a ở 1440x900; trang chuyển về /login, chỉ có ô Email và nút «Gửi mã». Không assertion nào về hồ sơ, mức đủ hay «Lịch sử» được kiểm. Không lưu frame nào.
    Dọn dẹp: server 3470 do verifier bật vẫn chạy (PID 90531). Log tại /private/tmp/claude-501/s/446410663912/scratchpad/dev3470.log.

- eval: E7
  run_id: minted-ghi-cuoc-goi-E7-r1
  exit_code: 0
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T02:59:19Z
  carried_from_round: 1
  output: |
    carry-forward từ round 1 — delta không chạm paths của eval

- eval: E8
  run_id: minted-ghi-cuoc-goi-E8-r1
  exit_code: 0
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T02:59:19Z
  carried_from_round: 1
  output: |
    carry-forward từ round 1 — delta không chạm paths của eval

- eval: E8b
  run_id: minted-ghi-cuoc-goi-E8b-r1
  exit_code: 0
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T02:59:19Z
  carried_from_round: 1
  output: |
    carry-forward từ round 1 — delta không chạm paths của eval

- eval: E8c
  run_id: minted-ghi-cuoc-goi-E8c-r1
  exit_code: 0
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T02:59:19Z
  carried_from_round: 1
  output: |
    carry-forward từ round 1 — delta không chạm paths của eval

- eval: E8d
  run_id: minted-ghi-cuoc-goi-E8d-r1
  exit_code: 0
  verifier: config:executors.test.mot_cua
  verified_at: 2026-12-12T02:59:19Z
  carried_from_round: 1
  output: |
    carry-forward từ round 1 — delta không chạm paths của eval

- eval: E10b
  run_id: minted-ghi-cuoc-goi-E10b-r1
  exit_code: 0
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T02:59:19Z
  carried_from_round: 1
  output: |
    carry-forward từ round 1 — delta không chạm paths của eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-ghi-cuoc-goi-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-12T04:40:57Z

- cmd: npm run build
  run_id: minted-ghi-cuoc-goi-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-12T04:40:57Z

- cmd: DATABASE_URL= make e2e
  run_id: byxce2a7w
  exit_code: 0
  verified_at: 2026-12-12T04:40:57Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên HEAD lẫn baseline, chứng minh harness chứ không phải feature; cần viết lại để assert hành vi mới hoặc xác nhận là regression-guard có chủ ý):
- E1K (R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .)
- E2F (R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-s4.mjs" --root .)

Baseline không đo:
- bash _acceptance/ghi-cuoc-goi/rang/chay.sh luat: bo qua baseline: tep _acceptance/ghi-cuoc-goi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f1fd3f1b2ed8bcc27caf9d0dd79ce9a6a6b38050 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ghi-cuoc-goi/rang/chay.sh e2e: bo qua baseline: tep _acceptance/ghi-cuoc-goi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f1fd3f1b2ed8bcc27caf9d0dd79ce9a6a6b38050 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ghi-cuoc-goi/rang/chay.sh axe: bo qua baseline: tep _acceptance/ghi-cuoc-goi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f1fd3f1b2ed8bcc27caf9d0dd79ce9a6a6b38050 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ghi-cuoc-goi/rang/chay.sh tinh-gia: bo qua baseline: tep _acceptance/ghi-cuoc-goi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f1fd3f1b2ed8bcc27caf9d0dd79ce9a6a6b38050 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ghi-cuoc-goi/rang/chay.sh man: bo qua baseline: tep _acceptance/ghi-cuoc-goi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f1fd3f1b2ed8bcc27caf9d0dd79ce9a6a6b38050 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ghi-cuoc-goi/rang/chay.sh e2e-db: bo qua baseline: tep _acceptance/ghi-cuoc-goi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f1fd3f1b2ed8bcc27caf9d0dd79ce9a6a6b38050 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ghi-cuoc-goi/rang/chay.sh ra-ngoai: bo qua baseline: tep _acceptance/ghi-cuoc-goi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f1fd3f1b2ed8bcc27caf9d0dd79ce9a6a6b38050 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ghi-cuoc-goi/rang/chay.sh pha-thu: bo qua baseline: tep _acceptance/ghi-cuoc-goi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f1fd3f1b2ed8bcc27caf9d0dd79ce9a6a6b38050 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: các eval E7, E8, E8b, E8c, E8d, E10b đã chạy và được giữ lại (carry-forward) cho round 2.
Round 2: các eval khác chạy lại và xanh; E7U không chạy được vì dev server 3470 yêu cầu đăng nhập mã email và không tắt được để bật lại ở chế độ mẫu. Verdict BLOCKED, chờ người gỡ.
