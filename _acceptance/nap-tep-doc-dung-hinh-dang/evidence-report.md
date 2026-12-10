---
schema_version: 2
feature_slug: nap-tep-doc-dung-hinh-dang
verdict: REJECT
failed_evals: []
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 73fe5d12a635de55b12d5302f0d8084b2267f37d
human_signoff:
---

# Evidence Report: nap-tep-doc-dung-hinh-dang

Round 2. Tất cả chín eval đều đạt. Verdict là REJECT vì một lệnh suite không gắn eval nào (`DATABASE_URL= make e2e`) đã đỏ: một ca lọt kiểm tương phản màu ở bảng hàng của trang Inventory (ca `gui-link.spec.ts`, ngoài các trang của feature này). Chi tiết ở mục Evidence, khối lệnh suite.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-8 | test | PASS |
| E2 | AC-5 | test | PASS (mang từ vòng 1) |
| E3 | AC-7 | test | PASS |
| E4 | AC-7 | script | PASS |
| E5 | AC-1 | script | PASS (mang từ vòng 1) |
| E6 | AC-1 | ui-check | PASS (mang từ vòng 1) |
| E7 | AC-5 | script | PASS |
| E8 | AC-2 | script | PASS |
| E9 | AC-8 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-nap-tep-doc-dung-hinh-dang-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh
  verified_at: 2026-12-10T17:55:50Z
  output: |
    bash _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh E1
    runs: 1, passes: 1

- eval: E2
  run_id: minted-nap-tep-doc-dung-hinh-dang-E2-r1
  exit_code: 0
  verifier: _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh
  verified_at: 2026-12-10T17:36:54Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E3
  run_id: minted-nap-tep-doc-dung-hinh-dang-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh
  verified_at: 2026-12-10T17:55:50Z
  output: |
    bash _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh E3
    runs: 1, passes: 1

- eval: E4
  run_id: minted-nap-tep-doc-dung-hinh-dang-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh
  verified_at: 2026-12-10T17:55:50Z
  output: |
    bash _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh E4
    lệnh này phủ cả E4 và E8; runs: 1, passes: 1

- eval: E5
  run_id: minted-nap-tep-doc-dung-hinh-dang-E5-r1
  exit_code: 0
  verifier: _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh
  verified_at: 2026-12-10T17:36:54Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E6
  run_id: minted-nap-tep-doc-dung-hinh-dang-E6-r1
  exit_code: 0
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-10T17:36:54Z
  carried_from_round: 1
  screenshot: evidence/E6-step1.png
  observed: |
    step1 (1440 light, nhieu-trang.xlsx 1.500 dòng): the five-step bar spans the full width with "5 Xong" at the right edge. Under the drop zone is "Đọc từ tệp" with three sheet buttons, "Quỹ hàng · 1.500 dòng" highlighted; merge sentence for «Đã bán T11» next to the button "Gộp 2 trang · 1.540 dòng". Preview shows 10 rows, rows 1 and 3 grey, row 4 carries the blue badge "Dòng tiêu đề".
    step2 (1024 dark): same layout and texts, readable on dark; nothing overlaps. step3 (1440 light, sheet Đã bán T11 · 40 dòng chosen): sheet button highlighted, merge sentence names «Quỹ hàng», rows above header dimmed.
    step4 (preview step of o-loi.csv): the line "2 ô lỗi trong tệp — để trống, giữ chữ gốc" shows under the counters, empty Giá and DT cells carry a small dot, button reads "Áp 2 dòng · 3 ô giữ chữ gốc". All matches Expected.
  network_observed: n-a (driver)
  # carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E7
  run_id: minted-nap-tep-doc-dung-hinh-dang-E7-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-10T17:55:50Z
  output: |
    node "$R/scripts/design-floor-khuon.mjs" --kiem --root .
    2 tệp giao diện ngoài bản đồ

- eval: E8
  run_id: minted-nap-tep-doc-dung-hinh-dang-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh
  verified_at: 2026-12-10T17:55:50Z
  output: |
    chạy chung lệnh với E4 (bash _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh E4)

- eval: E9
  run_id: minted-nap-tep-doc-dung-hinh-dang-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh
  verified_at: 2026-12-10T17:55:50Z
  output: |
    bash _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh E9
    runs: 1, passes: 1

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-doc-dung-hinh-dang-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-10T17:55:50Z

- cmd: npm run build
  run_id: minted-nap-tep-doc-dung-hinh-dang-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-10T17:55:50Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-nap-tep-doc-dung-hinh-dang-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 2
  verified_at: 2026-12-10T17:55:50Z
  note: lệnh suite không gắn eval nào, nên không vào failed_evals. 1 ca đỏ, 2216 ca xanh, 2315 ca bỏ qua. Ca đỏ là `tests/e2e/gui-link.spec.ts:177` (gui-link · Inventory on the sample company · trang thai · bang hang, khổ 1440), do kiểm tương phản màu axe báo `button[data-button="true"]` ở nền sáng. Ca này nằm ngoài các trang của feature Nạp tệp; cần người xem có phải hồi quy do nhánh này gây ra hay đã đỏ sẵn trên main.
  output: |
    expect(found).toEqual({}) at tests/e2e/gui-link.spec.ts:352
    "inventory-open light": ["color-contrast: button[data-button=\"true\"]"]
    1 failed, 2315 skipped, 2216 passed (27.4m)
    gac-hydration: 0 canh bao
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên HEAD lẫn baseline, chứng minh bộ kiểm chứ không phải feature; nên viết lại cho kiểm hành vi mới hoặc xác nhận là chốt hồi quy có chủ ý):

- E7 (`R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .`): xanh cả hai phía.

Baseline không đo:

- bash _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d0d53c61bf922dab978f232c1d8f670bd5fb808f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d0d53c61bf922dab978f232c1d8f670bd5fb808f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh E4: bo qua baseline: tep _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d0d53c61bf922dab978f232c1d8f670bd5fb808f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh E9: bo qua baseline: tep _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d0d53c61bf922dab978f232c1d8f670bd5fb808f — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E7 failed (khối Đọc từ tệp nằm ngoài khuôn nhiều bước). Returned to implementation.
Round 2: chín eval đều đạt (E2, E5, E6 carry-forward từ round 1), nhưng lệnh suite `DATABASE_URL= make e2e` đỏ ở một ca kiểm tương phản màu của bảng hàng Inventory, không gắn eval nào. Verdict REJECT, trả về để xem ca đỏ.
