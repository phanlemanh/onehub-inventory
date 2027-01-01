---
schema_version: 2
feature_slug: bam-quay-lai-giu-bo-loc
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: b029a38cf8f577924e0c3ae68438dedf599446c7
human_signoff: Manh Phan 2026-12-30
---

# Evidence Report: bam-quay-lai-giu-bo-loc

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS (mang từ vòng 4) |
| E2 | AC-3 | test | PASS (mang từ vòng 4) |
| E3 | AC-5 | test | PASS (mang từ vòng 4) |
| E4 | AC-6 | test | PASS (mang từ vòng 4) |
| E5 | AC-7 | test | PASS (mang từ vòng 4) |
| E6 | AC-8 | test | PASS |
| E7 | AC-9 | test | PASS (mang từ vòng 4) |
| E8 | AC-9 | script | PASS |
| E9 | AC-3 | ui-check | PASS (mang từ vòng 4) |
| E10 | AC-3 | script | PASS (mang từ vòng 4) |
| E11 | AC-3 | script | PASS (mang từ vòng 4) |
| E12 | AC-10 | test | PASS (mang từ vòng 4) |
| E13 | AC-10 | test | PASS (mang từ vòng 4) |

Mọi eval đều đạt và ba lệnh chung đều xanh, gồm cả `make check` (lượt 5 còn đỏ một bài). E6 và E8 chạy lại ở lượt này; phép tự kiểm độ nhạy (E8) làm đỏ đúng 124 trên 124 lỗi cài vào. 11 eval còn lại mang sang từ lượt 4.

Soát mã lượt này không có mục nào trong hợp đồng. Có một mục mới ngoài hợp đồng, mức vừa, về sức bắt của một bài tự kiểm; mục này và các mục mang sang nằm ở `review-findings.md`, để người quyết ở Cổng Bằng chứng.

## Evidence

- eval: E1
  run_id: r4-l1-1-20261229131117
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-29T13:11:17Z
  carried_from_round: 4
  output: |
    carry-forward tu round 4 — delta không chạm paths của eval

- eval: E2
  run_id: minted-bam-quay-lai-giu-bo-loc-E2-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-29T13:11:17Z
  carried_from_round: 4
  output: |
    carry-forward tu round 4 — delta không chạm paths của eval

- eval: E3
  run_id: minted-bam-quay-lai-giu-bo-loc-E3-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-29T13:11:17Z
  carried_from_round: 4
  output: |
    carry-forward tu round 4 — delta không chạm paths của eval

- eval: E4
  run_id: r4-l4-1-20261229131117
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-29T13:11:17Z
  carried_from_round: 4
  output: |
    carry-forward tu round 4 — delta không chạm paths của eval

- eval: E5
  run_id: r4-l5-1-20261229131117
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-29T13:11:17Z
  carried_from_round: 4
  output: |
    carry-forward tu round 4 — delta không chạm paths của eval

- eval: E6
  run_id: minted-bam-quay-lai-giu-bo-loc-E6-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-29T19:13:05Z
  output: |
    (lệnh chạy xong, đoạn cuối đầu ra không có dòng nào khác ngoài dòng kết thúc)

- eval: E7
  run_id: minted-bam-quay-lai-giu-bo-loc-E7-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-29T13:11:17Z
  carried_from_round: 4
  output: |
    carry-forward tu round 4 — delta không chạm paths của eval

- eval: E8
  run_id: minted-bam-quay-lai-giu-bo-loc-E8-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-29T19:13:05Z
  output: |
    124 of 124 faults turn their case red

