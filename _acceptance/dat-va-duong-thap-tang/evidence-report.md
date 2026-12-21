---
schema_version: 2
feature_slug: dat-va-duong-thap-tang
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 97060c9bc74bf4b7b1b78ff87ca315a271f69df2
human_signoff: Manh Phan 2026-12-21
---

# Evidence Report: dat-va-duong-thap-tang

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

còn 1 mục trong hợp đồng chưa định đoạt — người quyết ở Cổng Bằng chứng

Round 2. Mọi eval máy đều đạt; verdict PENDING-JUDGMENT vì còn một mục trong hợp đồng và các mục ngoài hợp đồng chờ người quyết ở Cổng 2 (xem review-findings.md). Không có judgment item và không có panel judge ở round này.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-1 | script | PASS |
| E3 | AC-2 | test | PASS |
| E4 | AC-3 | script | PASS |
| E5 | AC-4 | test | PASS |
| E6 | AC-6 | test | PASS |
| E7 | AC-7 | test | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | test | PASS |
| E10 | AC-10 | script | PASS |
| E11 | AC-10 | ui-check | PASS |
| E12 | AC-10 | script | PASS (mang từ vòng 1) |
| E13 | AC-10 | script | PASS |
| E14 | AC-10 | script | PASS |
| E15 | AC-5 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-dat-va-duong-thap-tang-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dat-va-duong-thap-tang/rang/chay.sh
  verified_at: 2026-12-20T18:02:44Z
  output: |
    Duration  494ms (transform 51%, import 42%, tests 4%, worker 3%)
    __EXIT=0

- eval: E2
  run_id: minted-dat-va-duong-thap-tang-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dat-va-duong-thap-tang/rang/chay.sh
  verified_at: 2026-12-20T18:02:44Z
  output: |
    4 passed (40.8s)
    __EXIT=0

- eval: E3
  run_id: minted-dat-va-duong-thap-tang-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dat-va-duong-thap-tang/rang/chay.sh
  verified_at: 2026-12-20T18:02:44Z
  output: |
    4 passed (43.8s)
    __EXIT=0

- eval: E4
  run_id: minted-dat-va-duong-thap-tang-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dat-va-duong-thap-tang/rang/chay.sh
  verified_at: 2026-12-20T18:02:44Z
  output: |
    2 passed (31.7s)
    __EXIT=0

- eval: E5
  run_id: minted-dat-va-duong-thap-tang-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dat-va-duong-thap-tang/rang/chay.sh
  verified_at: 2026-12-20T18:02:44Z
  output: |
    Duration  21.97s (tests 99%, transform 1%, import 1%)
    __EXIT=0

- eval: E6
  run_id: minted-dat-va-duong-thap-tang-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dat-va-duong-thap-tang/rang/chay.sh
  verified_at: 2026-12-20T18:02:44Z
  output: |
    Duration  3.32s (import 43%, transform 37%, tests 12%, environment 8%)
    __EXIT=0

- eval: E7
  run_id: minted-dat-va-duong-thap-tang-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dat-va-duong-thap-tang/rang/chay.sh
  verified_at: 2026-12-20T18:02:44Z
  output: |
    Duration  54.48s (tests 99%, transform 1%)
    __EXIT=0

- eval: E8
  run_id: minted-dat-va-duong-thap-tang-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dat-va-duong-thap-tang/rang/chay.sh
  verified_at: 2026-12-20T18:02:44Z
  output: |
    Duration  18.74s (tests 99%)
    __EXIT=0

- eval: E9
  run_id: minted-dat-va-duong-thap-tang-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dat-va-duong-thap-tang/rang/chay.sh
  verified_at: 2026-12-20T18:02:44Z
  output: |
    Duration  14.77s (tests 96%, transform 3%, import 1%)
    __EXIT=0

- eval: E10
  run_id: minted-dat-va-duong-thap-tang-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dat-va-duong-thap-tang/rang/chay.sh
  verified_at: 2026-12-20T18:02:44Z
  output: |
    old suites (db): 6 files, 89 cases, all green
    __EXIT=0

- eval: E11
  run_id: minted-dat-va-duong-thap-tang-E11-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-20T18:02:44Z
  screenshot: evidence/E11-step1-ho-so-nha-pho-360-sang.png
  observed: |
    I opened all 11 frames with Read.
    1. Townhouse record LK01-02, 360 light and dark (step1, step2): the eight lines show (Diện tích đất, Diện tích sàn, Mặt tiền, Chiều sâu, Hình dạng lô, Loại đường, Độ rộng đường, Số mặt thoáng). Values are «72,5 m²» (with the «Sàn gỗ» source tag), 280 m², «5,5 m», «13,6 m», Vuông vức, Mặt phố, «13,5 m», 1. «Diện tích 75 m²» stays at its old place above Hướng, apart from «Diện tích đất» and «Diện tích sàn». The labels «Độ rộng đường» and «Số mặt thoáng» wrap onto two lines, and no text overflows or is cut. Light and dark are both readable.
    2. Townhouse record 1440 light and dark (step3, step4): same eight lines and values in a two-column layout, all on one line, none clipped. Both themes readable.
    3. Add-unit draft with a townhouse chosen (step5 to step8), 360 and 1440, light and dark: eight inputs with the right labels (Diện tích đất 72,5; Diện tích sàn 280; Mặt tiền 5,5; Chiều sâu 18; Hình dạng lô = Méo; Loại đường = Đường nội khu; Độ rộng đường 12,25; Số mặt thoáng 2, focused). Each shows «Không bắt buộc» underneath. No error line is on screen because no value is invalid, so the «error under the field when present» part is not exercised. Both themes readable, and the label wraps without cutting at 360.
    4. Townhouse with no land or road value (step9 at 360, step10 at 1440): all eight lines are present and each shows «—». «Diện tích 88 m²» stays in place.
    5. Apartment C1-1306 (step11, 1440): the Căn section has only Loại căn, Toà, Loại hình, Diện tích 110,4 m², Hướng, Tầng, Trục, Phòng ngủ and Dự án. None of the eight land or road lines appears.
    All frames match Expected.
  network_observed: n-a (driver)

