---
type: decision
title: Máy đọc câu trả lời của chủ nhà để gợi ý kết quả cuộc gọi, người bấm mới ghi
links:
  [
    wiki/decisions/0093-zalo-cua-san.md,
    src/ai/owner-reply.ts,
    src/modules/messaging/reply/reading.ts,
    src/modules/messaging/reply/judge.ts,
    src/modules/messaging/reply/outgoing.ts,
    src/modules/messaging/reply/release.ts,
    src/modules/listings/price-in-text.ts,
    architecture/modules.yaml,
  ]
sources:
  [
    "_acceptance/tra-loi-thanh-ket-qua-goi/contract.md",
    "docs/superpowers/plans/2026-12-25-tra-loi-thanh-ket-qua-goi.md",
  ]
---

# 0107 Máy đọc câu trả lời của chủ nhà để gợi ý kết quả cuộc gọi, người bấm mới ghi

## Status

Proposed, 2026-12-25, trong hàng ZL-6 (`tra-loi-thanh-ket-qua-goi`). Có hiệu lực khi hàng ấy vào nhánh chính. Trang này mới
ghi phần bộ đọc; phần lưu gợi ý và phần màn được ghi thêm khi dựng tới.

## Context

Chủ nhà trả lời Đầu chủ trên Zalo, rồi Đầu chủ mở căn và ghi lại đúng điều ấy thành kết quả cuộc gọi. Câu trả lời viết tắt,
không dấu, nhiều cách nói giá, nên luật chữ thuần không đọc nổi nghĩa; để máy đọc nghĩa rồi tin ngay thì một con số trích cụt
đổi sai giá của căn.

## Decision

- Máy chỉ gợi ý. Không có gì được ghi khi chưa có người bấm.
- Claude được hỏi đúng một lần cho mỗi câu trả lời, chỉ để nói nghĩa. Mã quyết phần còn lại: giá phải đọc trọn từ chính lời chủ
  nhà, kết quả phải hợp trạng thái căn, căn phải là căn người ấy giữ. Còn con số nào mã không giải thích được thì im.
- Chữ rời khỏi sàn được che trước: số điện thoại, tài khoản, email, đường dẫn, tên. Luật che vẫn ở một chỗ, trong mô-đun
  `imports`; mô-đun `messaging` gọi qua cửa công khai của nó. Vì thế `messaging` phụ thuộc `imports`, và phụ thuộc `listings` để
  đọc giá và biết căn. Hai mô-đun kia không biết `messaging`, nên không có vòng.
- Bộ đọc khoá cho tới khi có đủ hai dấu: đã đo đạt trên đúng bản mã và câu lệnh đang chạy, và hồ sơ gửi dữ liệu ra nước ngoài
  đã được xem kèm lời của chủ kho. Đổi một tệp trong danh sách băm là khoá lại.

## Consequences

- Vài câu rõ nghĩa với người vẫn không có gợi ý, như giá viết bằng chữ «4 tỉ mốt»; Đầu chủ ghi tay như trước.
- Sửa câu lệnh hay bộ đọc thì phải đo lại, và lần đo tốn tiền thật trong trần chủ kho cho.
- Giới hạn đã khai: tên viết thường không dấu đứng một mình trong tin không dấu, và số viết bằng chữ, có thể không được che.
