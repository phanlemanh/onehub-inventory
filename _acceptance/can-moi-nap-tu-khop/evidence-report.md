---
schema_version: 2
feature_slug: can-moi-nap-tu-khop
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: ee7e264590860f6d61d2e46bd36981c3efdbabe3
human_signoff:
---

# Evidence Report: can-moi-nap-tu-khop

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Vòng 4 bị loại vì lệnh suite `DATABASE_URL= make e2e` không qua (2 ca đỏ). Tám eval E1–E8, `make check` và `npm run build` đều qua. Lệnh đỏ không gắn với eval nào nên `failed_evals` để trống. Rà soát mã còn một điểm trong hợp đồng (AC-3, mức vừa), xem `review-findings.md`.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-can-moi-nap-tu-khop-E1-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-moi-nap-tu-khop/rang/chay.sh
  verified_at: 2026-12-24T10:52:08Z
  output: |
    Duration  18.59s (tests 94%, import 4%, transform 2%)
    __EXIT=0

- eval: E2
  run_id: minted-can-moi-nap-tu-khop-E2-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-moi-nap-tu-khop/rang/chay.sh
  verified_at: 2026-12-24T10:52:08Z
  output: |
    Duration  5.55s (tests 80%, import 14%, transform 6%)
    __EXIT=0

- eval: E3
  run_id: minted-can-moi-nap-tu-khop-E3-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-moi-nap-tu-khop/rang/chay.sh
  verified_at: 2026-12-24T10:52:08Z
  output: |
    Duration  237.23s (tests 100%)
    __EXIT=0

- eval: E4
  run_id: minted-can-moi-nap-tu-khop-E4-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-moi-nap-tu-khop/rang/chay.sh
  verified_at: 2026-12-24T10:52:08Z
  output: |
    Duration  45.71s (tests 97%, import 2%, transform 1%)
    __EXIT=0

- eval: E5
  run_id: minted-can-moi-nap-tu-khop-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-moi-nap-tu-khop/rang/chay.sh
  verified_at: 2026-12-24T10:52:08Z
  output: |
    Duration  13.38s (tests 92%, import 6%, transform 2%)
    __EXIT=0

- eval: E6
  run_id: minted-can-moi-nap-tu-khop-E6-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-moi-nap-tu-khop/rang/chay.sh
  verified_at: 2026-12-24T10:52:08Z
  output: |
    none-of-the-codes: 1856 → 2460, 604 more (at most 650); 0 matched
    __EXIT=0

- eval: E7
  run_id: minted-can-moi-nap-tu-khop-E7-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-moi-nap-tu-khop/rang/chay.sh
  verified_at: 2026-12-24T10:52:08Z
  output: |
    Duration  25.15s (tests 96%, import 3%, transform 1%)
    __EXIT=0

- eval: E8
  run_id: minted-can-moi-nap-tu-khop-E8-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-moi-nap-tu-khop/rang/chay.sh
  verified_at: 2026-12-24T10:52:08Z
  output: |
    Duration  10.26s (tests 91%, import 7%, transform 3%)
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-can-moi-nap-tu-khop-SUITE-make_check-r4
  exit_code: 0
  verified_at: 2026-12-24T10:52:08Z

- cmd: npm run build
  run_id: minted-can-moi-nap-tu-khop-SUITE-build-r4
  exit_code: 0
  verified_at: 2026-12-24T10:52:08Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-can-moi-nap-tu-khop-SUITE-DATABASE_URL_make_e2e-r4
  exit_code: 2
  verified_at: 2026-12-24T10:52:08Z
  output: |
    2 failed
      [360] › tests/e2e/sua-ca-ho-so.spec.ts:398:5 › rời khi đang sửa › Đóng: with a change asks «Bỏ thay đổi?»; «Ở lại» keeps the text; without a change leaves at once
      [1024] › tools/e2e_templates/suite.ts:281:9 › man contacts › vung › pha vung loc-dau-cot: them mot dong khong khop
    2925 skipped
    2597 passed (28.6m)
    gac-hydration: 0 canh bao
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai
    make: *** [e2e] Error 1

Hai ca đỏ của `make e2e`:

