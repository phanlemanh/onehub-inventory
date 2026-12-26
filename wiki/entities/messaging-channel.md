---
type: entity
title: MessagingChannel (Zalo của sàn)
links:
  [
    ontology/entities/MessagingChannel.yaml,
    wiki/decisions/0093-zalo-cua-san.md,
    wiki/decisions/0103-giao-va-quyen-hop-thu.md,
    db/migrations/064_zalo_cua_san.sql,
    db/migrations/074_giao_va_quyen_hop_thu.sql,
  ]
sources: ["_acceptance/noi-zalo-cua-san/contract.md", "_acceptance/noi-zalo-cua-san/design.md"]
summary: số Zalo chung của sàn nối vào sản phẩm bằng quét mã; thấy còn sống, mất hay hết phiên, và ngắt được
---

# MessagingChannel (Zalo của sàn)

## Definition

Số Zalo của chính sàn, nối vào sản phẩm khi Quản trị sàn quét một mã. Mỗi sàn một kênh; nối số khác là đổi chính kênh ấy.
Kênh ghi trạng thái kết nối, tên trên Zalo, ai nối, ai ngắt, và giờ tin gần nhất tới số này. Kênh không giữ nội dung tin,
người gửi hay chìa phiên. Riêng của ta; RESO không có khái niệm này. Không phải nguồn khách «Zalo» của một liên hệ.

## Rules

- Chỉ Quản trị sàn thấy, nối và ngắt, và chỉ kênh của sàn mình.
- Người chỉ đổi được kênh sang «Đã ngắt», đứng tên mình. Mọi trạng thái khác do dịch vụ báo.
- Báo cáo của lần nối cũ, của bản dịch vụ không giữ kênh, hay tới sau khi ngắt đều không đổi gì.
- Dịch vụ im quá 90 giây thì màn ghi «Mất kết nối», dù dòng trong bảng nói gì; phép tính ấy nằm ở một chỗ, không lưu lại.
- Ảnh mã chỉ còn trong lúc quét được; lần quét không ai xem quá 10 giây thì bị huỷ.
- Không dòng mã nào tự gửi tin qua kênh này (SP-3).
- Kênh nhớ lúc nối lần đầu và lúc một số Zalo khác lần đầu thay số cũ (`firstConnectedAt`, `accountChangedAt`). Sau khi
  đổi số, một người có thể đã nhắn sàn từ trước mà ở đây không thấy, nên Hộp thư tính cuộc của họ từ lần nối đầu tiên. Thiếu
  mốc đổi số ở một kênh đang nối thì đọc là đã đổi. Không màn nào hiện hai mốc này.

## Where in the code

- Hai bảng `messaging_channels`, `messaging_channel_codes`, luật theo dòng và hai hàm của dịch vụ:
  `db/migrations/064_zalo_cua_san.sql`.
- Điều màn hiện từ một dòng: `src/modules/messaging/channel.ts`; câu chữ: `src/modules/messaging/ui/copy.ts`.
- Tiến trình giữ kết nối Zalo: `services/zalo/`; lời nói giữa hai bên: `src/modules/messaging/service-protocol.ts`.

## History

- 2026-12-22: khai ở hàng ZL-1 (`noi-zalo-cua-san`), quyết định 0093.
- 2026-12-24: hàng ZL-3 (`hop-thu-giao-va-quyen`), quyết định 0103: thêm hai mốc nối lần đầu và đổi số lần đầu.
