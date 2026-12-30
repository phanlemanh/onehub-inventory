---
type: entity
title: MessagingRelation (Quan hệ kết bạn)
links:
  [
    ontology/entities/MessagingRelation.yaml,
    wiki/decisions/0102-quan-he-zalo.md,
    wiki/decisions/0105-hop-thu-cho-khach-mua.md,
    wiki/entities/messaging-channel.md,
  ]
sources:
  ["_acceptance/so-co-zalo-va-ket-ban/contract.md", "_acceptance/so-co-zalo-va-ket-ban/design.md"]
summary: điều sàn biết gần nhất về một người trên Zalo, gồm đã là bạn chưa, ai tìm, ai mời và lúc nào; không giữ tên, ảnh hay số
---

# MessagingRelation (Quan hệ kết bạn)

## Definition

Điều sàn biết gần nhất về một người trên Zalo, nhìn từ số Zalo của sàn: đã là bạn chưa, ai tìm lúc nào, ai mời lúc nào. Mỗi
người của một cuộc trò chuyện một dòng. Lần tìm không gắn được ai thì một dòng theo liên hệ. Không giữ tên, ảnh, lời chào,
số điện thoại hay mã người dùng Zalo. Riêng của ta; RESO không có khái niệm này. Không phải kết nối Zalo của sàn
([MessagingChannel](messaging-channel.md)), và không phải nguồn khách «Zalo» của một liên hệ.

## Rules

- Mỗi lần tìm và mỗi lời mời sinh ra từ một lần bấm của một Đầu chủ, Đầu khách hay Trưởng nhóm, cho đúng một người (SP-3).
- Đầu chủ đang giữ một căn của chủ nhà ấy đọc, tìm và mời được; Trưởng nhóm làm được với mọi liên hệ của sàn.
- Đầu khách đọc, tìm và mời được khách mua mình phụ trách, chỉ khi người ấy không đang đứng tên căn nào (hàng ZL-8a).
- Người được giao cuộc và Quản trị sàn thì không làm được việc nào trong ba việc ấy.
- Đã mời thì 30 ngày không mời lại, tính theo chủ nhà, ai bấm và mời ở số nào cũng vậy. Từ ngày 31 phải tìm lại trước.
- Lời mời chưa rõ đã đi hay chưa thì phải tìm lại trước khi mời tiếp. Tìm lại mà Zalo báo sàn đã mời thì thành «Đã mời».
- Mỗi ngày cả sàn gửi nhiều nhất 20 lời mời, theo ngày Việt Nam.
- Lần tìm không thấy không xoá điều đã biết từ lần tìm trước.
- Dòng của một người đi theo cuộc trò chuyện của họ: gộp liên hệ thì theo sang, bỏ số hay sàn đổi số Zalo thì thôi tính, xoá
  dữ liệu cá nhân thì mất. Dòng theo liên hệ mất khi liên hệ bị gộp, bị xoá hay bỏ một số.
- Bỏ một số khỏi liên hệ thì ở đây không còn gì của số ấy, kể cả một dấu làm ra từ nó.

## Where in the code

- Câu, nút và chữ của cột «Zalo» ra từ một hàm: `src/modules/messaging/relation.ts`; lời chào có sẵn:
  `src/modules/messaging/greeting.ts`.
- Bảng `messaging_relations`, luật theo dòng và các hàm: `db/migrations/073_quan_he_zalo.sql`; phần của Trưởng nhóm:
  `db/migrations/077_noi_hop_thu_voi_quan_he.sql`.

## History

- 2026-12-24: khai ở hàng ZL-4 (`so-co-zalo-va-ket-ban`), quyết định 0102.
- 2026-12-25: chủ kho cho dịch vụ Zalo đọc và ghi bảng này, và chốt không ai sửa hay xoá bằng tay («Duyệt cả ba»).
- 2026-12-25: hàng ZL-3 (`hop-thu-giao-va-quyen`) mở việc đọc, tìm và mời cho Trưởng nhóm, chủ kho đã duyệt.
- 2026-12-30: hàng ZL-8a (`ket-ban-va-nhan-tin-khach`), quyết định 0105: Đầu khách đọc, tìm và mời khách mua mình phụ trách.