- eval: E9
  run_id: 20261229131117
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-29T13:11:17Z
  carried_from_round: 4
  screenshot: evidence/E9-step1.png
  observed: |
    Đã mở cả 12 ảnh bằng Read.
    step1 (Căn chờ khớp, 1440 sáng, vừa lọc): nút lọc "Chờ khớp"; 3 dòng [Mã] A-1, A-2, A-3, đều "Chờ khớp"; cuối bảng "3 / 4 dòng".
    step2 (đã quay lại): cùng nút "Chờ khớp", cùng 3 căn, "3 / 4 dòng". Chỉ khác nền hover ở biểu tượng Hôm nay trên thanh trái.
    step3 (360 tối, vừa lọc): nút "Chờ khớp", A-1, A-2, A-3, "3 / 4 dòng"; cột Dự án bị mép cột ghim che, bảng cuộn ngang.
    step4 (quay lại): giống step3; chỉ mục Hôm nay ở thanh đáy sáng hơn (hover). Không chữ cắt mới.
    step5 (Bảng hàng, 1440 sáng, vừa lọc): nút "Chưa đủ để rao"; Tất cả 8, Căn hộ 8; 8 căn S1.01-1202, S1.01-1604, S1.02-0602, S1.05-0606, S1.05-1602, E1-0504, E1-1003, C1-0802, đều "Chưa đủ để rao"; "8 / 60 dòng".
    step6 (quay lại): cùng nút, cùng 8 căn, cùng giá, "8 / 60 dòng". Chữ bị cắt (tên dự án "...", chip "Chưa" ở cột Trạng thái, cột Đầu chủ ở mép) giống hệt step5.
    step7 (Bảng hàng, 360 tối, vừa lọc): "8 / 60 dòng", danh sách S1.01-1202 đến E1-1003 kèm nhãn "Chưa đủ để rao". Tooltip "Nhóm theo Toà" đang che một phần nút lọc nên chỉ đọc được "Chưa đủ..." trên nút.
    step8 (quay lại): nút đọc trọn "Chưa đủ để rao", "8 / 60 dòng", cùng danh sách; không còn tooltip.
    step9 (góc nhìn đã lưu, 1440, vừa lọc): như step5, "Chưa đủ để rao", 8 căn, "8 / 60 dòng".
    step10 (mở góc nhìn rồi quay lại): như step9, cùng 8 căn; chỉ khác sắc nền nút "Chọn" ở cột Trạng thái (hover).
    step11 (góc nhìn, 360, vừa lọc): như step7, tooltip "Nhóm theo Toà" che một phần nút lọc.
    step12 (quay lại): nút trọn chữ "Chưa đủ để rao", "8 / 60 dòng", cùng danh sách; dòng đầu có nền hover.
    dia-chi.txt: cả hai ảnh của mỗi cặp cùng địa chỉ. Căn chờ khớp: /settings/pending-units?match=waiting. Bảng hàng và góc nhìn: /inventory?status=Incomplete (không kèm view= hay tham số khác).
    Không ảnh nào có khung trống, không có chữ bị cắt mới ở ảnh quay lại.
  network_observed: n-a (driver)
  output: |
    carry-forward tu round 4 — delta không chạm paths của eval

- eval: E10
  run_id: minted-bam-quay-lai-giu-bo-loc-E10-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.floor
  verified_at: 2026-12-29T13:11:17Z
  carried_from_round: 4
  output: |
    carry-forward tu round 4 — delta không chạm paths của eval

- eval: E11
  run_id: minted-bam-quay-lai-giu-bo-loc-E11-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-29T13:11:17Z
  carried_from_round: 4
  output: |
    carry-forward tu round 4 — delta không chạm paths của eval

- eval: E12
  run_id: minted-bam-quay-lai-giu-bo-loc-E12-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-29T13:11:17Z
  carried_from_round: 4
  output: |
    carry-forward tu round 4 — delta không chạm paths của eval

- eval: E13
  run_id: minted-bam-quay-lai-giu-bo-loc-E13-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-29T13:11:17Z
  carried_from_round: 4
  output: |
    carry-forward tu round 4 — delta không chạm paths của eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-bam-quay-lai-giu-bo-loc-SUITE-make_check-r6
  exit_code: 0
  verified_at: 2026-12-29T19:13:05Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- cmd: npm run build
  run_id: minted-bam-quay-lai-giu-bo-loc-SUITE-build-r6
  exit_code: 0
  verified_at: 2026-12-29T19:13:05Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-bam-quay-lai-giu-bo-loc-SUITE-DATABASE_URL_make_e2e-r6
  exit_code: 0
  verified_at: 2026-12-29T19:13:05Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 4 — baseline không đo lại round này

Eval không phân biệt (xanh trên cả nhánh lẫn mã nền, chứng minh lưới chung chứ không chứng minh tính năng): E10, E11. Cả hai là lưới giữ hồi quy về thiết kế, không phải bằng chứng riêng cho AC-3.

## Variance

none — không eval nào chạy nhiều lần.

## Iterations

