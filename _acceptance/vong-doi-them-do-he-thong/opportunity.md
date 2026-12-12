---
schema_version: 1
slug: vong-doi-them-do-he-thong
feature: Bài kiểm vòng đời nhận ô «thêm do hệ thống trong lần lưu của thực thể khác», để một thực thể chỉ sinh ra khi người lưu thực thể khác vẫn khai được vòng đời thay vì phải bỏ khối
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build        # build | iterate | park | kill — theo lời chủ kho, mục «Lời chủ kho ở Cổng Đáng»
decided_by: Manh Phan
decided_at: 2026-12-12T09:04:41Z     # ISO UTC — lúc chủ kho gõ «Mở 1x» tại phiên giám sát
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: 1x
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng 1x của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/mvp-dot-1.md#adb1cba497edd0ad0fd877ee7bf608aeabd4d83e`
Mốc: Bỏ Sheet: Đầu chủ làm trọn việc hằng ngày trên Bảng hàng — 14/12/2026.

Bài kiểm vòng đời nhận ô «thêm do hệ thống trong lần lưu của thực thể khác», để một thực thể chỉ sinh ra khi người lưu thực thể khác vẫn khai được vòng đời thay vì phải bỏ khối

Vì sao: Hàng 19b «Lịch sử mức thuế phí» phải bỏ khối vòng đời của `FeeScheduleVersion`, vì `tests/vong-doi-thao-tac.test.ts` và công cụ vòng đời không có dạng ô ấy: một mức mới chỉ sinh ra khi người Lưu thuế phí, và mức đã áp không bao giờ sửa hay xoá (`_acceptance/lich-su-muc-thue-phi/decisions.jsonl` d-20261129T121623Z-48, Manh Phan, trên nhánh `claude/lich-su-muc-thue-phi-873584`; sổ đợt G-2911-112)

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Khối vòng đời của một thực thể khai được ô thêm là «thêm do hệ thống trong lần lưu của» một thực thể khác, trỏ tới thực thể ấy; công cụ vòng đời đọc dạng này, và đỏ khi thực thể được trỏ tới không có cửa lưu trên màn nào; một ca phá ghim dòng công cụ in ra; `FeeScheduleVersion` khai lại khối vòng đời bằng dạng mới và bài xanh; các khối vòng đời đang có không đổi» chưa?
- Kết quả nào là SỐNG: [đề xuất] Khối vòng đời của một thực thể khai được ô thêm là «thêm do hệ thống trong lần lưu của» một thực thể khác, trỏ tới thực thể ấy; công cụ vòng đời đọc dạng này, và đỏ khi thực thể được trỏ tới không có cửa lưu trên màn nào; một ca phá ghim dòng công cụ in ra; `FeeScheduleVersion` khai lại khối vòng đời bằng dạng mới và bài xanh; các khối vòng đời đang có không đổi
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Khối vòng đời của một thực thể khai được ô thêm là «thêm do hệ thống trong lần lưu của» một thực thể khác, trỏ tới thực thể ấy; công cụ vòng đời đọc dạng này, và đỏ khi thực thể được trỏ tới không có cửa lưu trên màn nào; một ca phá ghim dòng công cụ in ra; `FeeScheduleVersion` khai lại khối vòng đời bằng dạng mới và bài xanh; các khối vòng đời đang có không đổi» khi hết timebox
- Timebox: [đề xuất] 2026-12-14 (mốc Bỏ Sheet: Đầu chủ làm trọn việc hằng ngày trên Bảng hàng)

## Lời chủ kho ở Cổng Đáng

Máy không viết phán «đáng» của riêng mình; ô này qua bằng các lời chủ kho đã gõ, chép từ sổ đợt macbook (trả lời I-10 của
giám sát, G-1212-26):

- Hàng 1x nằm trong lộ trình đã gộp (đợt mvp-dot-1, mốc Bỏ Sheet 14/12).
- 12/12/2026 ~07:28 giờ VN, tại phiên giám sát: «Mở 1x sau 16a» (sổ đợt, dòng 00:28Z).
- 12/12/2026 16:06 giờ VN, tại phiên giám sát, trả câu «Mở phiên mới cho hàng 1x ở dãy I bây giờ?»
  (h-20261212T090441Z-31): «Mở 1x».

Các dòng [đề xuất] về ngưỡng và timebox ở trên vẫn là đề xuất; chúng lên thẻ Cổng Phạm vi cho chủ kho phê.
