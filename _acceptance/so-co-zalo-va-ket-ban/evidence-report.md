---
schema_version: 2
feature_slug: so-co-zalo-va-ket-ban
verdict: REJECT
failed_evals: [E10U]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 829a7613a3652d8f94d67db9cde0031fc0faf9da
human_signoff:
---

# Evidence Report: so-co-zalo-va-ket-ban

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
| E9 | AC-9 | test | PASS |
| E10 | AC-10 | script | PASS |
| E10U | AC-10 | ui-check | FAIL |
| E11 | AC-11 | script | PASS |
| E12 | AC-12 | script | PASS |
| E13 | AC-10 | script | PASS |
| E14 | AC-10 | script | PASS |
| E15 | AC-10 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-so-co-zalo-va-ket-ban-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh
  verified_at: 2026-12-26T09:31:09Z
  output: |
        + false

    __EXIT=0

- eval: E2
  run_id: r1-l2-1-20261226093109
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh
  verified_at: 2026-12-26T09:31:09Z
  output: |
        AssertionError: the old number's person: expected 'person' not to be 'person' // Object.is equality

    __EXIT=0

- eval: E3
  run_id: minted-so-co-zalo-va-ket-ban-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh
  verified_at: 2026-12-26T09:31:09Z
  output: |
        Received: "[Tên] xChủ bánSố chủ nhà: •••• ••• 099Z[Tên] ZChưa kết bạn với Zalo của sàn.Lời cho người cũ16/150ThôiGửi lời mờiGửi từ Zalo của sàn, chủ nhà không thấy tên bạn."

    __EXIT=0

- eval: E4
  run_id: minted-so-co-zalo-va-ket-ban-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh
  verified_at: 2026-12-26T09:31:09Z
  output: |
        +   "known": "attached",

    __EXIT=0

- eval: E5
  run_id: minted-so-co-zalo-va-ket-ban-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh
  verified_at: 2026-12-26T09:31:09Z
  output: |
        +   "known": "never",

    __EXIT=0

- eval: E6
  run_id: minted-so-co-zalo-va-ket-ban-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh
  verified_at: 2026-12-26T09:31:09Z
  output: |
    «Lưu» one shade lighter: red with «owner part moved: off-adding-1440»

    __EXIT=0