Round 1: E3 failed — 12 ca đều qua nhưng phép canh hydration ghi 1 cảnh báo ở ca «three kinds» khổ 1440; địa chỉ của nút «Thêm căn» khác thứ tự bộ lọc giữa bản vẽ máy chủ và trình duyệt. Returned to implementation.

Round 2: mọi eval đạt (E11 mang sang từ lượt 1), ba lệnh chung xanh. Soát mã còn hai mục mức vừa trong hợp đồng ở AC-10; chờ người quyết.

Round 3: chấm lại trên mã đã đổi, mọi eval đạt (có thêm E13; E11 chạy lại), ba lệnh chung xanh. Soát mã còn một mục mức vừa trong hợp đồng ở AC-9; chờ người quyết.

Round 4: E8 failed — 3 trong 124 lỗi cài vào không làm bài đỏ đúng lý do; một trong số đó đã xác định là dòng «Ngoài-4» còn ghim số ô cũ (16 thay vì 22) sau khi ghép khung hồ sơ mới.

Round 5: mọi eval đạt (E8 làm đỏ đúng 124 trên 124), nhưng `make check` đỏ 1 bài. Đã quá mức 3 lượt của khuôn hồ sơ, nên việc đi tiếp cần đưa lên người quyết.

Round 6: E6 và E8 chạy lại và đạt, 11 eval mang sang từ lượt 4, ba lệnh chung xanh. Soát mã không còn mục trong hợp đồng; một mục mới ngoài hợp đồng mức vừa để người quyết.

### Re-pin lần 1 — 2026-12-30, do ghép #468, hàng ZL-8a và main mới; chủ kho cho một lượt đo lại tới 180 phút (30/12)
run_id: repin-20261230T191100Z-99002
sha: e940b08692f0ebb4b1a20855d5f76956c2be43b6 · suites: 3 lệnh exit 0 · evals: 12/12 eval máy đạt kỳ vọng · ngoài làn máy: E9 · diff chạm vật đo ngoài làn máy: E9 — chưa chứng lại, đi vòng S4 delta · chập chờn (đỏ lần đầu, đạt khi chạy lại): bam-quay-lai-giu-bo-loc E8 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · chạy lại theo phần đổi: E1 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/bam-quay-lai-giu-bo-loc/rang/faults.py), E2 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/bam-quay-lai-giu-bo-loc/rang/faults.py), E3 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/bam-quay-lai-giu-bo-loc/rang/faults.py), E4 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/bam-quay-lai-giu-bo-loc/rang/faults.py), E5 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/bam-quay-lai-giu-bo-loc/rang/faults.py), E6 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/bam-quay-lai-giu-bo-loc/rang/faults.py), E7 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/bam-quay-lai-giu-bo-loc/rang/faults.py), E8 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/bam-quay-lai-giu-bo-loc/rang/faults.py), E10 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/bam-quay-lai-giu-bo-loc/rang/faults.py), E11 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/bam-quay-lai-giu-bo-loc/rang/faults.py), E12 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/bam-quay-lai-giu-bo-loc/rang/faults.py), E13 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/bam-quay-lai-giu-bo-loc/rang/faults.py)

### Ảnh E9 sau lượt ghim — 2026-12-31 (máy ghi, sau chữ ký; không phải lời chủ kho)
E9 do người chấm xem ảnh, không phải lượt ghim máy chứng.

