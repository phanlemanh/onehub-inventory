---
type: decision
title: Một lần nhập ghim bối cảnh của tệp, và máy bổ sung đứng dưới danh mục
links:
  [
    wiki/entities/import-run.md,
    wiki/entities/company-work-area.md,
    wiki/entities/pending-unit.md,
    wiki/decisions/0091-du-an-cho-khop.md,
    db/migrations/066_boi_canh_va_vung_lam_viec.sql,
    db/migrations/067_boi_canh_cua_lan_nhap.sql,
    db/migrations/067_mot_can_mot_lan_chao_khi_khop.sql,
  ]
sources:
  [
    "_acceptance/nap-tep-boi-canh-va-bo-sung/contract.md",
    "_acceptance/nap-tep-boi-canh-va-bo-sung/design.md",
    "user, 2026-12-22 (Cổng Phạm vi của hàng NT-D «duyệt», Cổng Kế hoạch «Duyệt kế hoạch»)",
  ]
---

# 0092 Một lần nhập ghim bối cảnh của tệp, và máy bổ sung đứng dưới danh mục

## Status

Accepted, 2026-12-22. Chủ kho duyệt Cổng Phạm vi và Cổng Kế hoạch của hàng NT-D (`nap-tep-boi-canh-va-bo-sung`) cùng ngày.

## Context

Bảng hàng của sàn thường không ghi dự án, phân khu hay loại hình ở từng dòng: điều đó nằm ở tên tệp, tên trang, một dòng tiêu
đề giữa bảng, hay chỉ trong đầu người gửi. Nạp tệp trước hàng này bỏ mất nó, nên căn vào Bảng hàng không có dự án.

## Decision

- Bối cảnh của tệp là một danh sách, mỗi mục có tầm: cả tệp, một trang, một cột, một nhóm dòng. Xét từng điều, tầm hẹp thắng.
- Danh sách ghim lúc mở lần nhập (`import_runs.contexts`) và vào dấu vân tay của bảng. Mọi lượt ghi 200 dòng đọc cùng một bản
  ghim; lượt nói khác bị từ chối và không ghi gì.
- Máy đoán bằng luật, không gọi AI. Điều đoán chưa chắc mà người chưa trả lời thì không được ghi.
- Nguồn của một giá trị xếp hạng: máy bổ sung < theo danh mục < nhập từ tệp < sàn gõ. Giá trị danh mục được mượn lúc đọc,
  không chép vào tin.
- Vùng làm việc của sàn chỉ học từ lần nhập đã xong, và quên khi hoàn tác.
- Căn chờ khớp đang ở dự án khác không bị đổi dự án; dòng ấy hỏi người.
- Khớp không bao giờ tạo lần chào mở thứ hai trên một căn: căn chờ có lần chào riêng thì chờ tiếp. Module `company-config`
  hỏi điều ấy qua hai hàm chỉ đọc của cơ sở dữ liệu, chạy bằng quyền người gọi, nên không thêm phụ thuộc sang `listings`.
  Trong một sàn, mỗi lúc chỉ một lượt khớp nhiều căn: khoá theo sàn, giữ tới hết giao dịch.

## Consequences

- Dự án mới người tạo khi áp còn lại sau hoàn tác, như dự án tạo ở Thêm căn (0091).
- Đơn vị giá đã chốt chỉ áp cho số trần dưới một triệu; ô tự ghi đơn vị thì theo ô. Triệu/m² không bao giờ thành giá: máy hỏi,
  không tự nhân với diện tích.
- Hai dự án trong một tệp cùng có một mã căn vẫn dính vào một căn chờ, vì mỗi sàn chỉ có một căn chờ cho mỗi mã. Nới khoá ấy
  chạm mọi lối tra mã, nên để ngoài.
- Thêm tay một căn, lưu hồ sơ có đổi dự án, hay chuyển tin sang căn khác, đúng lúc người khác đang nạp thì chờ hết một lượt 200 dòng (đo 0,92 giây).
- Hai người cùng sàn nạp tệp lớn chờ nhau theo từng lượt 200 dòng, đổi lấy việc không có hai lần chào mở trên một căn.
- Quay về bản phát hành trước thì lần nhập đang dở có bối cảnh bị từ chối như bảng đã đổi; không dữ liệu nào sai.

## Alternatives

- Giữ bối cảnh ở trình duyệt và ghi thẳng dự án vào từng dòng gửi lên: mỗi lượt chỉ thấy 200 dòng của mình, nên dòng nhóm ở
  lượt trước không tới được lượt sau, và máy chủ không kiểm được lượt nào nói khác. Bỏ.
- Chép giá trị danh mục vào tin: danh mục sửa sau này thì tin không theo. Bỏ.
- Nhờ AI đoán bối cảnh: luật cho gửi (0082) không cho gửi tên tệp và chữ ngoài cột, và bằng chứng ở đây đọc được bằng luật. Bỏ.