- eval: E7
  run_id: minted-so-co-zalo-va-ket-ban-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh
  verified_at: 2026-12-26T09:31:09Z
  output: |
        +   {

    __EXIT=0

- eval: E8
  run_id: minted-so-co-zalo-va-ket-ban-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh
  verified_at: 2026-12-26T09:31:09Z
  output: |
        + Received:

    __EXIT=0

- eval: E9
  run_id: minted-so-co-zalo-va-ket-ban-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh
  verified_at: 2026-12-26T09:31:09Z
  output: |
    without stop 2: red with «E3 exits 0 with «database» red»

    __EXIT=0

- eval: E10
  run_id: minted-so-co-zalo-va-ket-ban-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh
  verified_at: 2026-12-26T09:31:09Z
  output: |
        - Timeout 5000ms exceeded while waiting on the predicate

    __EXIT=0

- eval: E10U
  run_id: minted-so-co-zalo-va-ket-ban-E10U-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh
  verified_at: 2026-12-26T09:31:09Z
  screenshot: evidence/E10U-step1.png
  observed: |
    Đã mở bằng Read cả 20 tệp E10U-step*.png.
    - step1 (bh-chua-ro-1-1440): dòng "[Tên] Chủ 28 · •••• ••• 028", dưới là khối "[Tên] Zalo 28", "Chưa rõ lời mời đã đi chưa..." và nút "Tìm trên Zalo".
    - step2-5 (phần chủ nhà 360): chua-ro, co-1/2/3 (sáng, tối), da-moi, het-luot, het-luot-gui, het-phien, het-tim, ho-moi, khac, khong-1/2, la-ban, loi, mat, menu, moi-1/2/3, qua-han, tat-1/2, thieu, tu-choi, van-chua-ro. Khối nằm dưới dòng chủ nhà, chữ và viền đỏ đúng. co-1 và thieu: nút tìm lệch sang trái. van-chua-ro: khác ảnh đã duyệt (không thẻ, có câu "không có Zalo").
    - step6-9 (cùng các cảnh ở 1440, kèm nền tối): khớp bố cục đã duyệt, trừ van-chua-ro; menu không có "Sửa".
    - step10: bh-toan-co-2 và toan-moi-2 ở 360 (ngăn căn, khối Zalo dưới ô số và dòng chủ nhà); ht-moi và ht-soan 360 sáng, tối (ht-moi có thêm ô trả lời và thông báo "Đã gửi lời mời...").
    - step11: ht-thay 360 sáng, tối ("Chưa kết bạn" + "Kết bạn"); lh-bang 360 sáng, tối (cột Zalo nằm ngoài khung đầu như ảnh đã duyệt); lh-chao 360 sáng, tối (ô lời chào, "Thôi", "Gửi lời mời").
    - step12-13 (360): lh-hetphien (dòng ổ khoá), lh-khac (câu gắn liên hệ khác), lh-khongchu (dòng ổ khoá "Chỉ kết bạn được..."), lh-lai ("Đã mời kết bạn 25/11", ảnh đã duyệt là "Chưa kết bạn" + "Kết bạn"), lh-menu ("Tìm trên Zalo"), lh-moi ("Đã mời 26/12 · [Tên] D"), lh-thay sáng, tối.
    - step14-16: bh-toan ở 1440, ht-moi/soan/thay 1440 sáng, tối, lh-bang-1440 (cột "Zalo" đọc trọn chữ).
    - step17-20: lh-bang-toi, lh-chao (sáng, tối), lh-hetphien, lh-khac, lh-khongchu, lh-lai, lh-loc (bộ lọc "Zalo: Chưa tìm"), lh-menu, lh-moi, lh-thay (sáng, tối) ở 1440. Số đã lưu đều che; lh-lai khác trạng thái như trên.
  network_observed: n-a (driver)
  output: |
    TÓM TẮT: 2 ảnh không chụp đúng trạng thái đã duyệt (lh-lai, bh-van-chua-ro-1), nên câu "dáng giống ảnh đã duyệt?" không thể trả lời "có" cho mọi ảnh. Theo người chấm, cả hai do cảnh đo rang/anh.pw.ts dựng khác, chưa thấy lỗi sản phẩm: chữ và nút hiện ra đúng bảng trạng thái ở design.md.
    Lệnh chụp: bash _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh anh (làn zl4, cổng 5599).
    - Lần 1: __EXIT=1, 9/10 đạt. Ca "1440 › Bảng hàng: ô thêm chủ nhà, tìm, mời" đỏ: region not hydrated (shown 1, hydrated 0), tại openUnit, anh.pw.ts:203. Lúc đó tải máy khoảng 104-112.
    - Lần 2, nguyên văn lệnh ấy: __EXIT=0, 10/10 đạt. 109 ảnh đều mới. Chỉ ảnh lần 2 được chấm.
    - So với 131 ảnh ở anh/, thiếu 22: các khổ 1024 và 414, cùng bh-tu, bh-trong, bh-co-can (ba lối không chọn). Bước 1 chỉ đòi 360 và 1440.
    Điều 1 đến 10: CÓ.
    Điều 11 (dáng giống ảnh đã duyệt): CÓ ở các ảnh còn lại, KHÔNG ở:
    - lh-lai-360 và -1440: ảnh đã duyệt là hồ sơ mở lại, "Chưa kết bạn với Zalo của sàn." + "Kết bạn", có "Tìm trên Zalo" cạnh số (trạng thái found-before). Ảnh mới là "Đã mời kết bạn 25/11 · [Tên] D" + "Tìm trên Zalo" (invited-long-ago). Cảnh đo đã mời rồi lùi 31 ngày, nên trạng thái "đã thấy trước đó" ở Liên hệ không có ảnh nào để đối chiếu.
    - bh-van-chua-ro-1-360 và -1440: ảnh đã duyệt là thẻ người Zalo (ảnh, tên) + "Zalo không cho biết lời mời trước đã đi chưa." + "Kết bạn". Ảnh mới không có thẻ, thêm câu "Số này không có Zalo, hoặc người ấy chặn tìm bằng số." phía trên. Cảnh đo cho số ấy không còn ai trả lời (addPerson user ""), không phải ca "thấy người, không rõ quan hệ" như bản mẫu.
    Khác biệt nhỏ, ghi nhận, không tính là "không" (người duyệt nên xem):
    - bh-co-1-360 (sáng, tối) và bh-thieu-1-360: nút "Tìm trên Zalo" nằm sát mép trái, ảnh đã duyệt thụt dưới cột ô nhập. Ở 1440 thụt đúng.
    - ht-moi (mọi khổ): sau khi mời, dưới dòng "Đã mời" còn có ô "Trả lời / Ghi chú nội bộ" (ở 1440 kèm dòng ổ khoá "Chưa gửi được lúc này."). Ảnh đã duyệt chỉ có dòng "Đã mời".
    - ht-soan: có thêm nút "Thôi" và câu "Gửi từ Zalo của sàn..." nằm ngoài khung. Khớp bảng trạng thái.
    - bh-het-luot-1: không còn thẻ người Zalo sau khi mở lại, chỉ còn dòng chữ (đúng luật không giữ tên và ảnh ở design.md).
    - Ảnh đại diện là vòng tròn chữ/số thay hình người. Menu bh-menu-1 và lh-menu thiếu "Sửa"/"Xoá liên hệ", đầu hồ sơ Liên hệ thiếu "Sửa": người phụ trách trong dữ liệu dựng là CompanyAdmin, không phải người xem. lh-khongchu dùng liên hệ khác và có thêm câu về số đủ.
    - Khung ngoài ở 1440 có cột "Liên hệ / Loại liên hệ" và thanh bên khác ảnh đã duyệt, ngoài khối Zalo.
    Ảnh: E10U-step1.png (ảnh đơn đầu tiên); E10U-step2.png đến E10U-step20.png (ghép cặp trái = đã duyệt, phải = mới, phủ đủ 109 ảnh), trong .acceptance-runs/so-co-zalo-va-ket-ban/s4-ui/20261226093109/. Ảnh gốc ở .acceptance-runs/so-co-zalo-va-ket-ban/e10u/.

- eval: E11
  run_id: minted-so-co-zalo-va-ket-ban-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh
  verified_at: 2026-12-26T09:31:09Z
  output: |
      11 passed (4.2m)

    __EXIT=0

- eval: E12
  run_id: minted-so-co-zalo-va-ket-ban-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh
  verified_at: 2026-12-26T09:31:09Z
  output: |
        Expected: visible

    __EXIT=0

- eval: E13
  run_id: minted-so-co-zalo-va-ket-ban-E13-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-26T09:31:09Z
  output: |
    __EXIT=0

- eval: E14
  run_id: minted-so-co-zalo-va-ket-ban-E14-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-26T09:31:09Z
  output: |
    58 tệp giao diện ngoài bản đồ

    __EXIT=0

- eval: E15
  run_id: minted-so-co-zalo-va-ket-ban-E15-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-26T09:31:09Z
  output: |
    58 tệp giao diện ngoài bản đồ

    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-so-co-zalo-va-ket-ban-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-26T09:31:09Z

- cmd: npm run build
  run_id: minted-so-co-zalo-va-ket-ban-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-26T09:31:09Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-so-co-zalo-va-ket-ban-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-26T09:31:09Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên nhánh lẫn trên bản gốc), chúng chứng minh bộ đo chứ không chứng minh tính năng; cần viết lại để khẳng định hành vi mới, hoặc xác nhận là lưới hồi quy có chủ ý:

