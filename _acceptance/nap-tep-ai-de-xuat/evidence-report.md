---
schema_version: 2
feature_slug: nap-tep-ai-de-xuat
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 3c883ca5ae014b5cb2fcb3a93926e70cc03d5cf8
human_signoff: Phan Le Manh 2026-12-17
---

# Evidence Report: nap-tep-ai-de-xuat

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-2 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-7 | script | PASS |
| E5 | AC-8 | test | PASS |
| E7 | AC-3 | ui-check | PASS |
| E8 | AC-8 | judgment | PENDING-JUDGMENT |
| E9 | AC-3 | script | PASS |
| E10 | AC-1 | script | PASS |
| E11 | AC-4 | script | PASS |
| E12 | AC-5 | script | PASS |
| E13 | AC-3 | script | PASS |
| E14 | AC-10 | test | PASS |

không chạy theo hồ sơ: E6

Round 13 chạy trên cây có bốn ảnh evidence bị sửa (E7-cua-loi-1440-light.png, E7-step3.png, E7-step4.png, E7-step5.png) do lệnh test của repo ghi đè; đó là đầu ra của lệnh repo, không phải do người chấm viết.

## Evidence

- eval: E1
  run_id: minted-nap-tep-ai-de-xuat-E1-r13
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T14:25:26Z
  output: |
    chay.sh E1 hoàn tất, mọi ca của E1 xanh.

- eval: E2
  run_id: minted-nap-tep-ai-de-xuat-E2-r13
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T14:25:26Z
  output: |
    chay.sh E2 hoàn tất, mọi ca của E2 xanh.

- eval: E3
  run_id: minted-nap-tep-ai-de-xuat-E3-r13
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T14:25:26Z
  output: |
    chay.sh E3 hoàn tất, mọi ca của E3 xanh.

- eval: E4
  run_id: minted-nap-tep-ai-de-xuat-E4-r13
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T14:25:26Z
  output: |
    chay.sh E4 hoàn tất, mọi ca của E4 xanh.

- eval: E5
  run_id: minted-nap-tep-ai-de-xuat-E5-r13
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T14:25:26Z
  output: |
    chay.sh E5 hoàn tất, mọi ca của E5 xanh.

- eval: E7
  run_id: 20261216142526
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-16T14:25:26Z
  screenshot: evidence/E7-step1.png
  observed: |
    1) may-doan-1440-light: Ghép cột step, «Còn 2 câu». Tie row «Giá chào» (column Cột 2) is shaded and marked «Cần người». It shows the neutral outlined «Máy đoán» badge, one reason sentence («Diện tích — Số từ 38 đến 52 có phần lẻ, giống diện tích m2»), then two buttons «Là Diện tích» and «Là Giá chào», the guess first. Row «Pháp lý» (column Số liệu, near-name) shows «Máy đoán» + reason + «Đúng» and «Không phải». The custom-field block is open and lists Hg and Phí QL, each with the Máy đoán badge, a reason and «Đúng» and «Không phải», plus Ghi chú with no guess. Text is readable.
    2) may-doan-1024-dark: same content in the dark theme. The orange «Còn 2 câu» pill, neutral Máy đoán badges and the two-button tie row all read clearly. Values wrap, no horizontal overflow.
    3) dung-1440-light: after the guessed press on the tie row, «Còn 1 câu». «Diện tích» is now mapped to Cột 2 (Máy sửa, source: người chốt) and «Giá chào» shows «Tệp không có». The Pháp lý row is still shaded, now the only open question. Phí QL now reads «Số · lưu tên «Phí quản lý»» with its Máy đoán mark gone after «Đúng». Hg keeps its guess. The «Tiếp (2)» button is faded.
    4) dung-1024-dark: same state in dark. «Còn 1 câu», Diện tích mapped, Phí QL guess mark gone, Hg guess kept. Readable.
    5) cua-loi-1440-light: guess door returns an error. The step is the plain three-tier one («Còn 1 câu»; Căn, Diện tích, Giá chào as Máy sửa; Pháp lý as Cần người with the dictionary sentence only). No «Máy đoán» badge appears in the mapping rows. I read Pháp lý as the dictionary question (no error banner anywhere).
    6) cua-loi-1024-light: the same, with no error strip and no banner. Layout intact.
    Match with Expected: all items present. Correction to frame 5 (read again): it shows the guess-free rows, and the cua-loi frames show no error strip; the mapping rows are exactly the three-tier version.
    Caveat: dung-* frames are full-page captures, so the sticky app header shows halfway down the page; a capture artifact, not a layout defect.
  network_observed: n-a (driver)