- Ca 360 (`sua-ca-ho-so.spec.ts`): hết 5 giây chờ ở bước «left after Đóng».
- Ca 1024 (màn contacts): `page.waitForTimeout: Page crashed` trong lúc chờ trang gắn xong (`tests/e2e/sua-trang.ts:49`).

Vòng này chưa chẩn đoán nguyên nhân của hai ca, nên chưa kết luận chúng có liên quan tới thay đổi của hàng này hay không. Giờ chạy chính xác không có trong kết quả máy, nên `verified_at` chỉ ghi ngày.

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval nào được ghi nhận là xanh trên cả HEAD lẫn baseline. Baseline của cả tám eval là n-a (không đo), nên báo cáo này chưa có bằng chứng A/B rằng các eval phân biệt được code cũ với code mới.

Baseline khong do

- bash _acceptance/can-moi-nap-tu-khop/rang/chay.sh E1: bo qua baseline: tep _acceptance/can-moi-nap-tu-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 76135b024f1925c5981631f1a7fa236a66d94761 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-moi-nap-tu-khop/rang/chay.sh E2: bo qua baseline: tep _acceptance/can-moi-nap-tu-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 76135b024f1925c5981631f1a7fa236a66d94761 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-moi-nap-tu-khop/rang/chay.sh E3: bo qua baseline: tep _acceptance/can-moi-nap-tu-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 76135b024f1925c5981631f1a7fa236a66d94761 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-moi-nap-tu-khop/rang/chay.sh E4: bo qua baseline: tep _acceptance/can-moi-nap-tu-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 76135b024f1925c5981631f1a7fa236a66d94761 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-moi-nap-tu-khop/rang/chay.sh E5: bo qua baseline: tep _acceptance/can-moi-nap-tu-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 76135b024f1925c5981631f1a7fa236a66d94761 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-moi-nap-tu-khop/rang/chay.sh E6: bo qua baseline: tep _acceptance/can-moi-nap-tu-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 76135b024f1925c5981631f1a7fa236a66d94761 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-moi-nap-tu-khop/rang/chay.sh E7: bo qua baseline: tep _acceptance/can-moi-nap-tu-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 76135b024f1925c5981631f1a7fa236a66d94761 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-moi-nap-tu-khop/rang/chay.sh E8: bo qua baseline: tep _acceptance/can-moi-nap-tu-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 76135b024f1925c5981631f1a7fa236a66d94761 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — không eval nào chạy nhiều lần và không eval nào dao động.

## Iterations

Round 1: E1–E8 và ba lệnh suite đều qua trên Mini M6; verdict PENDING-JUDGMENT. Rà soát mã nêu một điểm trong hợp đồng (AC-3, thứ tự khớp giữa hai cách viết trong một tệp) và chín mục ngoài hợp đồng. Sau vòng này đã sửa thứ tự khớp và siết phép đo E3, E4, E5, E8 (decisions.jsonl d-21 đến d-25); hai ngả được để ngoài (d-26, d-27).

Round 2: E1–E8 và ba lệnh suite đều qua trên Mini M6-01; verdict PENDING-JUDGMENT vì rà soát mã còn bốn mục trong hợp đồng, cùng về AC-3. Sau vòng này câu luật trong ontology, wiki và chú thích được nói hẹp lại và E3 được thêm ca (d-28 đến d-34).

Round 3: E1–E8 và ba lệnh suite đều qua trên Mini M6-01; verdict PENDING-JUDGMENT vì còn một mục trong hợp đồng (AC-3, mức vừa: khớp căn vừa tạo ở một lô có thể làm lô sau bỏ dòng đã hứa). Đã tới trần ba vòng; chủ kho chọn lối sửa theo cách giữ chỗ rồi chấm vòng 4, vượt trần (d-38). Sau vòng này đã sửa mã, siết phép đo và ghi các hạn chế chủ kho nhận (d-43 đến d-63).

Round 4: REJECT. E1–E8, `make check` và `npm run build` qua; `DATABASE_URL= make e2e` đỏ 2 ca. Rà soát mã còn một mục trong hợp đồng (AC-3, mức vừa: hoàn tác một lần nạp khớp một căn đã hứa vào căn danh mục đang có tin, lô sau bỏ dòng của nó) và có thêm sáu mục ngoài hợp đồng mới. Theo d-38, vòng 4 không đạt thì dừng và trình lại chủ kho.
