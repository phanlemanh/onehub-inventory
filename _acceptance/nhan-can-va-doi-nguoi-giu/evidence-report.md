---
schema_version: 2
feature_slug: nhan-can-va-doi-nguoi-giu
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 218cf743a56f4f5873d6235d82d152d5020a1cac
human_signoff:
---

# Evidence Report: nhan-can-va-doi-nguoi-giu

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Vòng 5. Mọi eval của hợp đồng đều đạt, nhưng lệnh suite `make check` đỏ ở một ca của `tools/round_metrics/round-metrics.test.ts` (không gắn eval nào) nên verdict tổng là REJECT.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-1 | script | PASS |
| E3 | AC-2 | script | PASS |
| E4 | AC-2 | script | PASS |
| E5 | AC-3 | script | PASS |
| E6 | AC-3 | script | PASS |
| E7 | AC-4 | script | PASS |
| E8 | AC-5 | script | PASS |
| E9 | AC-5 | script | PASS |
| E10 | AC-6 | script | PASS |
| E11 | AC-1 | script | PASS |
| E12 | AC-5 | script | PASS |
| E13 | AC-5 | script | PASS |
| E14 | AC-1 | script | PASS |
| E15 | AC-5 | script | PASS |
| E16 | AC-1 | ui-check | PASS |
| E17 | AC-3 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-nhan-can-va-doi-nguoi-giu-E1-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T14:39:13Z
  output: |
    dem-ca: 1 ca đạt ở tests/db/nhan-can-doi-nguoi-giu-pha.db.test.ts

- eval: E2
  run_id: r5-l2-1-20261220143913
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T14:39:13Z
  output: |
    dem-ca: 1 ca trình duyệt đạt, 4 lượt theo khổ

- eval: E3
  run_id: minted-nhan-can-va-doi-nguoi-giu-E3-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T14:39:13Z
  output: |
    dem-ca: 1 ca đạt ở tests/db/nhan-can-doi-nguoi-giu-pha.db.test.ts

- eval: E4
  run_id: minted-nhan-can-va-doi-nguoi-giu-E4-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T14:39:13Z
  output: |
    dem-ca: 1 ca trình duyệt đạt, 4 lượt theo khổ

- eval: E5
  run_id: minted-nhan-can-va-doi-nguoi-giu-E5-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T14:39:13Z
  output: |
    dem-ca: 1 ca đạt ở tests/db/nhan-can-doi-nguoi-giu-pha.db.test.ts

- eval: E6
  run_id: minted-nhan-can-va-doi-nguoi-giu-E6-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T14:39:13Z
  output: |
    dem-ca: doi-nguoi-giu-tu-choi chỉ đo ở khổ 1440, 360 (khai trong chay.sh)

- eval: E7
  run_id: minted-nhan-can-va-doi-nguoi-giu-E7-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T14:39:13Z
  output: |
    dem-ca: 1 ca đạt ở tests/db/nhan-can-doi-nguoi-giu.db.test.ts

- eval: E8
  run_id: minted-nhan-can-va-doi-nguoi-giu-E8-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T14:39:13Z
  output: |
    dem-ca: 2 ca đạt ở tests/db/nhan-can-doi-nguoi-giu-pha.db.test.ts

- eval: E9
  run_id: minted-nhan-can-va-doi-nguoi-giu-E9-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T14:39:13Z
  output: |
    dem-ca: nut-theo-vai chỉ đo ở khổ 1440, 360 (khai trong chay.sh)

- eval: E10
  run_id: minted-nhan-can-va-doi-nguoi-giu-E10-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T14:39:13Z
  output: |
    dem-ca: 1 ca trình duyệt đạt, 4 lượt theo khổ

- eval: E11
  run_id: minted-nhan-can-va-doi-nguoi-giu-E11-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T14:39:13Z
  output: |
    proof-gate: mọi màn đang mở đã chứng minh đúng lối

- eval: E12
  run_id: minted-nhan-can-va-doi-nguoi-giu-E12-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T14:39:13Z
  output: |
    dem-ca: 4 ca đạt ở tests/product-invariants.test.ts

- eval: E13
  run_id: minted-nhan-can-va-doi-nguoi-giu-E13-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T14:39:13Z
  output: |
    dem-ca: 7 ca đạt ở tests/db/khoa-ban-giao-pha.db.test.ts

