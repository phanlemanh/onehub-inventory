---
schema_version: 2
feature_slug: hop-thu-giao-va-quyen
verdict: REJECT
failed_evals: [E7, E11]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 82a9748956172dd678f269098e36a13ee33b7201
human_signoff:
---

# Evidence Report: hop-thu-giao-va-quyen

bộ test không chạy: eval đỏ E7, E11 (`make check`, `npm run build`, `DATABASE_URL= make e2e` không chạy ở round này)

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | FAIL |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-10 | script | PASS |
| E11 | AC-11 | script | FAIL |
| E11U | AC-11 | ui-check | PASS |
| E13 | AC-12 | script | PASS |
| E14 | AC-11 | script | PASS |
| E15 | AC-11 | script | PASS (mang từ vòng 1) |
| E16 | AC-11 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-hop-thu-giao-va-quyen-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hop-thu-giao-va-quyen/rang/chay.sh
  verified_at: 2026-12-27T04:02:56Z
  output: |
    1 passed (1.4m)
    __EXIT=0

- eval: E2
  run_id: minted-hop-thu-giao-va-quyen-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hop-thu-giao-va-quyen/rang/chay.sh
  verified_at: 2026-12-27T04:02:56Z
  output: |
    6 passed (4.8m)
    __EXIT=0

- eval: E3
  run_id: bm0cd1hob
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hop-thu-giao-va-quyen/rang/chay.sh
  verified_at: 2026-12-27T04:02:56Z
  output: |
    1 passed (44.1s)
    __EXIT=0
  note: nhật ký đầy đủ có các dòng «HỎNG» mang tiền tố [pha-thu ...], tức đầu ra của chiều đỏ cố ý phá; lệnh chạy xong và đạt

- eval: E4
  run_id: bmq7z89bk
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hop-thu-giao-va-quyen/rang/chay.sh
  verified_at: 2026-12-27T04:02:56Z
  output: |
    1 passed (1.2m)
    __EXIT=0

- eval: E5
  run_id: minted-hop-thu-giao-va-quyen-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hop-thu-giao-va-quyen/rang/chay.sh
  verified_at: 2026-12-27T04:02:56Z
  output: |
    1 passed (37.7s)
    __EXIT=0

- eval: E6
  run_id: minted-hop-thu-giao-va-quyen-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hop-thu-giao-va-quyen/rang/chay.sh
  verified_at: 2026-12-27T04:02:56Z
  output: |
    3 passed (2.5m)
    __EXIT=0

- eval: E7
  run_id: r3-l7-1-20261227040256
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/hop-thu-giao-va-quyen/rang/chay.sh
  verified_at: 2026-12-27T04:02:56Z
  output: |
    E7 the error of a closed dialog waits in the next one: red without «an old error over empty fields»
    56/57 breaks were seen
     Test Files  15 passed (15)
          Tests  565 passed (565)
       Duration  2626.01s (tests 100%)
    __EXIT=1
  note: các bài kiểm đạt; một trong 57 phép phá không đỏ đúng câu ghim (xem review-findings.md, mục Trong hợp đồng)

- eval: E8
  run_id: minted-hop-thu-giao-va-quyen-E8-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hop-thu-giao-va-quyen/rang/chay.sh
  verified_at: 2026-12-27T04:02:56Z
  output: |
    1 passed (2.0m)
    __EXIT=0

- eval: E9
  run_id: bvymgd3mv
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hop-thu-giao-va-quyen/rang/chay.sh
  verified_at: 2026-12-27T04:02:56Z
  output: |
    1 passed (59.0s)
    __EXIT=0

- eval: E10
  run_id: r3-l10-1-20261227040256
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hop-thu-giao-va-quyen/rang/chay.sh
  verified_at: 2026-12-27T04:02:56Z
  output: |
    2 passed (59.3s)
    __EXIT=0

