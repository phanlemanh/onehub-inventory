---
type: decision
title: Chữ gốc của lần nạp tệp có hạn — mất khi hoàn tác, khi xoá dữ liệu một người, và sau 30 ngày
links:
  [
    wiki/entities/import-run.md,
    wiki/entities/contact.md,
    wiki/decisions/0064-noi-giu-anh-cua-can.md,
    ontology/entities/ImportRun.yaml,
  ]
sources:
  [
    "_acceptance/nap-tep-xoa-chu-goc/contract.md",
    "chủ kho, 2026-12-31 20:58 («Nhận tất cả / Các dãy viết hàng đợt mới ngay trong đêm, theo mọi khuyến nghị»)",
  ]
---

# 0116 Chữ gốc của lần nạp tệp có hạn

## Status

Accepted, 2026-12-31. Chủ kho duyệt cả hai khuyến nghị của thẻ. Bằng chứng còn qua Cổng Bằng chứng.

## Context

Lần nạp giữ nguyên văn ô không có chỗ trên căn, để tra khi sàn báo đọc sai. Chữ ấy có thể mang tên hay số máy của chủ nhà. Trước quyết định này nó nằm mãi: hoàn tác không
xoá, yêu cầu xoá dữ liệu của một người không chạm tới, không có hạn giữ. Không màn nào cho xem lại nó.

## Decision

- **Hoàn tác** lần nạp thì chữ gốc của lần ấy mất ngay, trong cùng giao dịch.
- **Xoá dữ liệu cá nhân của một người** thì mọi chữ gốc của sàn ấy mất, không chỉ ô có số của người ấy: ô chỉ ghi tên, hay ghi số theo cách khác, sẽ bị sót nếu tìm từng ô.
- **Còn lại giữ 30 ngày**, bằng hạn giữ ảnh đã gỡ ([0064](0064-noi-giu-anh-cua-can.md)). Sàn mở lần nạp mới thì lần quá hạn của sàn ấy được dọn. Sàn thôi nạp thì chủ kho dùng `make don-chu-goc`; lệnh ấy đi qua người hoàn tác được mọi lần nạp của sàn (`undoImport` ở mức cả sàn), hôm nay là Trưởng nhóm. Đầu chủ chỉ hoàn tác được lần của mình nên bị từ chối.
- Chỉ bỏ chữ. Dòng, tên cột và lý do ở lại, nên số ô trên màn không đổi.
- Lần nạp đang ghi dở lúc ấy thì dừng, màn mời mở lại tệp.
- **Bỏ bằng một cái dấu.** Vai nội bộ chỉ ghi lúc bỏ (`textDroppedAt`), còn cơ sở dữ liệu tự cắt chữ trên dòng đang ghi. Vai ấy không bị tường ngăn giữa các sàn chặn, nên không cho nó đọc cột có chữ.
- **Kê chỗ được giữ, không kê chỗ phải bỏ.** Hàng sau thêm một chỗ mới vào lần nạp mà quên khai thì chỗ ấy mất chữ và bài đỏ, không phải lặng lẽ giữ lại.

Luật nằm trọn ở `db/migrations/093_bo_chu_goc_cua_lan_nap.sql`.

## Consequences

- Giá chốt và ngày chốt ghi trong tệp cũng mất theo hạn, vì hôm nay chúng chỉ nằm ở đây. Muốn dùng thì phải đưa vào căn trước.
- Quá 30 ngày thì không tra lại được sàn đã viết gì; phải xin lại tệp.
- Chữ đã vào căn, trường riêng hay từ điển của sàn không theo luật này.
- Lời «giữ chữ gốc» ở các hàng nạp tệp trước nay có hạn 30 ngày.
