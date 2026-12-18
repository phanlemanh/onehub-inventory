---
type: decision
title: Đưa bản lên thì nạp danh mục và khớp căn chờ dưới tên Quản trị sàn
links:
  [
    wiki/decisions/0048-bien-truoc-vai-dang-nhap.md,
    wiki/entities/pending-unit.md,
    wiki/entities/building.md,
    docs/van-hanh/dua-ban-len.md,
    tools/deploy/len-ban.mjs,
    db/scripts/nap-danh-muc.ts,
    db/scripts/dich-ghi.ts,
  ]
sources:
  [
    _acceptance/thap-tang-danh-muc-bang-hang/contract.md,
    "_acceptance/thap-tang-danh-muc-bang-hang/decisions.jsonl (d-20261214T094151Z-20, d-20261214T123423Z-28)",
  ]
---

# 0085 Đưa bản lên thì nạp danh mục và khớp căn chờ dưới tên Quản trị sàn

## Status

Accepted, 2026-12-14. Chủ kho duyệt Cổng Phạm vi của hồ sơ `thap-tang-danh-muc-bang-hang` (Hỏi-7). Trang này viết ngày
2026-12-17, sau khi lượt chấm 1 chỉ ra quyết định chưa có trang riêng.

## Context

Danh mục chung (dự án, phân khu, toà, căn) vào kho mã thành tệp công khai trong `db/danh-muc/`. Một căn chờ của sàn đã biết
dự án có thể khớp ngay khi danh mục có thêm căn ấy. Không ai ở sàn biết lúc nào danh mục vừa thêm, nên nếu chờ người bấm
«Khớp với danh mục» thì căn nằm chờ dù đã có dữ liệu.

Lần khớp ghi vào dữ liệu của sàn. Hai luật của kho cùng áp vào đó: dữ liệu sàn chỉ đi qua `withCompany` (SP-1), và
`/api/v1` là đường ghi duy nhất. Lúc đưa bản lên thì không có người nào đang đăng nhập.

## Decision

`make deploy` có thêm bước `danh-muc`, ngay sau `migration`, ở cả bản thử và bản thật:

1. Nạp mọi tệp của `db/danh-muc/` trong một giao dịch, bằng vai chủ bảng. Một tệp sai thì không tệp nào được ghi và lượt đưa
   bản dừng.
2. Sau khi nạp xong, với từng sàn có căn chờ đã biết dự án mà chưa khớp, lệnh chạy đúng hàm khớp của sản phẩm qua
   `withCompany`, bằng vai đăng nhập của ứng dụng, dưới tên Quản trị sàn sớm nhất **chưa bị khoá** của sàn ấy. Vai chủ bảng
   chỉ đọc xem sàn nào có căn chờ, không ghi dòng nào của sàn.
3. Sàn không có Quản trị sàn đang làm việc thì bỏ qua, in một dòng. Lượt khớp hỏng không huỷ lần nạp và không dừng lượt đưa
   bản: lần nạp sau, lần nhập tệp sau hay nút «Khớp với danh mục» sẽ khớp tiếp.

Nơi ghi theo một luật chung của mọi lệnh ghi (`db/scripts/dich-ghi.ts`): nêu cả cơ sở dữ liệu của dãy lẫn bản thật thì lệnh
từ chối trước khi nối.

Lần khớp này là một ngoại lệ của luật «`/api/v1` là đường ghi duy nhất». Nó chỉ gắn khoá căn vào căn
chờ, không tạo, sửa hay đóng tin rao nào.

## Consequences

- Bản thật vẫn chờ chủ kho duyệt như mọi lần; duyệt lượt ấy là duyệt luôn lần nạp và lần khớp.
- Căn chờ chỉ lưu giờ khớp, không lưu ai khớp. Đọc dữ liệu thì không phân biệt được lượt đưa bản với một người bấm nút.
- Chưa có đường gỡ một lần khớp sai. Căn thấp tầng vì thế chỉ khớp trong dự án đã biết và khi có đúng một căn.
- Bộ mẫu thấp tầng nằm ngoài `db/danh-muc/`, nên không bao giờ lên bản thật.

## Alternatives

- Chỉ nạp, không khớp: an toàn hơn trên bản thật, nhưng căn chờ nằm lại tới khi có người bấm.
- Khớp bằng vai chủ bảng: bỏ qua luật theo dòng của sàn, trái SP-1.