- E13
- E14
- E15

### Baseline khong do

- bash _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh E1: bo qua baseline: tep _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 121be6504b7b98510a8c1817019a16625fba00e3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh E2: bo qua baseline: tep _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 121be6504b7b98510a8c1817019a16625fba00e3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh E3: bo qua baseline: tep _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 121be6504b7b98510a8c1817019a16625fba00e3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh E4: bo qua baseline: tep _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 121be6504b7b98510a8c1817019a16625fba00e3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh E5: bo qua baseline: tep _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 121be6504b7b98510a8c1817019a16625fba00e3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh E6: bo qua baseline: tep _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 121be6504b7b98510a8c1817019a16625fba00e3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh E7: bo qua baseline: tep _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 121be6504b7b98510a8c1817019a16625fba00e3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh E8: bo qua baseline: tep _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 121be6504b7b98510a8c1817019a16625fba00e3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh E9: bo qua baseline: tep _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 121be6504b7b98510a8c1817019a16625fba00e3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh E10: bo qua baseline: tep _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 121be6504b7b98510a8c1817019a16625fba00e3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh E11: bo qua baseline: tep _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 121be6504b7b98510a8c1817019a16625fba00e3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh E12: bo qua baseline: tep _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 121be6504b7b98510a8c1817019a16625fba00e3 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E10U failed — hai cảnh chụp (lh-lai, bh-van-chua-ro-1, ở 360 và 1440) không dựng đúng trạng thái đã duyệt; theo người chấm là do cảnh đo rang/anh.pw.ts, chưa thấy lỗi sản phẩm. Returned to implementation.
