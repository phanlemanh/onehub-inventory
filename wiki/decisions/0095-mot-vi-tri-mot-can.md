---
type: decision
title: Một vị trí là một căn, và cửa thêm tra vị trí trước khi tạo căn chờ
links:
  [
    wiki/entities/pending-unit.md,
    wiki/entities/listing.md,
    wiki/decisions/0069-gan-tin-can-cho-sang-can-danh-muc.md,
    wiki/decisions/0091-du-an-cho-khop.md,
    src/modules/listings/unit-place.ts,
    src/modules/listings/unit-place-read.ts,
    src/modules/listings/add-listing.ts,
  ]
sources:
  ["_acceptance/them-can-theo-vi-tri/contract.md", "_acceptance/them-can-theo-vi-tri/design.md"]
---

# 0095 Một vị trí là một căn, và cửa thêm tra vị trí trước khi tạo căn chờ

## Status

Proposed, 2026-12-22, trong hàng DT-6 (`them-can-theo-vi-tri`). Có hiệu lực khi hàng ấy vào nhánh chính.
Hai câu về mã trùng được sửa ngày 24/12 theo lời chủ kho ở Cổng Bằng chứng của hàng này.

## Context

Thêm căn trước hàng này bắt đầu từ mã. Người không nhớ mã thì không tìm được căn, và căn tạo tay chỉ được so với danh mục bằng
chuỗi mã. Hai người gõ «S1.05-0701» và «Toà S1.05, căn 701» ra hai căn chờ cho một căn hộ, hoặc một căn chờ đứng cạnh căn
danh mục của chính nó.

## Decision

- Vị trí gồm dự án, toà hay dãy, số căn. Trong một dự án, hai cách viết là một vị trí khi giống nhau sau khi bỏ hoa thường, dấu,
  khoảng trắng, chữ «Toà» hay «Dãy» đứng đầu và số 0 đứng đầu. Luật nằm ở một chỗ: `placeKey` và `samePlace` trong
  `src/modules/listings/unit-place.ts`.
- Toà không bắt buộc. Căn không có toà chỉ trùng vị trí với căn không có toà, trừ khi số căn hay mã gốc của nó tự nói toà:
  số căn «BT-07» đứng ở dãy BT, căn danh mục số «07» mang mã gốc «LK09-07» đứng ở dãy LK09.
- Mọi cách thêm căn có nêu dự án đi qua một lần tra vị trí duy nhất ở máy chủ, `standingAt` trong
  `src/modules/listings/add-listing.ts`. Vị trí lấy ở ba ô; ba ô trống mà mã đọc ra được vị trí thì vị trí ấy là vị trí đã nói,
  như màn đang hiện. Mã không đọc ra vị trí nào («Căn góc») thì chỉ là mã.
- Cửa thêm tra vị trí trong danh mục, kể cả căn không có toà, và trong căn chờ của sàn trước khi tạo căn. Ra một căn thì lần chào vào căn ấy, bất kể
  mã đã gõ, trừ khi căn chờ mang đúng mã đã gõ đang có tin mở, và dự án, vị trí của nó không nói khác: khi ấy từ chối. Ra từ hai
  căn thì không ghi, người chọn. Không ra căn nào mới tạo căn chờ.
- Căn chờ chưa có dự án chưa đứng ở vị trí nào. Khi người chọn nó và nêu dự án mà chỗ ấy đã có căn khác, cửa thêm
  từ chối và nêu tên căn đang đứng đó: đổi căn là việc của người, máy không tự chuyển. Danh mục có đúng mã của nó thì nó khớp
  vào căn ấy như trước.
- Khi chỗ đã nêu chưa có căn nào mà mã đã gõ đang thuộc một căn khác: căn ấy đứng ở chỗ khác trong cùng dự án, hoặc là căn chờ
  chưa có dự án mà nói một chỗ khác, thì từ chối, dù là mã của căn chờ, mã gốc hay mã riêng của sàn. Căn ấy là căn danh mục ở dự
  án khác thì không chặn. Căn ấy là căn chờ ở dự án khác thì từ chối, và nói căn ấy ở dự án nào. Lần chào không bao giờ rơi vào
  căn khác với vị trí trên màn.
- Căn mới ở bản nháp phải có dự án và số căn. Dán nhiều dòng và nạp tệp vẫn nhận căn chưa có dự án.
- Mã của căn mới là chữ người gõ khi bộ đọc mã hiểu chữ ấy đúng là vị trí này; còn lại máy ghép «toà-số căn» và nói ra mã sẽ lưu.
- Mã thấp tầng không kèm dự án liệt mọi căn mang mã ấy và không tự chọn, kể cả khi chỉ có một.
- Căn đang có tin mở thì mọi chỗ thêm căn nói tên người giữ; máy chỉ soạn tin hỏi, người bấm gửi.

## Consequences

- Sàn đã có hai căn chờ ở một vị trí từ trước thì hai căn ấy còn nguyên; người thêm căn ở đó phải chọn một.
- Vị trí của căn danh mục chỉ sửa ở danh mục. Hồ sơ nói rõ điều đó và mở hai lối: gắn sang căn khác, báo sai thông tin.
- Danh mục viết một toà theo hai cách thì cây chọn toà gộp thành một.
- Hai người cùng tạo một vị trí một lúc, mỗi người một mã, thì cửa thêm xếp hàng theo sàn; người sau nhận câu «đã có tin đang mở».
- Ba hồ sơ đã ký đổi lời theo hàng này: `them-can` và `them-can-tren-luoi` (tên ô «Mã căn» thành «Căn», tạo căn tay thành lối chỉ vị
  trí), `du-an-cho-khop` (dự án không còn để trống được ở bản nháp).

## Alternatives

- Chỉ so bằng mã, chuẩn hoá mã mạnh hơn: mã của mỗi dự án một kiểu, và chữ như «Căn góc» không đọc ra vị trí nào. Bỏ.
- Khoá duy nhất theo vị trí trong cơ sở dữ liệu: cần chép luật so chữ sang SQL thành bản thứ hai, và sàn đã có căn trùng thì
  migration không chạy được. Bỏ.
- Tự chọn căn thấp tầng khi mã chỉ có ở một dự án: danh mục thiếu dự án kia thì tin vào nhầm căn mà không ai hỏi. Bỏ.
