---
type: entity
title: OwnerReplySuggestion (Gợi ý từ tin nhắn)
links:
  [
    ontology/entities/OwnerReplySuggestion.yaml,
    ontology/entities/OwnerReplyRecord.yaml,
    ontology/entities/OwnerReplyDismissal.yaml,
    ontology/entities/OwnerReplyReading.yaml,
    wiki/decisions/0107-tra-loi-thanh-ket-qua-goi.md,
    wiki/entities/owner-call.md,
    wiki/entities/conversation.md,
  ]
sources:
  [
    "_acceptance/tra-loi-thanh-ket-qua-goi/contract.md",
    "_acceptance/tra-loi-thanh-ket-qua-goi/design.md",
    "docs/superpowers/plans/2026-12-25-tra-loi-thanh-ket-qua-goi.md",
  ]
summary: điều máy hiểu từ một câu trả lời của chủ nhà trên Zalo, đưa ra làm kết quả cuộc gọi; người giữ căn bấm mới ghi
---

# OwnerReplySuggestion (Gợi ý từ tin nhắn)

## Definition

Điều máy hiểu từ một câu trả lời của chủ nhà trên Zalo: một kết quả cuộc gọi, và một giá khi chủ nhà nói giá. Nó hiện ngay dưới
câu trả lời ấy và không tự ghi gì. Không giữ chữ nào của tin. Riêng của ta; RESO không có khái niệm này. Không phải cuộc gọi đã
ghi ([OwnerCall](owner-call.md)), và không phải tin của cuộc trò chuyện ([Conversation](conversation.md)).

Ba khái niệm đi cùng:

- `OwnerReplyRecord` (Kết quả từ tin): một căn đã được ghi từ một gợi ý, ai bấm và lúc nào.
- `OwnerReplyDismissal` (Gợi ý đã bỏ qua): một người đã bỏ qua một gợi ý, chỉ ẩn với riêng người ấy.
- `OwnerReplyReading` (Đọc tin chủ nhà; trên màn công tắc tên là «Gợi ý kết quả từ tin của chủ nhà»): công tắc của sàn, mặc định tắt.

## Rules

- Người giữ căn bấm thì mới ghi, mỗi lần một căn. Ghi xong là một cuộc gọi như ghi tay, có nguồn «Zalo».
- Giá phải đọc trọn từ lời chủ nhà, kết quả phải hợp trạng thái căn. Không chắc thì không gợi ý và không báo gì.
- Gợi ý dành cho căn nào thì tính lại mỗi lần có người mở, không lưu: căn, giá và người giữ có thể đã đổi.
- Một câu trả lời đọc một lần, dù nhiều người hay nhiều màn cùng mở; đọc hỏng thì lần mở sau thử lại đúng một lần.
- Chỉ Đầu chủ đang giữ căn thấy gợi ý của căn ấy. Căn người khác giữ thì không nêu, cả mã căn.
- Mỗi căn trong một gợi ý được ghi nhiều nhất một lần, giữ ở cơ sở dữ liệu.
- Dòng «Đã ghi» chỉ có mã căn, kết quả, giá chào, người ghi và giờ; không có ghi chú cuộc gọi hay giá đáy. Đọc được là Đầu chủ đang
  giữ căn, chính người đã ghi, Đầu chủ được giao cuộc, và người đọc được mọi cuộc của sàn. Thôi vai Đầu chủ hay thôi được giao thì
  thôi đọc. Được giao cuộc chỉ là được đọc: ghi vẫn phải là người giữ đúng căn ấy.
- Cuộc đang khoá gửi, vì bất kỳ lý do nào của [Conversation](conversation.md), thì không gợi ý và không ghi.
- Căn chưa ai giữ thì báo cho ai thấy căn ấy cạnh cuộc: người được giao cuộc, Trưởng nhóm, Quản trị sàn.
- Chỉ Quản trị sàn bật, tắt được. Bật được khi bộ đọc đã đo đạt và phần hồ sơ gửi dữ liệu ra nước ngoài đã xem xong; thiếu một
  trong hai thì sàn đang bật cũng ngừng đọc, và vẫn tắt được.
- Mất cùng cuộc trò chuyện khi xoá dữ liệu cá nhân. Cuộc gọi đã ghi ở lại căn và không dẫn về ai.

## Where in the code

- Đọc, che chữ và kiểm lại: `src/modules/messaging/reply/`; lời hỏi Claude: `src/ai/owner-reply.ts`.
- Năm bảng, luật theo dòng và câu hỏi hẹp: `db/migrations/085_tra_loi_thanh_ket_qua_goi.sql`. Bảng thứ năm đếm số lần hỏi máy
  trong ngày của mỗi sàn; nó không phải một khái niệm.
- Ghi: `src/modules/messaging/reply/record.ts`, qua `saveChange` của `src/modules/listings/listings-http.ts`.

## History

- 2026-12-25: khai ở hàng ZL-6 (`tra-loi-thanh-ket-qua-goi`), quyết định
  [0107](../decisions/0107-tra-loi-thanh-ket-qua-goi.md).
