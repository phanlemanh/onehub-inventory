---
schema_version: 2
feature_slug: bo-truong-theo-loai-hinh
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 21d724d3070be414c87b9128de4a0163f8d88c7d
human_signoff: Phan Le Manh 2026-12-20
---

# Evidence Report: bo-truong-theo-loai-hinh

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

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
| E16 | AC-8 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-bo-truong-theo-loai-hinh-E1-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T15:24:26Z
  output: |
    Duration  1.79s (import 38%, environment 29%, tests 21%, transform 12%)
    __EXIT=0

- eval: E2
  run_id: minted-bo-truong-theo-loai-hinh-E2-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T15:24:26Z
  output: |
    4 passed (38.7s)
    __EXIT=0

- eval: E3
  run_id: minted-bo-truong-theo-loai-hinh-E3-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T15:24:26Z
  output: |
    2 passed (29.8s)
    __EXIT=0

- eval: E4
  run_id: minted-bo-truong-theo-loai-hinh-E4-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T15:24:26Z
  output: |
    2 passed (39.2s)
    __EXIT=0

- eval: E5
  run_id: minted-bo-truong-theo-loai-hinh-E5-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T15:24:26Z
  output: |
    Duration  568ms (import 56%, transform 42%, tests 1%, worker 1%)
    __EXIT=0

- eval: E6
  run_id: minted-bo-truong-theo-loai-hinh-E6-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T15:24:26Z
  output: |
    Duration  2.16s (tests 34%, import 29%, transform 25%, environment 12%)
    __EXIT=0

- eval: E7
  run_id: minted-bo-truong-theo-loai-hinh-E7-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T15:24:26Z
  output: |
    Duration  18.69s (tests 99%, import 1%, transform 1%)
    __EXIT=0

- eval: E8
  run_id: minted-bo-truong-theo-loai-hinh-E8-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T15:24:26Z
  output: |
    Duration  17.94s (tests 98%, import 1%, transform 1%)
    __EXIT=0

- eval: E9
  run_id: minted-bo-truong-theo-loai-hinh-E9-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T15:24:26Z
  output: |
    Duration  2.81s (transform 50%, import 31%, environment 12%, tests 8%)
    __EXIT=0

- eval: E10
  run_id: minted-bo-truong-theo-loai-hinh-E10-r6
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-19T15:24:26Z
  screenshot: evidence/E10-ho-so-can-ho-360-sang.png
  observed: |
    Frame by frame, compared with Expected:
    - E10-ho-so-can-ho-1440-sang and -toi (C1-1306, Căn hộ): the CĂN section runs Loại căn 3PN, Toà [MAU] Toà C1, Loại hình Căn hộ, Diện tích 110,4 m², Hướng Bắc, Tầng 13, Trục 06, Phòng ngủ 3, Dự án. There is no Số tầng, Hoàn thiện, Vị trí lô or Loại thấp tầng. «Mức đủ» is 5/9. Labels sit in one left column and values in one column at x≈1065. Both themes are readable. Matches.
    - E10-ho-so-can-ho-360-sang and -toi: the same fields in one column, labels left and values at x≈128. «Dự án Vinhomes Ocean Park 3 – The Crown» wraps onto two lines with nothing cut. No horizontal scroll. The header has C1-1306 in full. Matches.
    - E10-ho-so-nha-pho-1440-sang and -toi (LK01-01, Nhà phố): Loại căn —, Dãy LK01, Loại hình Nhà phố, Diện tích 96,5 m², Hướng —, Số tầng 4, Hoàn thiện Thô, Vị trí lô Lô góc, Loại thấp tầng Liền kề, Phòng ngủ —. There is no Tầng. «Mức đủ» is 3/9 and «Còn thiếu» wraps onto a second line without being cut. Light and dark are both legible. Matches.
    - E10-ho-so-nha-pho-360-sang and -toi: the same four low-rise fields with values, no Tầng, aligned, no horizontal scroll. The list is cut at the bottom only because the panel scrolls. Matches.
    - E10-ho-so-biet-thu-1440-sang (BT01-01, Biệt thự): Dãy BT01, Loại hình Biệt thự, 180 m², Số tầng 3, Hoàn thiện Hoàn thiện cơ bản, Vị trí lô Lô góc, Loại thấp tầng Song lập. No Tầng. Matches.
    - E10-ban-nhap-nha-pho-1440-sang (Căn mới, Bản nháp, LK01-02): the Loại hình select shows «Theo danh mục · Nhà phố». Dãy LK01, Số tầng 4, Hoàn thiện ngoài, Vị trí lô giữa and Loại thấp tầng Liền kề are shown as read-only values. The Diện tích, Hướng and Phòng ngủ inputs are blank with the «Không bắt buộc» hint. Under «Loại hình» the hint is only «Không bắt buộc», with no separate source sentence. Labels and values are aligned and nothing is cut. Matches (see the A3 note).
    - E10-ban-nhap-chua-ro-1440-sang (hand-made draft, Mã căn ZZ-...-TAY): the Toà and Căn inputs are empty. Loại hình is empty with the chooser at «Theo danh mục». The chip says «Chưa đủ để rao», and there are no low-rise fields. Nothing is cut. Matches.
    - E10-ho-so-chua-ro-414-sang (ZZ-anh-414-...): Loại căn —, Toà [Toà] ZZ, Loại hình —, Dự án —. «Mức đủ» is 1/6 and «Còn thiếu: Loại hình, Nội thất, Pháp lý, Tài chính, Hiện trạng». The title is cut with an ellipsis, which is the known limit. No horizontal scroll. Matches.
    - E10-ho-so-chua-ro-chon-414-sang: the record is in its edit state with a Giá chào field, Thôi and Lưu buttons, and Diện tích and Hướng inputs. A dropdown is open over the Loại căn and Loại hình rows with Căn hộ, Nhà phố, Biệt thự, Đất and Theo danh mục (ticked). This is the type chooser in place. The popup covers the neighbouring rows, which is normal overlay behaviour. Matches.
  network_observed: n-a (driver)
  output: |
    A5 PASS. After «Loại hình» is pressed, the unknown record is in its edit state. The chooser opens in place with Căn hộ, Nhà phố, Biệt thự, Đất and «Theo danh mục» (ticked), with Lưu and Thôi buttons (AC-6).
    A6 PASS. No text is cut in the unit sections or the drafts. The only clipped text is the title «ZZ-anh-414-...» at 414 and the narrow panel header at 360, the known limit Hỏi-E10 (the older record header pattern).
    A7 PASS. Labels and values line up in a column in every frame, including the draft's read-only rows against its inputs. Text is readable on both light and dark backgrounds. No horizontal scrollbar or overflow shows in the 360 and 414 frames.

