---
type: decision
title: Máy đọc câu trả lời của chủ nhà để gợi ý kết quả cuộc gọi, người bấm mới ghi
links:
  [
    wiki/decisions/0093-zalo-cua-san.md,
    wiki/entities/owner-reply-suggestion.md,
    db/migrations/085_tra_loi_thanh_ket_qua_goi.sql,
    db/migrations/085_xet_dung_can_cua_chu_nha.sql,
    db/migrations/085_xin_ten_nguoi_cu_de_che.sql,
    db/migrations/085_xin_ten_theo_cuoc.sql,
    db/migrations/085_xong_dung_san_tinh_mot_lan.sql,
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

Proposed, 2026-12-25, trong hàng ZL-6 (`tra-loi-thanh-ket-qua-goi`). Có hiệu lực khi hàng ấy vào nhánh chính. Phần mở
cuộc gọi trong khung hồ sơ chung viết lại ngày 2026-12-28, theo [0024](0024-ngan-noi-xem-chi-tiet.md) và [0110](0110-hom-nay-mo-ho-so-trong-khung-chung.md).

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
- Gửi đi: tin của sàn ngay trước câu trả lời và câu trả lời ấy, đã che, nhiều nhất 2.000 ký tự. Không bao giờ gửi: tên, số, ảnh
  của chủ nhà; tên người của sàn; ghi chú nội bộ; giá chào, giá đáy, trạng thái và địa chỉ trong sổ căn; tin cũ hơn; ảnh. Quanh câu trả lời có chữ nói tới mã cửa hay
  mật khẩu thì không gửi gì.
- Che cả tên người đã rời sàn. Người bấm không đọc được những tên ấy, nên một hàm quyền cao trả tên mọi người từng ở sàn, chỉ cho
  người đang giữ một căn của chủ nhà trong chính cuộc trò chuyện ấy và chỉ để che; không màn nào hiện. Chủ kho cho ngày 26/12/2026.
- Lớp gọi Claude tắt nhật ký riêng của thư viện: ở mức gỡ lỗi nó chép trọn câu gửi đi.
- Sản phẩm giữ điều máy hiểu, không giữ chữ của tin. Gợi ý cho căn nào thì tính lại lúc có người mở, vì căn, giá và người giữ có
  thể đã đổi từ lúc đọc.
- Bấm ghi thì đi đúng luật ghi cuộc gọi của `listings`, trong một giao dịch với dòng «đã ghi». Mỗi căn trong một gợi ý ghi được
  một lần, chỉ cho căn mình giữ và là căn của chính chủ nhà đang nhắn; cơ sở dữ liệu giữ cả hai điều ấy. `OwnerCall` thêm nguồn (gọi điện hay Zalo) và kết quả «Tăng giá», chỉ từ Zalo.
- Muốn chắc chủ nhà chỉ có một căn thì phải hỏi cả những căn người bấm không thấy. Một hàm quyền cao trả lời đúng câu «chủ nhà này
  còn căn khác mà bạn không giữ không», chỉ có hay không, và chỉ cho người đang giữ một căn của chủ nhà ấy. Chủ kho cho ở Cổng Kế
  hoạch.
- Dịch vụ giữ kết nối Zalo không có quyền nào trên năm bảng mới.
- «Sửa» không có khung riêng. Trên máy tính nó mở hồ sơ của căn ở chế độ gọi, trong khung chung của ứng dụng, điền sẵn kết quả
  và giá, ở cả Hộp thư lẫn Hôm nay; trên điện thoại là ngăn từ đáy. Không đọc được hồ sơ thì khung vẫn mở với điều tin nhắn đã
  nói, kèm nút «Thử lại». Rời đi khi đang gõ thì khung hỏi trước.

## Consequences

- Vài câu rõ nghĩa với người vẫn không có gợi ý, như giá viết bằng chữ «4 tỉ mốt»; Đầu chủ ghi tay như trước.
- Sửa câu lệnh hay bộ đọc thì phải đo lại, và lần đo tốn tiền thật trong trần chủ kho cho.
- Giới hạn đã khai: tên viết thường không dấu đứng một mình trong tin không dấu, và số viết bằng chữ, có thể không được che.