- **Kết quả:** PASS, trên commit `e940b08692f0ebb4b1a20855d5f76956c2be43b6`, ngay sau lượt `repin-20261230T191100Z-99002`. Người chấm là một tác tử `feature-loop:cham-ui` riêng, không được cho biết kết quả các vòng trước.
- **Lệnh chụp:** `chay.sh shots`, chạy một lần, mã thoát 0; 12 ảnh chụp từ 04:18:32 tới 04:18:51. Ảnh và địa chỉ: `evidence/E9-ghim-*`. Bộ `evidence/E9-step*.png` là bộ ảnh lúc ký, giữ nguyên.
- **Lời người chấm về sáu cặp:** cả sáu cặp khớp: cùng địa chỉ, cùng số dòng, cùng các căn, cùng thứ tự; «Không cặp nào có khung trống hay chữ bị cắt mới ở ảnh quay lại.»
- **Chỗ không đọc trọn:** ở hai ảnh lúc rời khổ 360 của Bảng hàng (`bang-hang-360`, `bang-hang-goc-nhin-360`), bong bóng «Nhóm theo Toà» che một phần chữ trên nút lọc, chỉ đọc được «Chưa đủ». Người chấm dựa vào địa chỉ, phần chữ đọc được, bề rộng nút, nhãn trên các căn, số «8 / 60 dòng» và bảy căn thấy được. Căn thứ tám nằm dưới mép màn ở cả bốn ảnh khổ này.
- **Khác nhỏ, không ảnh hưởng:** nền của mục «Hôm nay», của ô «Chọn» và của dòng đầu đổi nhẹ, nhiều khả năng vì con trỏ nằm ở đó.
- **E8 đỏ lần đầu trong lượt ghim:** 03:35 macOS dọn thư mục tạm của người dùng và xoá thư viện trình duyệt trong bản chép của phép phá; 110 ca đầu đỏ đúng lời, 14 ca sau không chạy được. Lần chạy lại có sẵn của làn ghim đạt đủ 124 ca. Trong lần ấy, phiên BL-1 làm mới giờ truy cập của tệp trong bản chép tạm để macOS bỏ qua, không đổi nội dung tệp nào.

### Re-pin lần 2 — 2026-12-31, do ghép main sau phát hành, có #480, #482, #483 và #484; chủ kho cho đo lại sau phát hành, tới 180 phút (31/12)
run_id: repin-20261231T101647Z-70350
sha: b029a38cf8f577924e0c3ae68438dedf599446c7 · suites: 3 lệnh exit 0 · evals: 12/12 eval máy đạt kỳ vọng · ngoài làn máy: E9 · diff chạm vật đo ngoài làn máy: E9 — chưa chứng lại, đi vòng S4 delta · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)

### Ảnh E9 sau lượt ghim lần 2 — 2026-12-31 (máy ghi, sau chữ ký; không phải lời chủ kho)
E9 do người chấm xem ảnh, không phải lượt ghim máy chứng.

- **Kết quả:** PASS, trên commit `b029a38cf8f577924e0c3ae68438dedf599446c7`, ngay sau lượt `repin-20261231T101647Z-70350`. Người chấm là một tác tử `feature-loop:cham-ui` riêng, không được cho biết kết quả các vòng trước.
- **Lệnh chụp:** `chay.sh shots`, chạy một lần, mã thoát 0; 12 ảnh chụp từ 19:20:41 tới 19:21:00. Ảnh và địa chỉ: `evidence/E9-ghim2-*`. Các bộ ảnh trước giữ nguyên.
- **Lời người chấm về sáu cặp:** cả sáu cặp cùng địa chỉ, cùng số dòng, cùng các căn thấy được; «Không ảnh nào có khung trống bất thường».
- **Chỗ không đọc trọn:** như lần trước, ở hai ảnh lúc rời khổ 360 của Bảng hàng, chú thích «Nhóm theo Toà» che nửa sau chữ trên nút lọc, chỉ đọc được «Chưa đủ». Lời người chấm: «Nếu luật chấm đòi đọc trọn chữ nút trên cả hai ảnh thì hai cặp ấy là UNCERTAIN.» Người chấm kết luận cùng bộ lọc nhờ địa chỉ, số «8 / 60 dòng», bảy căn và nhãn của chúng, phần nút không bị che trùng từng điểm ảnh, và chỉ một nhãn trạng thái mở đầu bằng «Chưa đủ». Căn thứ tám nằm dưới mép màn ở cả bốn ảnh khổ này.
- **Khác nhỏ, không ảnh hưởng:** nền của mục «Hôm nay», của ô lọc cột Trạng thái và của dòng đầu đổi nhẹ. Người chấm đoán là vì con trỏ còn ở đó, chưa thử lại để xác nhận.
- **Ảnh không cho thấy** bước mở góc nhìn đã lưu ở hai cặp `bang-hang-goc-nhin`; bước ấy do mã bài thử chờ địa chỉ có `view=`.
- **Máy không yên trọn lượt:** trong khoảng 17:20 tới 17:24, một phiên của kho khác chạy bài trình duyệt bốn tiến trình, chừng 1,7 phút, cạnh lượt đo, lúc bước `make check` đang chạy. Không bài nào đỏ trong cả lượt.