- eval: E12
  run_id: minted-dat-va-duong-thap-tang-E12-r1
  exit_code: 0
  verifier: config:executors.design.khuon
  verified_at: 2026-12-20T16:07:16Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E13
  run_id: minted-dat-va-duong-thap-tang-E13-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-20T18:02:44Z
  output: |
    __EXIT=0

- eval: E14
  run_id: minted-dat-va-duong-thap-tang-E14-r2
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-20T18:02:44Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai
    __EXIT=0

- eval: E15
  run_id: minted-dat-va-duong-thap-tang-E15-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dat-va-duong-thap-tang/rang/chay.sh
  verified_at: 2026-12-20T18:02:44Z
  output: |
    Duration  20.94s (tests 99%, import 1%)
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-dat-va-duong-thap-tang-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-20T18:02:44Z

- cmd: npm run build
  run_id: minted-dat-va-duong-thap-tang-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-20T18:02:44Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên code cũ lẫn HEAD):
- E13: lệnh `R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-s4.mjs" --root .` — regression-guard có chủ ý của sàn thiết kế, không phải eval hành vi mới.

Baseline khong do:
- bash _acceptance/dat-va-duong-thap-tang/rang/chay.sh E1: bo qua baseline: tep _acceptance/dat-va-duong-thap-tang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dat-va-duong-thap-tang/rang/chay.sh E2: bo qua baseline: tep _acceptance/dat-va-duong-thap-tang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dat-va-duong-thap-tang/rang/chay.sh E3: bo qua baseline: tep _acceptance/dat-va-duong-thap-tang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dat-va-duong-thap-tang/rang/chay.sh E4: bo qua baseline: tep _acceptance/dat-va-duong-thap-tang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dat-va-duong-thap-tang/rang/chay.sh E5: bo qua baseline: tep _acceptance/dat-va-duong-thap-tang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dat-va-duong-thap-tang/rang/chay.sh E6: bo qua baseline: tep _acceptance/dat-va-duong-thap-tang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dat-va-duong-thap-tang/rang/chay.sh E7: bo qua baseline: tep _acceptance/dat-va-duong-thap-tang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dat-va-duong-thap-tang/rang/chay.sh E8: bo qua baseline: tep _acceptance/dat-va-duong-thap-tang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dat-va-duong-thap-tang/rang/chay.sh E9: bo qua baseline: tep _acceptance/dat-va-duong-thap-tang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dat-va-duong-thap-tang/rang/chay.sh E10: bo qua baseline: tep _acceptance/dat-va-duong-thap-tang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dat-va-duong-thap-tang/rang/chay.sh E15: bo qua baseline: tep _acceptance/dat-va-duong-thap-tang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1 failed — the pinned case count in chay.sh was 11 but the test file has 12 cases, so the lệnh stopped there and the later commands did not run inside E1. Returned to implementation. Round 1 also carried one in-contract finding (AC-5, pending unit loses the row road).
Round 2: all 15 evals pass (E12 carried from round 1), make check and npm run build pass; one in-contract finding (AC-10, old browser suites not run by E10) and several out-of-contract items await a human at Gate 2 — see review-findings.md.

### Re-pin lần 1 — 2026-12-21, do bai-cu.mjs đọc mã thoát của vitest (Ngoài-13 của 18d, hàng bai-cu-doc-ma-thoat-vitest)
run_id: repin-20261221T161921Z-96372
sha: 97060c9bc74bf4b7b1b78ff87ca315a271f69df2 · suites: 3 lệnh exit 0 · evals: 14/14 eval máy đạt kỳ vọng · ngoài làn máy: E11 · diff chạm vật đo ngoài làn máy: E11 — chưa chứng lại, đi vòng S4 delta · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · chạy lại theo phần đổi: E1 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/dat-va-duong-thap-tang/rang/bai-cu.mjs), E2 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/dat-va-duong-thap-tang/rang/bai-cu.mjs), E3 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/dat-va-duong-thap-tang/rang/bai-cu.mjs), E4 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/dat-va-duong-thap-tang/rang/bai-cu.mjs), E5 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/dat-va-duong-thap-tang/rang/bai-cu.mjs), E6 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/dat-va-duong-thap-tang/rang/bai-cu.mjs), E7 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/dat-va-duong-thap-tang/rang/bai-cu.mjs), E8 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/dat-va-duong-thap-tang/rang/bai-cu.mjs), E9 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/dat-va-duong-thap-tang/rang/bai-cu.mjs), E10 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/dat-va-duong-thap-tang/rang/bai-cu.mjs), E12 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/dat-va-duong-thap-tang/rang/bai-cu.mjs), E13 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/dat-va-duong-thap-tang/rang/bai-cu.mjs), E14 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/dat-va-duong-thap-tang/rang/bai-cu.mjs), E15 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/dat-va-duong-thap-tang/rang/bai-cu.mjs)
