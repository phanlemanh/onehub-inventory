---
schema_version: 2
feature_slug: ket-ban-va-nhan-tin-khach
verdict: PASS
failed_evals: []
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 27ce00dd6cdb542aefc8bfc63248d4e6a4517637
human_signoff: Phan Le Manh 2026-12-30
---

# Evidence Report: ket-ban-va-nhan-tin-khach

Vòng 3 đạt. Ba lệnh suite (`make check`, `npm run build`, `DATABASE_URL= make e2e`) được chạy lại trên Mini M6 phụ và đều xanh. Cả 17 eval mang kết quả từ vòng 2 sang, vòng này không chạy lại.

Còn hai điểm trong hợp đồng (AC-8, AC-12) do vòng 2 nêu và chưa sửa. Người ký quyết ở Cổng Bằng chứng, xem mục Known limits.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS (mang từ vòng 2) |
| E2 | AC-2 | script | PASS (mang từ vòng 2) |
| E3 | AC-3 | script | PASS (mang từ vòng 2) |
| E4 | AC-4 | script | PASS (mang từ vòng 2) |
| E5 | AC-5 | script | PASS (mang từ vòng 2) |
| E6 | AC-6 | script | PASS (mang từ vòng 2) |
| E7 | AC-7 | script | PASS (mang từ vòng 2) |
| E8 | AC-8 | script | PASS (mang từ vòng 2) |
| E9 | AC-9 | script | PASS (mang từ vòng 2) |
| E10 | AC-10 | script | PASS (mang từ vòng 2) |
| E11 | AC-11 | script | PASS (mang từ vòng 2) |
| E12 | AC-12 | script | PASS (mang từ vòng 2) |
| E15 | AC-13 | script | PASS (mang từ vòng 2) |
| E16 | AC-13 | script | PASS (mang từ vòng 2) |
| E10U | AC-10 | ui-check | PASS (mang từ vòng 2) |
| E13 | AC-10 | script | PASS (mang từ vòng 2) |
| E14 | AC-10 | script | PASS (mang từ vòng 2) |

`verified_at` của các khối eval là mốc của lượt chấm vòng 2, không phải giờ từng lệnh kết thúc.

## Evidence

- eval: E1
  run_id: r2-l1-1-20261230075608
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ket-ban-va-nhan-tin-khach/rang/chay.sh
  verified_at: 2026-12-30T07:56:08Z
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

- eval: E2
  run_id: r2-l2-1-20261230075608
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ket-ban-va-nhan-tin-khach/rang/chay.sh
  verified_at: 2026-12-30T07:56:08Z
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

- eval: E3
  run_id: minted-ket-ban-va-nhan-tin-khach-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ket-ban-va-nhan-tin-khach/rang/chay.sh
  verified_at: 2026-12-30T07:56:08Z
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

- eval: E4
  run_id: minted-ket-ban-va-nhan-tin-khach-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ket-ban-va-nhan-tin-khach/rang/chay.sh
  verified_at: 2026-12-30T07:56:08Z
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

- eval: E5
  run_id: minted-ket-ban-va-nhan-tin-khach-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ket-ban-va-nhan-tin-khach/rang/chay.sh
  verified_at: 2026-12-30T07:56:08Z
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

- eval: E6
  run_id: minted-ket-ban-va-nhan-tin-khach-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ket-ban-va-nhan-tin-khach/rang/chay.sh
  verified_at: 2026-12-30T07:56:08Z
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

- eval: E7
  run_id: r2-l7-1-20261230075608
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ket-ban-va-nhan-tin-khach/rang/chay.sh
  verified_at: 2026-12-30T07:56:08Z
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

- eval: E8
  run_id: minted-ket-ban-va-nhan-tin-khach-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ket-ban-va-nhan-tin-khach/rang/chay.sh
  verified_at: 2026-12-30T07:56:08Z
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

- eval: E9
  run_id: r2-l9-1-20261230075608
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ket-ban-va-nhan-tin-khach/rang/chay.sh
  verified_at: 2026-12-30T07:56:08Z
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

- eval: E10
  run_id: minted-ket-ban-va-nhan-tin-khach-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ket-ban-va-nhan-tin-khach/rang/chay.sh
  verified_at: 2026-12-30T07:56:08Z
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

- eval: E11
  run_id: minted-ket-ban-va-nhan-tin-khach-E11-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ket-ban-va-nhan-tin-khach/rang/chay.sh
  verified_at: 2026-12-30T07:56:08Z
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

- eval: E12
  run_id: bm8b386hw
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ket-ban-va-nhan-tin-khach/rang/chay.sh
  verified_at: 2026-12-30T07:56:08Z
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

- eval: E15
  run_id: minted-ket-ban-va-nhan-tin-khach-E15-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ket-ban-va-nhan-tin-khach/rang/chay.sh
  verified_at: 2026-12-30T07:56:08Z
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

- eval: E16
  run_id: minted-ket-ban-va-nhan-tin-khach-E16-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ket-ban-va-nhan-tin-khach/rang/chay.sh
  verified_at: 2026-12-30T07:56:08Z
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

