---
schema_version: 2
feature_slug: bo-truong-theo-loai-hinh
verdict: REJECT
failed_evals: ["E16"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: c498314397635d76cbe5faa280c7783920e9e3ff
human_signoff:
---

# Evidence Report: bo-truong-theo-loai-hinh

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Round 3. Một eval đỏ: E16 (trọn bộ bài trình duyệt không cơ sở dữ liệu). Hai ca axe của lien-he.spec.ts (sáng và tối, khổ 1440) quá hạn 30 giây. Lệnh đỏ không gắn eval nào khác: `DATABASE_URL= make e2e` gắn với E16.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-4 | test | PASS |
| E6 | AC-5 | test | PASS |
| E7 | AC-5 | test | PASS |
| E8 | AC-6 | test | PASS |
| E9 | AC-7 | test | PASS |
| E10 | AC-2 | ui-check | PASS |
| E11 | AC-6 | script | PASS |
| E12 | AC-8 | test | PASS |
| E13 | AC-8 | script | PASS |
| E14 | AC-8 | script | PASS |
| E15 | AC-8 | script | PASS |
| E16 | AC-8 | script | FAIL |

## Evidence

- eval: E1
  run_id: minted-bo-truong-theo-loai-hinh-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T02:55:13Z
  output: |
    Duration  1.60s (import 39%, environment 27%, tests 21%, transform 13%)

- eval: E2
  run_id: minted-bo-truong-theo-loai-hinh-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T02:55:13Z
  output: |
    4 passed (1.5m)

- eval: E3
  run_id: minted-bo-truong-theo-loai-hinh-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T02:55:13Z
  output: |
    2 passed (53.3s)

- eval: E4
  run_id: minted-bo-truong-theo-loai-hinh-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T02:55:13Z
  output: |
    2 passed (1.2m)

- eval: E5
  run_id: minted-bo-truong-theo-loai-hinh-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T02:55:13Z
  output: |
    Duration  48.67s (tests 98%, transform 1%)

- eval: E6
  run_id: minted-bo-truong-theo-loai-hinh-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T02:55:13Z
  output: |
    Duration  5.11s (tests 40%, transform 30%, import 17%, environment 12%)

- eval: E7
  run_id: minted-bo-truong-theo-loai-hinh-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T02:55:13Z
  output: |
    Duration  34.39s (tests 99%)

- eval: E8
  run_id: minted-bo-truong-theo-loai-hinh-E8-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T02:55:13Z
  output: |
    Duration  34.90s (tests 99%)

- eval: E9
  run_id: minted-bo-truong-theo-loai-hinh-E9-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T02:55:13Z
  output: |
    Duration  2.13s (transform 48%, import 33%, environment 13%, tests 5%)

- eval: E10
  run_id: minted-bo-truong-theo-loai-hinh-E10-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-19T02:55:13Z
  screenshot: evidence/E10-step1-ho-so-can-ho-360-sang.png
  observed: |
    step1 (apartment 360 light): the title is cut as "1306 · [...", which is the known limit. Rows are Loại căn 3PN, Toà [MAU] Toà C1, Loại hình Căn hộ, Diện tích 110,4 m², Hướng Bắc, Tầng 13, Trục 06, Phòng ngủ 3, Dự án. No Số tầng, Hoàn thiện, Vị trí lô or Loại thấp tầng. Labels and values are in straight columns. step2 (apartment 360 dark): same content and alignment, readable on dark. step3 and step4 (apartment 1440 light and dark): the same unit part with the full title "1306 · [MAU] Toà C1". Nothing is cut and the columns are straight. step5 (townhouse 360 light): title "01 · LK01". Rows are Loại căn —, Dãy LK01, Loại hình Nhà phố, Diện tích 96,5 m², Hướng —, Số tầng 4, Hoàn thiện Thô, Vị trí lô Lô góc, Loại thấp tầng Liền kề, Phòng ngủ —, Dự án. There is no Tầng row. Still in the Còn thiếu list at 360: Nội thất, Pháp lý, Tài chính, Hiện trạng, Hướng, Phòng ngủ, and the score is 3/9. step6 (townhouse 360 dark): same, readable. step7 and step8 (townhouse 1440 light and dark): same four low-rise fields with values, "Dãy" instead of "Toà", straight columns. step9 (villa 1440 light): BT01, Loại hình Biệt thự, Số tầng 3, Hoàn thiện Hoàn thiện cơ bản, Vị trí lô Lô góc, Loại thấp tầng Song lập, no Tầng. step10 (townhouse draft 1440): title "Căn mới · Bản nháp", a line "[MAU] Khu thấp tầng · Nhà phố", Mã căn LK01-02, Dãy LK01, Loại hình "Theo danh mục · Nhà phố", Diện tích placeholder 75 m², Số tầng 4, Hoàn thiện Hoàn thiện ngoài, Vị trí lô Lô giữa, Loại thấp tầng Liền kề, Phòng ngủ empty. Nothing is cut and the labels line up. step11 (unknown-type draft 1440): Mã căn ZZ-anh-1440-...-TAY, Toà and Căn are empty, Loại hình "Theo danh mục" (not chosen), Diện tích and Hướng. No low-rise fields. step12 (unknown record 414): title "ZZ-anh-414-..." (known limit). Loại căn —, Toà [Toà] ZZ, Loại hình —, Dự án —. Mức đủ 1/6 with Còn thiếu: Loại hình, Nội thất, Pháp lý, Tài chính, Hiện trạng. step13 (unknown record, edit state 414): the Giá chào field is open for editing. The Loại hình dropdown is open in place with Căn hộ, Nhà phố, Biệt thự, Đất and Theo danh mục (checked). Fields Diện tích and Hướng show "Không bắt buộc". Thôi and Lưu are at the bottom.
  network_observed: n-a (driver)
  output: |
    6. PASS - Edit state of the unknown-type record: after pressing Loại hình in Còn thiếu, the record opens in edit mode with the dropdown open in place. Buttons Thôi and Lưu show at the bottom. AC-6 holds.
    7. PASS - No clipped text in the unit part or the drafts. The only truncation is the record title at 360/414 px, the shared record-title pattern, a known limit under Hỏi-E10.
    8. PASS - Labels and values form two clean columns in every image. Text reads well in light and dark. Phone-width frames show nothing cut off on the right side of the panel.

- eval: E11
  run_id: minted-bo-truong-theo-loai-hinh-E11-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T02:55:13Z
  output: |
    2 passed (1.2m)

- eval: E12
  run_id: minted-bo-truong-theo-loai-hinh-E12-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T02:55:13Z
  output: |
    at least ~693ms faster with isolate: false — reuses workers across files instead of one per file

- eval: E13
  run_id: minted-bo-truong-theo-loai-hinh-E13-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T02:55:13Z
  output: |
    2 passed (18.1s)

- eval: E14
  run_id: minted-bo-truong-theo-loai-hinh-E14-r3
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-19T02:55:13Z
  output: |
    10 tệp giao diện ngoài bản đồ

- eval: E15
  run_id: minted-bo-truong-theo-loai-hinh-E15-r3
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-19T02:55:13Z
  output: |
    (không in mã màu thô nào)

- eval: E16
  run_id: luot-e2e-34482
  exit_code: 2
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-19T02:55:13Z
  output: |
    Lệnh: DATABASE_URL= make e2e (lệnh đỏ gắn với E16)
    2 failed:
      [1440] tests/e2e/lien-he.spec.ts:848:5 lien-he axe (light): the grid, the record, the draft, the remove and the merge dialogs
      [1440] tests/e2e/lien-he.spec.ts:848:5 lien-he axe (dark): the grid, the record, the draft, the remove and the merge dialogs
    Cả hai: Test timeout of 30000ms exceeded.
    2586 skipped, 2360 passed (35.3m)
    gac-hydration: 0 canh bao
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-bo-truong-theo-loai-hinh-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-19T02:55:13Z

- cmd: npm run build
  run_id: minted-bo-truong-theo-loai-hinh-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-19T02:55:13Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không-phân-biệt (xanh cả ở HEAD lẫn baseline): E14, E15. Hai eval này là sàn thiết kế bắt buộc của kho cho mọi vòng chạm giao diện, nên giữ như regression-guard có chủ ý; chúng không chứng minh hành vi mới của feature.

Baseline khong do:
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E1: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2c97ea4cc3f731ef6b092ccad24207a5135deba7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E2: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2c97ea4cc3f731ef6b092ccad24207a5135deba7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E3: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2c97ea4cc3f731ef6b092ccad24207a5135deba7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E4: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2c97ea4cc3f731ef6b092ccad24207a5135deba7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E5: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2c97ea4cc3f731ef6b092ccad24207a5135deba7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E6: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2c97ea4cc3f731ef6b092ccad24207a5135deba7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E7: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2c97ea4cc3f731ef6b092ccad24207a5135deba7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E8: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2c97ea4cc3f731ef6b092ccad24207a5135deba7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E9: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2c97ea4cc3f731ef6b092ccad24207a5135deba7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E11: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2c97ea4cc3f731ef6b092ccad24207a5135deba7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E12: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2c97ea4cc3f731ef6b092ccad24207a5135deba7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E13: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2c97ea4cc3f731ef6b092ccad24207a5135deba7 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 3: E16 failed — hai ca axe (sáng và tối) của lien-he.spec.ts ở khổ 1440 quá hạn 30 giây trong bộ e2e không cơ sở dữ liệu; các eval E1 đến E15 xanh. Returned to implementation. Các round trước xem lịch sử của hồ sơ.