- eval: E11
  run_id: minted-bo-truong-theo-loai-hinh-E11-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T15:24:26Z
  output: |
    2 passed (38.1s)
    __EXIT=0

- eval: E12
  run_id: minted-bo-truong-theo-loai-hinh-E12-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T15:24:26Z
  output: |
    Duration  8.12s (tests 33%, import 29%, transform 25%, environment 13%)
    __EXIT=0

- eval: E13
  run_id: minted-bo-truong-theo-loai-hinh-E13-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T15:24:26Z
  output: |
    2 passed (17.6s)
    __EXIT=0

- eval: E14
  run_id: minted-bo-truong-theo-loai-hinh-E14-r6
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-19T15:24:26Z
  output: |
    13 tệp giao diện ngoài bản đồ
    __EXIT=0

- eval: E15
  run_id: minted-bo-truong-theo-loai-hinh-E15-r6
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-19T15:24:26Z
  output: |
    __EXIT=0

- eval: E16
  run_id: minted-bo-truong-theo-loai-hinh-E16-r6
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-19T15:24:26Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-bo-truong-theo-loai-hinh-SUITE-make_check-r6
  exit_code: 0
  verified_at: 2026-12-19T15:24:26Z

- cmd: npm run build
  run_id: minted-bo-truong-theo-loai-hinh-SUITE-build-r6
  exit_code: 0
  verified_at: 2026-12-19T15:24:26Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên HEAD lẫn baseline), cần viết lại để assert hành vi mới hoặc xác nhận là regression-guard có chủ ý:
- E14 (config:executors.design.khuon): regression-guard có chủ ý, lưới khuôn của kho.
- E15 (config:executors.design.floor): regression-guard có chủ ý, lưới sàn thiết kế bắt buộc của kho; vế «không nhãn viết cứng» do bài ngôn ngữ của make check giữ.

Baseline không đo:
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E1: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E2: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E3: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E4: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E5: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E6: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E7: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E8: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E9: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E11: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E12: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E13: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 6: all 16 evals passed on the pinned tree; no failed eval, no judgment item. Round 6 keeps the round 5 fixes with the named new-tree flag. Earlier rounds (1 to 5) are not re-listed in this file.

### Re-pin lần 1 — 2026-12-20, do gộp origin/main eb6aa942e trước PR DT-7 (làn mới sau E12 dời dòng)
run_id: repin-20261220T040638Z-94306
sha: bbcfcbc62d796aaaa4d6f261615bbda30fb66b23 · suites: 3 lệnh exit 0 · evals: 15/15 eval máy đạt kỳ vọng · ngoài làn máy: E10 · diff chạm vật đo ngoài làn máy: E10 — chưa chứng lại, đi vòng S4 delta · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · chạy lại theo phần đổi: E1 (vùng bị chạm: src/modules/listings/ui/index.tsx), E2 (vùng bị chạm: src/modules/listings/ui/index.tsx), E3 (vùng bị chạm: src/modules/listings/ui/index.tsx), E4 (vùng bị chạm: src/modules/listings/ui/index.tsx), E5 (vùng bị chạm: src/modules/listings/ui/index.tsx), E6 (vùng bị chạm: src/modules/listings/ui/index.tsx), E7 (vùng bị chạm: src/modules/listings/ui/index.tsx), E8 (vùng bị chạm: src/modules/listings/ui/index.tsx), E9 (vùng bị chạm: src/modules/listings/ui/index.tsx), E11 (vùng bị chạm: src/modules/listings/ui/index.tsx), E12 (vùng bị chạm: src/modules/listings/ui/index.tsx), E13 (vùng bị chạm: src/modules/listings/ui/index.tsx), E14 (lệnh mang biến shell — không biết lệnh đọc tệp nào), E15 (lệnh mang biến shell — không biết lệnh đọc tệp nào), E16 (lệnh trùng một suite chung — suite luôn chạy)

### Re-pin lần 2 — 2026-12-20, do ghim lại bằng làn eval
run_id: repin-20261220T104726Z-11777
sha: 21d724d3070be414c87b9128de4a0163f8d88c7d · suites: 3 lệnh exit 0 · evals: 15/15 eval máy đạt kỳ vọng · ngoài làn máy: E10 · diff chạm vật đo ngoài làn máy: E10 — chưa chứng lại, đi vòng S4 delta · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · chạy lại theo phần đổi: E1 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh), E2 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh), E3 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh), E4 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh), E5 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh), E6 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh), E7 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh), E8 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh), E9 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh), E11 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh), E12 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh), E13 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh), E14 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh), E15 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh), E16 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh)