- eval: E11
  run_id: minted-hop-thu-giao-va-quyen-E11-r3
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/hop-thu-giao-va-quyen/rang/chay.sh
  verified_at: 2026-12-27T04:02:56Z
  output: |
    [1440] › tests/e2e/hop-thu.spec.ts:260:3 › axe, light
    Error: page not hydrated (trang chua gan xong) after 20000ms: mark 0, pending 0, regions unmarked 0, element 1
        at pageReady (tests/e2e/sua-trang.ts:51:9)
    1 failed
    2 skipped
    33 passed (7.5m)
    gac-hydration: 0 canh bao
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai
    __EXIT=1
  note: một ca ở khổ 1440 sáng quá hạn chờ trang gắn xong; báo cáo này chưa chẩn đoán nguyên nhân

- eval: E11U
  run_id: minted-hop-thu-giao-va-quyen-E11U-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-27T04:02:56Z
  screenshot: evidence/E11U-step1.png
  observed: |
    Đã mở hai ảnh mẫu (chung-truong-nhom-1440-sang, chung-360-sang-toi) và cả 26 frame bằng Read.
    step1 unassigned-360 và step2 (tối): "Hộp thư > Chưa giao", ô tìm, hộp nhắc người chưa nhận ra, tab Đang mở/Chờ trả lời/Đã xong; hai dòng "Người chưa nhận ra" (ảnh đại diện hình người) và "[Tên] Vân" (chữ V, S3 05.05), cả hai ghi "Chưa giao".
    step3 unassigned-1440 và step4 (tối): cột thứ hai "Hộp thư" có Của tôi, Chưa giao (đang chọn), Tất cả, không số; danh sách hai dòng như trên, khung đọc trống "Chọn một cuộc trò chuyện để đọc."; có vạch kéo nhỏ ở mép cột danh sách, không che chữ.
    step5 places-360 và step6 (tối): ngăn ☰ mở với Của tôi, Chưa giao, Tất cả, không số; nền phía sau mờ.
    step7 unknown-sender-360 và step8 (tối): đầu cuộc "Người chưa nhận ra" (hình người), "Xong", ô "Chưa giao", nút "Lưu thành liên hệ", lời nhắc xoá sau 30 ngày, một tin, ô soạn với "Gửi" ở góc dưới phải; chữ xuống dòng đủ.
    step9 unknown-sender-1440 và step10 (tối): ba cột; bốn dòng (Người chưa nhận ra: Chưa giao; Vân: Chưa giao; Bình: [Tên] D; An: [Tên] D); đầu cuộc có ô "Chưa giao" và "Xong" viền mờ ở trên, "Gửi" nền màu ở dưới.
    step11/12 save-contact-360 (sáng, tối), step13/14 save-contact-1440 (sáng, tối): hộp "Lưu thành liên hệ" với ba ô Tên/Số/Loại liên hệ để trống, nút Lưu và Thôi, câu dẫn đọc đủ; không có số điện thoại.
    step15/16 assigned-to-me-360, step17/18 assigned-to-me-1440: người được giao (không có cột chỗ), một dòng "[Tên] Bình", S1 07.02, "[Tên] TeamLead giao cho bạn"; xem trước bị rút gọn bằng dấu "...".
    step19/20 all-360: "Hộp thư > Tất cả", bốn dòng: Người chưa nhận ra (Chưa giao), Vân (Chưa giao), Bình ([Tên] D, [Tên] F), An ([Tên] D).
    step21/22 all-1440: cột ba chỗ (Tất cả đang chọn, không số) và bốn dòng như trên.
    step23/24 both-open-360: cuộc [Tên] Bình, ô "[Tên] D, [Tên] F", "Xong", tin, dòng ghi việc giao; lời "[Tên] F cũng đang mở cuộc trò chuyện này." nằm thành dải riêng trên ô soạn, không che tin; "Gửi" ở dưới.
    step25/26 both-open-1440: thêm cột "Căn của chủ nhà này" (S1 07.02, 3,25 tỷ); lời người cùng mở nằm trên ô soạn, không che tin.
    TRẢ LỜI từng điểm:
    1. Một dòng biết ngay ai đang lo hay chưa có ai: CÓ (unassigned-360/1440 sáng tối, all-360/1440 sáng tối, assigned-to-me-360/1440 sáng tối).
    2. Ba chỗ ở cột thứ hai (điện thoại: ngăn ☰), không số: CÓ (unassigned-1440, unassigned-1440-dark, all-1440, all-1440-dark, places-360, places-360-dark).
    3. Người chưa nhận ra khác hẳn chủ nhà đã biết: CÓ (unassigned-*, all-*, unknown-sender-*: hình người và chữ "Người chưa nhận ra", không mã căn, so với chữ cái, tên, mã căn).
    4. Ô người phụ trách và "Xong" không tranh với "Gửi": CÓ (unknown-sender-360/1440 sáng tối, both-open-360/1440 sáng tối).
    5. Lời báo người cùng mở không che tin: CÓ (both-open-360, -360-dark, -1440, -1440-dark).
    6. Không số điện thoại đầy đủ nào hiện: CÓ (cả 26 frame, gồm save-contact-* ô số để trống).
    7. Chữ không bị cắt: CÓ (cả 26 frame; chỉ dòng xem trước tin trong danh sách rút gọn một dòng bằng "..." như ảnh mẫu, ví dụ all-1440, assigned-to-me-360).
  network_observed: n-a (driver)
  output: |
    A3 7 điểm của câu hỏi đều "có" kèm tên frame (xem observed): PASS (chấm bằng mắt trên ảnh)
    Ghi chú: lệnh eval tự dựng và tắt server của nó; không ghi gì dưới _acceptance/ ngoài frame. Network không đo (driver là spec Playwright).

