---
schema_version: 2
feature_slug: danh-muc-du-an-vnre
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: a53ce54479df59e219a221b29b79fcd869382c2e
human_signoff: Phan Le Manh 2026-12-24
---

# Evidence Report: danh-muc-du-an-vnre

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS (mang từ vòng 2) |
| E2 | AC-1 | test | PASS |
| E3 | AC-2 | test | PASS |
| E4 | AC-2 | test | PASS (mang từ vòng 1) |
| E5 | AC-3 | test | PASS |
| E6 | AC-4 | test | PASS |
| E7 | AC-4 | script | PASS |
| E8 | AC-5 | test | PASS |
| E9 | AC-5 | script | PASS |
| E10 | AC-6 | test | PASS |
| E11 | AC-7 | test | PASS |
| E12 | AC-8 | test | PASS |
| E13 | AC-8 | test | PASS |
| E14 | AC-9 | test | PASS |
| E15 | AC-9 | test | PASS |
| E16 | AC-4 | ui-check | PASS |
| E17 | AC-9 | script | PASS |
| E18 | AC-9 | script | PASS |
| E19 | AC-9 | script | PASS |
| E20 | AC-4 | test | PASS |
| E21 | AC-10 | test | PASS |
| E22 | AC-10 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-danh-muc-du-an-vnre-E1-r2
  exit_code: 0
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-24T01:51:36Z
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

- eval: E2
  run_id: r3-l1-1-20261224060756
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-24T06:07:56Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E3
  run_id: minted-danh-muc-du-an-vnre-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-24T06:07:56Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E4
  run_id: minted-danh-muc-du-an-vnre-E4-r1
  exit_code: 0
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-23T22:17:25Z
  carried_from_round: 1
  output: |
    carry-forward từ round 1 — delta không chạm paths của eval

- eval: E5
  run_id: minted-danh-muc-du-an-vnre-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-24T06:07:56Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E6
  run_id: minted-danh-muc-du-an-vnre-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-24T06:07:56Z
  output: |
    Duration  2.08s (import 37%, environment 33%, transform 25%, tests 6%)
    __EXIT=0