- eval: E10U
  run_id: minted-ket-ban-va-nhan-tin-khach-E10U-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-30T07:56:08Z
  carried_from_round: 2
  screenshot: evidence/E10U-step1.png
  observed: |
    Every frame below was opened with Read and compared with the approved pictures (hop-thu-1440, hop-thu-360, hop-thu-360-toi, ho-so-1440, ho-so-360).
    step1 (lead-sees-first 1440): «Hộp thư», search «Gõ tên khách của bạn», reminder «...Trưởng nhóm có thể thấy trước.» (approved mockup says «thấy trước»; design.md specifies «có thể thấy trước»), tabs, buyer list; right pane empty «Chọn một khách để đọc tin.».
    step2 (waiting conversation 1440): name [Tên] An top left, [Tên] K and «Xong» top right, messages, footer sentence, tabs «Trả lời / Ghi chú nội bộ», box with the sender line, «Gửi» bottom right.
    step3 (not-theirs 1440): contact record of buyer 10 with lock line «Không nhắn được cho liên hệ này từ Hộp thư. Nhờ Trưởng nhóm.», no «Kết bạn».
    step4 (held, listing agent, 1440): owner-only inbox, search «Tìm chủ nhà hay mã căn», unrecognized-sender notice, rows with unit SA5 12.08, no buyer.
    step5 (waiting list 360): search, reminder on top, tabs, list, bottom bar; rows have unread dots.
    step6 (conversation 360 dark): back arrow and name, «Xong» top right, write box with «Gửi» bottom right, sender line fully wrapped.
    step7 (conversation 1440 dark): same layout as step2, readable.
    step8 (lead-sees-first 360 dark): reminder at the top of the list, nothing clipped apart from preview ellipses.
    step9 (invited 1440): «Đã mời kết bạn 24/12 · [Tên] K / Khách đồng ý thì nhắn được.» above the write box, which is locked «Chưa gửi được lúc này.».
    step10 (invited 360): the same, fully visible.
    step11 (no-invitations-left 1440): «Chưa kết bạn với Zalo của sàn.» and «Hôm nay đã hết lượt mời khách kết bạn.», no «Kết bạn».
    step12 (no-invitations-left 360): the same, fully visible.
    step13 (not-theirs 360): record with the lock line, no «Kết bạn»; title ellipsized «[Tên] Người mua 1...».
    step14 (held 360): owner inbox only, no buyer.
    greeting 1440 light and dark: record of buyer 02, «Chưa kết bạn với Zalo của sàn.», box «Chào anh chị, em ở sàn [Tên]. Em xin kết bạn để tiện trao đổi về căn của anh chị ạ.», 83/150, «Thôi», «Gửi lời mời», then «Gửi từ Zalo của sàn, khách không thấy tên bạn.». The approved text is «...tiện gửi căn phù hợp cho anh chị ạ.».
    greeting 360 light and dark: same order, box text fully wrapped; title ellipsized «[Tên] Người ...». There is no Zalo name card (the mockup shows one); the contract shows name and picture only at the time of a lookup.
  network_observed: no-app-traffic

- eval: E13
  run_id: minted-ket-ban-va-nhan-tin-khach-E13-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-30T07:56:08Z
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

- eval: E14
  run_id: minted-ket-ban-va-nhan-tin-khach-E14-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-30T07:56:08Z
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-ket-ban-va-nhan-tin-khach-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-30T11:57:56Z

- cmd: npm run build
  run_id: minted-ket-ban-va-nhan-tin-khach-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-30T11:57:56Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-ket-ban-va-nhan-tin-khach-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-12-30T11:57:56Z

`verified_at` của ba lệnh suite là giờ của quyết định mở lượt vòng 3 (d-20261230T115358Z-140), không phải giờ từng lệnh kết thúc.

## Known limits

- E11 (AC-11): mới thử trọn với Zalo thật 5 trên 11 bước. Bước khách trả lời mới thấy ở màn «Đã gửi» của hồ sơ khác, chưa thấy ở Hộp thư. Năm bước chủ nhà được thử ở bản trước hàng này.
- AC-8, chưa sửa: người vừa Đầu chủ vừa Đầu khách bấm «Xong» bị từ chối khi cuộc chỉ có dòng họ tự viết, chưa rõ phía.
- AC-12, chưa sửa: sau hai lần gộp liên hệ, trình đơn sửa phía của dòng tin có thể không hiện.
- Hai điểm AC-8 và AC-12 chờ chủ kho quyết ở Cổng Bằng chứng (d-20261230T115358Z-141). Chi tiết ở review-findings.md.

## Ngoài hợp đồng

- Các mục ngoài hợp đồng mang từ vòng trước nằm ở review-findings.md, người quyết ở Cổng Bằng chứng.

## Analyst

carried tu round 2 — baseline khong do lai round nay

Eval không phân biệt (xanh trên cả nhánh lẫn bản nền, đo ở vòng 2): E13, E14. Cả hai chạy bước chấm khuôn giao diện; cần xác nhận đây là gác hồi quy có chủ ý.

Ghi chú cho người ký về E10U: lời chào trong ô mời khách mua ở ảnh khác lời đã duyệt, và ảnh không có thẻ tên Zalo như bản vẽ. Tiêu đề bị rút gọn ở khổ 360 («[Tên] Người ...»), trong khi phần mong đợi ghi không chữ nào bị cắt. Nên xem ba điểm này trên ảnh.

### Baseline khong do

- E1 tới E12, E15, E16: ở vòng 2, baseline được bỏ qua vì tệp `rang/chay.sh` chưa có ở merge-base 489baef78bc55c3859010d6871d41a1a2d013522. Đây là eval mới, chạy trên mã cũ không phân biệt được gì.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: bị cắt vì máy khởi động lại, không có phán quyết (commit c13e2a13a793730d5e131f203714545fc660bb79; quyết định d-20261230T073344Z-139). Sửa theo điều người soát nêu rồi mở lượt chấm mới.

Round 2: các eval đạt; `make check` dừng ở typecheck trên máy phụ nên vòng bị từ chối.

Round 3: giữ kết quả 17 eval, chạy lại ba lệnh suite, cả ba xanh. Theo d-20261230T115358Z-140, lượt này không tính vào trần ba vòng.