- eval: E13
  run_id: bke9jcr75
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hop-thu-giao-va-quyen/rang/chay.sh
  verified_at: 2026-12-27T04:02:56Z
  output: |
    __EXIT=0

- eval: E14
  run_id: minted-hop-thu-giao-va-quyen-E14-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-27T04:02:56Z
  output: |
    99 tệp giao diện ngoài bản đồ
    __EXIT=0

- eval: E15
  run_id: minted-hop-thu-giao-va-quyen-E15-r1
  exit_code: 0
  verifier: config:executors.design.khuon
  verified_at: 2026-12-26T13:24:38Z
  carried_from_round: 1
  note: carry-forward từ round 1 — delta không chạm paths của eval

- eval: E16
  run_id: minted-hop-thu-giao-va-quyen-E16-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.floor
  verified_at: 2026-12-27T04:02:56Z
  output: |
    __EXIT=0

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 2 — baseline khong do lai round nay

Eval không phân biệt (đạt cả trên nhánh lẫn trên baseline):

- E14: bước chấm khuôn (config:executors.design.khuon).
- E16: bước chấm sàn thiết kế (config:executors.design.floor).

Hai eval này là phép giữ chống lùi của giao diện, không chứng minh riêng tính năng.

## Variance

none — mọi eval chạy một lần, không có eval nhiều lượt nào cho kết quả lẫn.

## Iterations

Round 1: mọi eval máy và ba lệnh suite đều đạt; vòng soát mã ghi một mục trong hợp đồng (AC-7). Trả lại cho phần làm mã.
Round 2: các eval máy chạy lại đều đạt, riêng E15 mang kết quả round 1 sang; ba lệnh suite đều đạt. Vòng soát mã còn hai mục trong hợp đồng (AC-3, AC-12).
Round 3: E7 và E11 đỏ. E7: một phép phá còn gọi tên hàm mà tệp nguồn không còn import, nên đỏ không đúng câu ghim (56/57). E11: một ca axe ở khổ 1440 sáng quá hạn chờ trang gắn xong, nguyên nhân chưa chẩn đoán. Ba lệnh suite không chạy. Đây là vòng thứ 3, hết trần vòng chấm: chuyển người quyết. Giờ verified_at của các eval chạy ở round này là giờ của vòng chấm, lấy theo mã run của vòng.