- eval: E14
  run_id: minted-nhan-can-va-doi-nguoi-giu-E14-r5
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-20T14:39:13Z
  output: |
    may-phu-xuat-xu: Mini M6 phu

- eval: E15
  run_id: minted-nhan-can-va-doi-nguoi-giu-E15-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T14:39:13Z
  output: |
    ghi chú: src/modules/identity/permission-table.test.ts nằm ngoài tests/**, bước soát này không đọc nó.

- eval: E16
  run_id: 20261220143913
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-20T14:39:13Z
  screenshot: evidence/E16-step2-truoc-nhan-1440-sang.png
  observed: |
    I opened 4 of the 28 saved frames with Read and judged the rest by the geometry and text assertions in the log. Opened: E16-step2-truoc-nhan-360-toi.png, E16-step3-thong-bao-360-sang.png, E16-step4-hop-360-sang.png, E16-step4-hop-360-toi.png, E16-step4-danh-sach-1440-toi.png, E16-step3-day-1440-toi.png, E16-step2-day-1440-sang.png. (1) Before claim at 360 dark: the footer has exactly one primary button "Nhận căn" (hand icon), full width, in the record footer slot. The crop at 1440 light shows the same single button. (2) After claim at 360 light: the toast "Đã nhận căn S1.01-1603." shows, and the footer now has "Ghi cuộc gọi" (phone icon) in place of "Nhận căn". The crop at 1440 dark shows the same "Ghi cuộc gọi" button. (3) The change-keeper box at 360 (light and dark) is a bottom-sheet dialog titled "Đổi người giữ S1.02-0801". The chooser "[Tên] P (đang giữ)" and the two full-width buttons "Đổi người giữ" and "Thôi" are fully visible, with nothing covering them. The footer button "Hỏi đầu chủ · [Tên] P" is not covered by the box. (4) The open list at 1440 dark shows "[Tên] P (đang giữ)" with a checkmark, plus "[Tên] Q" and the entry "Chưa ai giữ"; the list opens over the box and covers its two buttons while it is open, which is normal for a dropdown. The frames are legible in both light and dark.
  network_observed: n-a (driver)

- eval: E17
  run_id: minted-nhan-can-va-doi-nguoi-giu-E17-r5
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-20T14:39:13Z
  output: |
    26 tệp giao diện ngoài bản đồ

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nhan-can-va-doi-nguoi-giu-SUITE-make_check-r5
  exit_code: 2
  verified_at: 2026-12-20T14:39:13Z
  output: |
    Test Files 1 failed | 423 passed (424)
    Tests 2 failed | 8025 passed | 3 skipped (8030)
    Ca đỏ: tools/round_metrics/round-metrics.test.ts dòng 500, expect(k.status, k.stdout).toBe(0) với lệnh "kiem"
    Duration 285.49s
    make: *** [test] Error 1

- cmd: npm run build
  run_id: minted-nhan-can-va-doi-nguoi-giu-SUITE-build-r5
  exit_code: 0
  verified_at: 2026-12-20T14:39:13Z

## Lệnh fail không gắn eval

- `make check` thoát với mã đã khai 2, không gắn eval nào. Ca đỏ nằm ở `tools/round_metrics/round-metrics.test.ts:500` (lệnh `kiem` của round-metrics trả mã khác 0). Đây là lý do verdict tổng là REJECT, dù `failed_evals` rỗng.

## Judge panels

Không có judgment item ở round này; không panel nào được đề xuất.

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không-phân-biệt (pass trên cả HEAD lẫn baseline):
- E17 (`R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .`): baseline green, đạt cả trên code cũ, chỉ chứng minh bước chấm khuôn không lệch; cần viết lại để assert hành vi mới hoặc xác nhận là regression-guard có chủ ý.

Baseline không đo:
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E1: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E2: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E3: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E4: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E5: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E6: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E7: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E8: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E9: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E10: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E11: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E12: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E13: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi
- GOC_18D=d7b5a71c4 bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E15: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d7b5a71c45ced587f61d00a54d83dfa05e6bd173 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 5: mọi eval E1 đến E17 đạt; lệnh suite `make check` đỏ ở một ca của `tools/round_metrics/round-metrics.test.ts` (không gắn eval nào). Lịch sử các round trước nằm trong run-log.jsonl.
