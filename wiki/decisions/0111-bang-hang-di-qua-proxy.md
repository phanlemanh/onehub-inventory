---
type: decision
title: Bảng hàng đi qua proxy để mọi bộ lọc là một trang với Next
links:
  [
    wiki/decisions/0043-proxy-chi-chan-trang-ban-mau.md,
    src/proxy.ts,
    src/proxy.test.ts,
    src/modules/listings/inventory-address.ts,
  ]
sources: [_acceptance/bam-quay-lai-giu-bo-loc/contract.md]
---

# 0111 Bảng hàng đi qua proxy để mọi bộ lọc là một trang với Next

## Status

Accepted, 2026-12-27. Chủ kho chọn «Sửa tận gốc» lúc 21:48, ở phiên điều phối. Trang này sửa một điều của quyết định 0043:
danh sách đường đi qua proxy.

## Context

Chọn một bộ lọc trên Bảng hàng chỉ viết lại địa chỉ, không đọc lại trang, nên lưới lọc ngay và giữ nguyên chỗ đang cuộn.
Next 16 lại phân biệt trang theo phần sau dấu `?` của địa chỉ. Địa chỉ đã đổi mà trang trong bộ nhớ của Next vẫn là trang cũ,
nên lần đọc lại sau đó có thể cho Next hai trang không khớp nhau.

Next so trang theo địa chỉ sau khi máy chủ viết lại (`getRenderedSearch` trong `next/dist/client/route-params.js`, bản
16.4.6). Máy chủ cất các chữ lọc đi trước khi giao cho Next thì mọi bộ lọc của Bảng hàng là một trang.

## Decision

- Proxy khớp thêm đúng một đường, `/inventory`. Mọi điều khác của quyết định 0043 giữ nguyên: `/proto` vẫn trả 404 trên bản
  dựng thật, không tệp tĩnh, không `/api`, không trang khách nào đi qua proxy.
- Proxy cất sáu chữ mà lưới và ngăn hồ sơ tự đọc ở trình duyệt: `status`, `filter`, `place`, `record`, `them`, `gui`. Các chữ
  máy chủ phải đọc để chuyển hướng hay chọn dữ liệu (`unit`, `building`, `view`, các chữ cũ tiếng Việt) đi như cũ.
- Phần đã cất đi tới trang trong tiêu đề `x-inventory-held`. Proxy xoá tiêu đề cùng tên từ ngoài vào trước mọi việc khác. Trang
  chỉ nhận đúng sáu chữ ấy, và không nhận gì khi địa chỉ Next đưa đã có một trong sáu chữ.
- Trang đưa địa chỉ đầy đủ thẳng cho lưới, nên lần vẽ đầu ở máy chủ đã lọc đúng, không dựa vào địa chỉ mà bộ định tuyến biết.
- Địa chỉ tìm một căn (có `unit`) đi nguyên vẹn, kể cả `record`. Máy chủ tìm căn rồi chuyển sang hồ sơ của nó, nên lần tìm sau
  phải tới được máy chủ, dù cùng một căn.
- Lưới không mở bằng bộ lọc trang đưa. Đổi hay bỏ lọc tại chỗ không đọc lại trang, nên bản ấy có thể là bộ lọc đã bỏ; lưới đọc địa
  chỉ đang hiện, và mục đang sáng của cột thứ hai mở đúng địa chỉ của nó. Chưa đổi lọc gì từ lúc mở thì lưới
  chờ liên kết của mục ấy, để không ghi đè bước đang đứng.
- Phần cất dài quá 4.000 ký tự thì địa chỉ đi nguyên vẹn, vì máy chủ từ chối yêu cầu có tiêu đề quá dài.

## Options considered

- **Viết lại địa chỉ bằng cấu hình của Next (`rewrites`).** Không làm được: Next gộp chữ của địa chỉ gốc vào địa chỉ đích, nên
  cấu hình thêm được chữ mà không bớt được. Đọc trong mã, `prepareDestination` ở
  `next/dist/shared/lib/router/utils/prepare-destination.js`; chưa chạy thử.
- **Đọc lại trang thêm một lần sau khi quay lại.** Đã thử trên bản dựng thật, bỏ: lần đọc thêm chen vào việc người đang làm.
- **Đổi địa chỉ bằng `router.replace`.** Bỏ: mỗi lần chọn bộ lọc phải chờ máy chủ đọc lại cả danh sách.
- **Sửa phần riêng của Next trong lịch sử trình duyệt.** Bỏ: đó không phải cửa công khai, nâng Next là hỏng.

## Consequences

- Mỗi lần mở Bảng hàng có thêm một bước ngắn ở máy chủ. Proxy hỏng thì Next trả lỗi cho cả yêu cầu, trang không tự cứu được;
  vì thế proxy chỉ tách chữ, không gọi mạng, không đọc cơ sở dữ liệu.
- Đang lọc mà bấm lại «Bảng hàng» thì bộ lọc được bỏ ngay nhưng số liệu không đọc lại. Vì thế lúc ấy lưới ở
  nguyên và tự mở địa chỉ mới (`src/modules/listings/ui/grid-visit.tsx`): dựng lưới mới thì giá vừa lưu hiện lại số cũ.
- Mọi thứ trang tính từ sáu chữ ấy có thể cũ. Ai thêm một phần như vậy vào trang thì phải để trình duyệt tính theo địa chỉ đang hiện.
- Tìm một căn rồi lọc tại chỗ thì vẫn như trước quyết định này, vì địa chỉ ấy đi nguyên vẹn. Tìm một toà hay phân khu cũng vậy: hai
  chữ `building` và `subdivision` không được cất, và lần lọc tại chỗ đầu tiên bỏ chúng khỏi địa chỉ.
- Thêm một chữ vào địa chỉ mà lưới tự đọc thì thêm nó vào `HELD_WORDS`; `tests/bam-quay-lai/held.test.ts` đối chiếu với các chữ
  của ngăn hồ sơ.
- Chưa thử trên Vercel. Phải mở thẳng một địa chỉ có lọc ở bản thử trước khi lên bản thật.
