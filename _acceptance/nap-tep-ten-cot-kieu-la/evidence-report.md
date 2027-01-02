---
schema_version: 2
feature_slug: nap-tep-ten-cot-kieu-la
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 6a66a2f31eb59e63fd5771bf332bdc0526fbb4b7
human_signoff: Phan Le Manh 2027-01-02
---

# Evidence Report: nap-tep-ten-cot-kieu-la

còn 3 mục trong hợp đồng chưa định đoạt — người quyết ở Cổng Bằng chứng


| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-nap-tep-ten-cot-kieu-la-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh
  verified_at: 2027-01-02T12:05:50Z
  output: |
    E1: 14/14 breaks red

    __EXIT=0

- eval: E2
  run_id: E2-xanh-65153
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh
  verified_at: 2027-01-02T12:05:50Z
  output: |
    E2: 3/3 breaks red

    __EXIT=0

- eval: E3
  run_id: 64921
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh
  verified_at: 2027-01-02T12:05:50Z
  output: |
    E3: signed tests, 15 files: 2188/2188 cases passed

    __EXIT=0

- eval: E4
  run_id: minted-nap-tep-ten-cot-kieu-la-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh
  verified_at: 2027-01-02T12:05:50Z
  output: |
    E4: 1/1 breaks red

    __EXIT=0

- eval: E5
  run_id: minted-nap-tep-ten-cot-kieu-la-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh
  verified_at: 2027-01-02T12:05:50Z
  output: |
    E5: 3/3 breaks red

    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-ten-cot-kieu-la-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2027-01-02T12:05:50Z

- cmd: npm run build
  run_id: minted-nap-tep-ten-cot-kieu-la-SUITE-build-r2
  exit_code: 0
  verified_at: 2027-01-02T12:05:50Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-nap-tep-ten-cot-kieu-la-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2027-01-02T12:05:50Z

## Known limits

Chủ kho nhận ở Cổng Bằng chứng ngày 2/1/2027:

- Số tài khoản sáu chữ số có gạch kiểu Nhật hay ký tự vô hình sau từ chỉ tài khoản, mà số trông như tháng và năm, vẫn gửi cho Claude: «STKー45-2034»; có từ trước hàng này (AC-1).
- Email có dấu chấm là ･, ㆍ, ⋅ hoặc ∙ vẫn gửi cho Claude: «mau@example･com»; có từ trước hàng này (AC-1).
- Giá và ngày đứng sau gạch kiểu Nhật hay ký tự vô hình, sau «TK» hay «Tài khoản», bị che nhầm: «TKー125.000đồng», «TKー2026-10-09»; lỗi mới của hàng này, tên cột gõ thường không đổi (AC-2).
- Ngoài-2: email có ngoặc quanh tên hoặc tên miền, kèm dấu cách quanh @, như «Email (mau) @ example.com», vẫn gửi cho Claude; có từ trước hàng này.

Các mục ngoài hợp đồng còn lại: «Notes» của hợp đồng.

## Ngoài hợp đồng

## Analyst

Ghi chú của phiên chính: ba mục trong hợp đồng đều chạy lại được trên lời gọi thật. Hai mục để lọt (số tài khoản, email) có từ trước hàng này; mục che nhầm giá và ngày là lỗi mới của hàng này. Mục ngoài hợp đồng số 2 cũng để lọt email. Luật L2 của `wiki/decisions/0056-luat-cham-bai-do.md` để chủ kho quyết ở cổng, máy không tự ghi giới hạn. Lời chủ kho lúc 16:03 ngày 2/1/2027: trượt nữa thì dừng và báo. Bảng so và giá của lối sửa ở mục «So hai bản».

Dòng của lượt chấm: none — không eval nào được ghi nhận là xanh trên cả nhánh lẫn baseline. Baseline của cả năm eval không đo được (n-a), nên cũng chưa eval nào được chứng minh là red trên code cũ.

Baseline khong do:

- bash _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9c2b99f89dc1133c00bbf9d185d0d5b6a1823fb3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9c2b99f89dc1133c00bbf9d185d0d5b6a1823fb3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9c2b99f89dc1133c00bbf9d185d0d5b6a1823fb3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh E4: bo qua baseline: tep _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9c2b99f89dc1133c00bbf9d185d0d5b6a1823fb3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh E5: bo qua baseline: tep _acceptance/nap-tep-ten-cot-kieu-la/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9c2b99f89dc1133c00bbf9d185d0d5b6a1823fb3 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: năm eval máy và ba lệnh suite đều đạt; verdict PENDING-JUDGMENT. Review nêu bốn lỗi trong hợp đồng; chủ kho chọn chấm thêm đúng một vòng, nhận nhóm A tới F là ngoài phần một (sổ quyết định d-20270102T090347Z-22, kèm lời «trượt nữa thì dừng và báo tôi»).

Round 2: năm eval máy và ba lệnh suite đều đạt; verdict PENDING-JUDGMENT. Review còn nêu ba lỗi trong hợp đồng và các mục ngoài hợp đồng, đọc review-findings.md trước khi ký.

Ghi chú về giờ: bước chạy lệnh không trả giờ đo, nên verified_at ở trên là giờ của dòng sổ quyết định cuối cùng trước vòng này (mốc chặn dưới), không phải giờ đo từng lệnh.

## So hai bản

Phiên chính tự chạy `headerToSend` ngày 2/1/2027 trên bản chính `f6c98ee77` và bản được chấm `6a66a2f31`. Chữ trong bảng là thứ gửi cho Claude.

| Tên cột gõ vào | Bản chính | Bản được chấm | Là gì |
|---|---|---|---|
| «STKー45-2034» | đi nguyên | đi nguyên | lọt từ trước |
| «STKー45/2034» | đi nguyên | đi nguyên | lọt từ trước |
| «STK (45-2034)», có ký tự vô hình sau «STK» | đi nguyên | đi nguyên | lọt từ trước |
| «mau@example･com», «mau＠example･com» | đi nguyên | đi nguyên | lọt từ trước |
| «mau@exampleㆍcom», «mau@example⋅com», «mau@example∙com» | đi nguyên | đi nguyên | lọt từ trước |
| «TKー125.000đồng» | đi nguyên | «TKー[STK]đồng» | che nhầm, lỗi mới |
| «TKー125.000 vnđ», «TKー125.000 triệu» | đi nguyên | «TKー[STK] vnđ», «TKー[STK] triệu» | che nhầm, lỗi mới |
| «TKー2026-10-09» | đi nguyên | «TKー[STK]» | che nhầm, lỗi mới |
| «Tài khoản (125.000 đồng)», có ký tự vô hình sau «khoản» | đi nguyên | «Tài khoản ([STK] đồng)» | che nhầm, lỗi mới |
| «Giá 125.000đồng», «Tài khoản (125.000 đồng)», «Ngày 2026-10-09» gõ thường | đi nguyên | đi nguyên | không đổi |

Giá của lối «trả lại để máy sửa», là ước lượng:

- Sửa mã và thêm bài: khoảng 30 phút.
- Chạy thử trọn trên một máy mini: khoảng 75 phút, theo lượt thử `0330ab52c` (kiểm toàn bộ 572 giây, bài trình duyệt 3.855 giây).
- Một vòng chấm nữa: khoảng 80 phút, theo vòng hai (4.727 giây).
- Cộng khoảng 3 giờ, chưa tính chờ máy. Vòng ấy vượt lời chủ kho lúc 16:03, nên chỉ mở khi chủ kho nói. Không chắc đạt: vòng một lộ bốn dạng, vòng hai lộ thêm ba.