- eval: E9
  run_id: minted-nap-tep-ai-de-xuat-E9-r13
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-16T14:25:26Z
  output: |
    3 tệp giao diện ngoài bản đồ

- eval: E10
  run_id: minted-nap-tep-ai-de-xuat-E10-r13
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T14:25:26Z
  output: |
    Cùng lần chạy với E4 (khối b và h của tests/db/nap-tep-ai-de-xuat.db.test.ts), xanh.

- eval: E11
  run_id: minted-nap-tep-ai-de-xuat-E11-r13
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T14:25:26Z
  output: |
    Cùng lần chạy với E4 (khối f), xanh.

- eval: E12
  run_id: minted-nap-tep-ai-de-xuat-E12-r13
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T14:25:26Z
  output: |
    Cùng lần chạy với E4 (khối c và d), xanh.

- eval: E13
  run_id: minted-nap-tep-ai-de-xuat-E13-r13
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-16T14:25:26Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E14
  run_id: minted-nap-tep-ai-de-xuat-E14-r13
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T14:25:26Z
  output: |
    chay.sh E14 hoàn tất, mọi ca của E14 xanh.

- eval: E8
  judged_by: judge panel đề xuất (domain-correctness, operational-feasibility, spec-alignment), fresh context
  verdict: PASS
  rationale: Panel đề xuất PASS. Câu «không AI» còn lại trong 0055 đều có chú thích «Đã được thay (hàng NT-E)» trỏ về 0082; 0082 gọi tên luật «không AI» của hồ sơ nhap-excel là đã thay; modules.yaml và import-template.md nhất quán.
  human_override: Phan Le Manh 2026-12-17 — Đạt

### Panel E8

- domain-correctness: PASS — Câu «không AI» còn lại trong 0055 (mục Decision và Consequences) đều có chú thích «Đã được thay (hàng NT-E)» trỏ về 0082. 0082 nói rõ luật «không AI» của hồ sơ nhap-excel đã ký, không sửa, nay được hàng NT-E thay. modules.yaml, import-template.md và hợp đồng đều nhất quán: một cửa suggest.ts, chỉ đề xuất, chỉ gửi tên cột và ví dụ đã che.
- operational-feasibility: PASS — Cả năm tệp nói cùng một luật: nạp tệp gọi AI qua một cửa duy nhất là suggest.ts. Hai câu cũ của 0055 đều có ghi chú «Đã được thay (hàng NT-E)» trỏ về 0082. Dòng chú thích trong modules.yaml và import-template.md cũng trỏ về NT-E và 0082.
- spec-alignment: PASS — Cả năm tệp nói cùng một luật mới: nạp tệp gọi AI qua đúng một cửa suggest.ts, chỉ đề xuất cho người xác nhận, chỉ gửi tên cột và ví dụ đã che. modules.yaml đổi mô tả và có ghi chú trỏ 0082. import-template.md chỉ nói lần nạp sau cùng dạng không gọi AI, đó là hệ quả của việc mẫu nhập học lại, không phải luật cũ.

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-ai-de-xuat-SUITE-make_check-r13
  exit_code: 0
  verified_at: 2026-12-16T14:25:26Z

- cmd: npm run build
  run_id: minted-nap-tep-ai-de-xuat-SUITE-build-r13
  exit_code: 0
  verified_at: 2026-12-16T14:25:26Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval xanh trên cả HEAD lẫn baseline (không phân biệt, chứng minh harness chứ không phải feature; viết lại để assert hành vi mới hoặc xác nhận là regression-guard có chủ ý):

- E9 (R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .)

Baseline khong do

- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E4: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E5: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E14: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 13: mọi eval máy xanh (E1-E5, E7, E9-E14), E6 không chạy theo hồ sơ, E8 chờ người chốt ở Cổng 2; verdict PENDING-JUDGMENT. Lịch sử các round trước nằm trong run-log.jsonl.