- eval: E7
  run_id: minted-danh-muc-du-an-vnre-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-24T06:07:56Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E8
  run_id: bskh3cj9h
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-24T06:07:56Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E9
  run_id: r3-l7-1-20261224060756
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-24T06:07:56Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E10
  run_id: minted-danh-muc-du-an-vnre-E10-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-24T06:07:56Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E11
  run_id: minted-danh-muc-du-an-vnre-E11-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-24T06:07:56Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E12
  run_id: r3-l10-1-20261224060756
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-24T06:07:56Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E13
  run_id: minted-danh-muc-du-an-vnre-E13-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-24T06:07:56Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E14
  run_id: r3-l12-1-20261224060756
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-24T06:07:56Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E15
  run_id: minted-danh-muc-du-an-vnre-E15-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-24T06:07:56Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E16
  run_id: 20261224060756
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-24T06:07:56Z
  screenshot: evidence/E16-step1.png
  observed: |
    step1/2 (danh sách 360 sáng/tối): "Cài đặt > Dự án chờ khớp", câu mô tả, "4 dòng" + Lọc; 4 dòng [MAU] gồm Khu Bến Cũ 1 căn, Khu Đất Cũ Ven Sông Phía Đông Giai Đoạn Hai 3 căn (tên xuống 3 dòng), Khu Hoa Nắng 2 căn, Vuon Sen 1 căn "Có trong danh mục"; mỗi dòng có nút "Nối danh mục"; không chữ đè.
    step3/4 (danh sách 1440 sáng/tối): menu Cài đặt, bảng Tên sàn đặt / Số căn / Dự án trong danh mục / nút Nối danh mục; tên dài hiện trọn; chưa nối là "—".
    step5/6 (hộp nối 360): "Nối danh mục", "3 căn của «[MAU] Khu Đất Cũ... Hai» sẽ chuyển sang dự án này. Sàn vẫn gõ được tên cũ.", ô Dự án, nút Lưu và Thôi xếp dọc.
    step7/8 (hộp nối 1440): cùng nội dung, hộp giữa màn, Thôi và Lưu ngang hàng.
    step9/10 (đã nối 360): Bến Cũ -> "[MAU] Bến Hoa · [MAU] Công ty Cổ phần Đầu tư và Phát triển Đô thị Hai"; Đất Cũ -> "[MAU] Hồ Đôi · [MAU] Chủ Hai"; Hoa Nắng -> "[MAU] Khu Đô Thị Mới Ven Sông Phía Nam · [MAU] Chủ Bốn"; ba dòng có "Gỡ nối", Vuon Sen còn "Nối danh mục"; chữ xuống dòng đủ; thông báo "Đã nối..." nằm ở đáy.
    step11/12 (đã nối 1440): cột danh mục hiện đủ chữ, xuống hai dòng khi dài; tên sàn đặt dài của dòng 2 bị cắt "Giai..."; ba nút Gỡ nối, một nút Nối danh mục.
    step13/14 (hỏi gỡ 360): "Gỡ nối [MAU] Khu Đất Cũ... Hai?", nói rõ 3 căn về lại dự án của sàn và phần nào ở nguyên; nút Gỡ nối và Thôi.
    step15/16 (hỏi gỡ 1440): cùng nội dung, hộp giữa màn, Thôi và Gỡ nối.
    step17/18 (phần trống 360): "Chưa có dữ liệu ở đây / Sàn chưa tự tạo dự án nào."
    step19/20 (phần trống 1440): cùng khung trống trong bố cục Cài đặt.
    step21/22 (ô Dự án 360): gõ "hồ đoi", nhóm "Trong danh mục" có hai mục "[MAU] Hồ Đôi · [MAU] Phường Hồ · [MAU] Chủ Một" và "... · [MAU] Chủ Hai", trọn chữ.
    step23/24 (ô Dự án 1440): cùng hai mục, phân biệt bằng Chủ Một / Chủ Hai, không bị cắt.
    So với phac lối A (a-1..a-4, a-dien-thoai, a-dien-thoai-hop): cùng bố cục danh sách, hộp nối, đã nối và hỏi gỡ. Khác nhỏ: nhãn ô "Dự án" nằm cạnh ô thay vì phía trên; câu hỏi gỡ dài hơn phác.
  network_observed: n-a (driver)
  output: |
    2) Ở danh-sach và da-noi 360, nút ở mép phải dừng tại x khoảng 355-356/360, lề phải hẹp hơn lề trái 16px; nút vẫn thấy trọn.
    3) Ảnh đang commit trong evidence/ có mtime 12:32, trước commit 1740c0a73 và d2c1fa9f4. Từ 1740c0a73 tới HEAD chỉ đổi tests/e2e-db và decisions.jsonl, không đổi src. Việc chấm dựa trên ảnh chụp mới ở HEAD.
    Frame đã lưu trong .acceptance-runs/danh-muc-du-an-vnre/s4-ui/20261224060756/: E16-step1..4 = danh-sach (360 sáng, 360 tối, 1440 sáng, 1440 tối); step5..8 = hop-noi; step9..12 = da-noi; step13..16 = hoi-go; step17..20 = phan-trong; step21..24 = o-du-an (cùng thứ tự).

- eval: E17
  run_id: minted-danh-muc-du-an-vnre-E17-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-24T06:07:56Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E18
  run_id: minted-danh-muc-du-an-vnre-E18-r3
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-24T06:07:56Z
  output: |
    __EXIT=0

- eval: E19
  run_id: minted-danh-muc-du-an-vnre-E19-r3
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-24T06:07:56Z
  output: |
    23 tệp giao diện ngoài bản đồ
    __EXIT=0

- eval: E20
  run_id: minted-danh-muc-du-an-vnre-E20-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-24T06:07:56Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E21
  run_id: minted-danh-muc-du-an-vnre-E21-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-24T06:07:56Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E22
  run_id: minted-danh-muc-du-an-vnre-E22-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-24T06:07:56Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-danh-muc-du-an-vnre-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-24T06:07:56Z

- cmd: npm run build
  run_id: minted-danh-muc-du-an-vnre-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-24T06:07:56Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-danh-muc-du-an-vnre-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-12-24T06:07:56Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên nhánh lẫn trên mã nền):

- E18 (chấm sàn thiết kế): không đỏ trên mã nền, nên đo bộ chấm chứ không chứng minh tính năng. Đây là chốt chống thụt lùi; người duyệt xác nhận là có chủ ý.
- E19 (chấm khuôn): như E18.

Baseline khong do

- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E2: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 04af6aa79d052aded184abd13ead2692e5725b89 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E3: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 04af6aa79d052aded184abd13ead2692e5725b89 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E5: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 04af6aa79d052aded184abd13ead2692e5725b89 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E6: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 04af6aa79d052aded184abd13ead2692e5725b89 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E7: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 04af6aa79d052aded184abd13ead2692e5725b89 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E8: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 04af6aa79d052aded184abd13ead2692e5725b89 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E9: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 04af6aa79d052aded184abd13ead2692e5725b89 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E10: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 04af6aa79d052aded184abd13ead2692e5725b89 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E11: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 04af6aa79d052aded184abd13ead2692e5725b89 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E12: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 04af6aa79d052aded184abd13ead2692e5725b89 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E13: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 04af6aa79d052aded184abd13ead2692e5725b89 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E14: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 04af6aa79d052aded184abd13ead2692e5725b89 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E15: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 04af6aa79d052aded184abd13ead2692e5725b89 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E17: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 04af6aa79d052aded184abd13ead2692e5725b89 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E20: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 04af6aa79d052aded184abd13ead2692e5725b89 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E21: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 04af6aa79d052aded184abd13ead2692e5725b89 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E22: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 04af6aa79d052aded184abd13ead2692e5725b89 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval chạy một lượt, không eval nào cho kết quả lẫn lộn.

## Iterations

Round 1: E16 failed — ở bề ngang 1440, sau khi nối, ô «Dự án trong danh mục» bị cắt chữ, mất phường và chủ đầu tư nên không biết đã nối vào dự án nào trong hai dự án trùng tên. Trả về bước làm.

Round 2: mọi eval và lệnh suite đạt (E4 mang sang từ round 1). Soát mã còn một phát hiện trong hợp đồng (AC-4): ô danh sách vẫn có thể cắt chữ phân biệt khi tên dự án ngắn đi với chữ phân biệt dài. Chờ người quyết.

Round 3: mọi eval và lệnh suite đạt (E1 mang sang từ round 2, E4 từ round 1). Soát mã không còn phát hiện trong hợp đồng; các phát hiện ngoài hợp đồng nằm ở review-findings.md, người quyết ở Cổng Bằng chứng.

### Re-pin lần 1 — 2026-12-24, do mã đổi sau chữ ký (khung hộp thoại chừa chỗ cho nút đóng, cột nút của lưới hẹp đi một chữ số) và ghép main có hàng go-postgres-kem-volume
run_id: repin-20261224T103114Z-10656
sha: a53ce54479df59e219a221b29b79fcd869382c2e · suites: 3 lệnh exit 0 · evals: 21/21 eval máy đạt kỳ vọng · ngoài làn máy: E16 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · chạy lại theo phần đổi: E1 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/danh-muc-du-an-vnre/rang/bai-cu.mjs), E2 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/danh-muc-du-an-vnre/rang/bai-cu.mjs), E3 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/danh-muc-du-an-vnre/rang/bai-cu.mjs), E4 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/danh-muc-du-an-vnre/rang/bai-cu.mjs), E5 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/danh-muc-du-an-vnre/rang/bai-cu.mjs), E6 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/danh-muc-du-an-vnre/rang/bai-cu.mjs), E7 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/danh-muc-du-an-vnre/rang/bai-cu.mjs), E8 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/danh-muc-du-an-vnre/rang/bai-cu.mjs), E9 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/danh-muc-du-an-vnre/rang/bai-cu.mjs), E10 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/danh-muc-du-an-vnre/rang/bai-cu.mjs), E11 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/danh-muc-du-an-vnre/rang/bai-cu.mjs), E12 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/danh-muc-du-an-vnre/rang/bai-cu.mjs), E13 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/danh-muc-du-an-vnre/rang/bai-cu.mjs), E14 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/danh-muc-du-an-vnre/rang/bai-cu.mjs), E15 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/danh-muc-du-an-vnre/rang/bai-cu.mjs), E17 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/danh-muc-du-an-vnre/rang/bai-cu.mjs), E18 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/danh-muc-du-an-vnre/rang/bai-cu.mjs), E19 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/danh-muc-du-an-vnre/rang/bai-cu.mjs), E20 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/danh-muc-du-an-vnre/rang/bai-cu.mjs), E21 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/danh-muc-du-an-vnre/rang/bai-cu.mjs), E22 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/danh-muc-du-an-vnre/rang/bai-cu.mjs)
