---
type: decision
title: Nối OneHub Invest hai chiều qua Thoả thuận, hai khuôn v1
links:
  [
    docs/contracts/README.md,
    docs/contracts/catalog-source/v1.schema.json,
    docs/contracts/catalog-confirmation/v1.schema.json,
    ontology/entities/Agreement.yaml,
    wiki/decisions/0014-mvp-product-rules.md,
    wiki/decisions/0054-tin-rao-giu-gia-tri-rieng.md,
  ]
sources:
  [
    "user, 2026-12-06 (sau bản tư vấn KT-1 và sơ đồ mô hình: «Ghi trang quyết định và hai khuôn v1»)",
    "user, 2026-12-22 (phiên ZL-1, về tên người dùng thấy)",
    "onehub-invest docs/adr/0017-quy-hang-saas-rieng.md",
    "onehub-invest docs/adr/0016-danh-ba-vat-the-va-nguoi.md",
    "onehub-invest docs/superpowers/specs/2026-11-03-danh-ba-xac-nhan-toan-quoc-design.md",
    db/migrations/005_thoa_thuan_du_loai.sql,
    db/migrations/007_danh_muc_nhu_invest.sql,
    db/migrations/013_bang_can_chao.sql,
  ]
---

# 0065 Nối OneHub Invest hai chiều qua Thoả thuận, hai khuôn v1

## Status

Ghi nhận, 2026-12-06. Sau bản tư vấn KT-1 (chín điểm khuyên và sơ đồ mô hình), chủ kho bảo, nguyên văn «Ghi trang
quyết định và hai khuôn v1». Ông chưa trả lời riêng từng điểm. Sáu việc ở mục «Còn mở» chưa có lời của ông và không
được coi là đã chốt.

Trang này chỉ thêm tài liệu và hai khuôn. Không có mã, bảng hay hàng lộ trình nào đổi theo nó.

## Context

Chủ kho muốn Inventory sẵn sàng cho vòng hai chiều theo mô hình Beike: OneHub Invest làm giàu danh mục căn của
Inventory, và Inventory giúp Invest xác minh dữ liệu căn.

Phía Invest đã chốt vòng này trong quyết định 0017 của kho ấy và chưa xây:

- Invest đẩy nguồn danh mục sang, không mở cửa cho ai gọi vào. Khuôn của nguồn nằm ở kho Inventory, Invest ghim phiên
  bản. Hàng đẩy của Invest chờ hai thứ: khuôn này, và một hàng nền của chính Invest.
- Chiều ngược là «xác nhận danh mục»: theo Thoả thuận từng sàn, chỉ lớp danh mục, mã sàn và mã người mờ. Inventory giữ
  sự kiện ở hộp thư đi, bộ gom của Invest kéo về bằng khoá máy. Giá chốt và dữ liệu chủ nhà không bao giờ đi.
- Invest nâng một giá trị từ «một nguồn» lên «đã xác minh» khi hai sàn độc lập cùng nói, hoặc một sàn vượt ngưỡng tin.

Phía Inventory đã có chỗ đặt và chưa có đường đi:

- `Agreement` có sẵn hai loại `catalog_source` và `catalog_confirmation`, hai chiều, và bảng chặn lớp dữ liệu nội bộ
  ([005](../../db/migrations/005_thoa_thuan_du_loai.sql)). Chưa có màn, cửa máy hay khoá nào. Quyết định
  [0014](0014-mvp-product-rules.md) giữ Thoả thuận trong MVP ở mức nguồn danh mục.
- Danh mục dùng cùng khoá `bld_`, `stk_`, `unt_` và cùng bảng tên gọi khác như Invest
  ([007](../../db/migrations/007_danh_muc_nhu_invest.sql)), nhưng chỉ có một đường ghi là bộ nạp mẫu.
- Hàng giữ giá trị riêng của năm thuộc tính căn kèm nguồn `Typed` hay `File`; danh mục chỉ làm giàu, không bao giờ ghi
  đè ([0054](0054-tin-rao-giu-gia-tri-rieng.md)). Đây chính là chỗ sinh ra lời xác nhận.

Đối chiếu hai mô hình: khớp ở lõi (hai lớp tách nhau, trường nào của lớp nào, thừa hưởng xuống mà không ghi đè, không
tự mớm). Có một chỗ phải sửa trước khi nối: Inventory nối hàng với căn bằng `upi` và buộc `upi` duy nhất theo căn
([013](../../db/migrations/013_bang_can_chao.sql)), còn UPI của Invest neo ở toà, nhiều căn chung một UPI.

Vòng hai chiều có năm chỗ dễ hỏng: giá trị vọng lại thành «xác nhận» của chính nó; hai bên cùng đúc khoá cho một căn;
luật phân xử nằm ở hai nơi; lời xác nhận làm lộ hàng của một sàn; giá trị vào Inventory mà không có quyền dùng trong sản
phẩm thu tiền. Chín điểm dưới đây chặn năm chỗ ấy.

## Decision

1. **Chỉ Invest đúc khoá của danh mục chung.** Inventory giữ căn chờ (`PendingUnit`) cho căn danh mục chưa có và báo
   sang như một căn chưa có khoá. Khó đảo.
2. **Sang Invest chỉ có lớp danh mục:** khung toà, thuộc tính căn, báo sai, căn danh mục chưa có. Mã sàn và mã người là
   mã mờ, chỉ Inventory giải được. Sự kiện gom theo ngày, không mang giờ. Giá, trạng thái hàng, chủ nhà, số điện thoại,
   người giữ hàng, tên sàn và chữ tự do không có trường nào để đi. Khó đảo.
3. **Vào Inventory chỉ có giá trị nguồn cam kết được dùng thương mại.** Khuôn v1 không nhận tên hay số của người đăng,
   tên nguồn, đường dẫn nguồn, số thị trường, hàng công khai đã khớp. Khó đảo.
4. **Invest phân xử giữa các nguồn.** Inventory chỉ hiện mức («đã xác minh», «một nguồn») và ngày, không tự xếp hạng.
   Giá trị suy đoán không được gửi.
5. **Một lời xác nhận là** giá trị riêng của sàn có nguồn `Typed` hay `File`, hoặc một lần người bấm «Báo sai danh
   mục». Giá trị hàng đang theo danh mục không bao giờ sinh sự kiện.
6. **Xác nhận bật theo Thoả thuận của từng sàn.** Quản trị sàn bật, mặc định tắt, sàn thử của OneHub bật trước. Sàn rút
   được lời của mình: một sự kiện, mọi sự kiện của một người, hay của cả sàn.
7. **Mở cửa máy trên `/api/v1`:** một khoá cho một Thoả thuận, phạm vi hẹp theo loại Thoả thuận, rút được, mọi lần gọi
   vào nhật ký với tên Thoả thuận. Thoả thuận nguồn danh mục do công ty vận hành của OneHub giữ. Khoá do người tạo và
   giữ, máy không cầm giá trị khoá. Khó đảo.
8. **Zalo:** nút «Mở Zalo» trên số của liên hệ làm trước, vì không dữ liệu nào rời sàn. Tra số qua Zalo Lookup chỉ mở
   sau năm điều kiện ở mục «Còn mở».
9. **Hai khuôn v1 là lời hứa giữa hai kho,** đặt ở [`docs/contracts/`](../../docs/contracts/README.md):
   - [`catalog-source/v1`](../../docs/contracts/catalog-source/v1.schema.json): một lô Invest đẩy, gồm dự án và phân khu,
     toà, trục, căn, tên gọi khác. Mỗi giá trị thuộc tính mang mức (`fact`, `observed`), ngày thấy và cam kết dùng
     thương mại. Đối tượng mang trạng thái gộp, tách, ngừng.
   - [`catalog-confirmation/v1`](../../docs/contracts/catalog-confirmation/v1.schema.json): một trang sự kiện Invest kéo,
     gồm bốn loại: thuộc tính căn, khung toà, báo sai, rút lại.

### Tên người dùng thấy (lời ngày 22/12, ghi ngày 23/12/2026)

Ngày 22/12, ở phiên ZL-1, khi bàn một nơi giữ kết nối Zalo chung cho Invest và Inventory, chủ kho nói, nguyên văn:

> «Tên thương mại phần này sẽ không thấy OneHub Invest mà là vnre.io. Đối với ngừoi dùng chỉ là thoả thuận với vnre.»

Câu sau nói về thoả thuận nên trang này áp cho cả vòng hai chiều: mọi chữ người dùng thấy gọi bên kia là VNRE (vnre.io), và với sàn đây là
thoả thuận với VNRE. Viết «VNRE» hay «vnre.io» ở từng chỗ do màn đầu tiên cần nó chọn. «OneHub Invest» chỉ còn là tên nội bộ, trong
mã, khuôn và sổ quyết định như trang này. Chưa màn thật nào hiện tên ấy; trang thử nội bộ «Ghi cuộc gọi» còn ghi tên cũ, đổi khi dựng màn
thật. Chữ hiện ra lấy từ `ontology/labels.yaml`, thêm cùng màn đầu tiên cần nó.

### Còn mở

Sáu việc sau chưa có lời của chủ kho, hoặc nằm ngoài kho này:

- **Chữ của SP-3.** «Mở Zalo» giữ đúng ý «người luôn là người bấm gửi», nhưng chữ của SP-3 chỉ nói bảng chia sẻ của
  thiết bị. Tệp ấy chỉ chủ kho sửa.
- **Điểm 3 hẹp hơn 0017 §5 của Invest,** vốn cho số thị trường và hàng công khai đã khớp sang. Hai kho phải cùng một
  lời: hoặc Invest thu hẹp, hoặc khuôn có phiên bản sau.
- **Rà pháp lý** theo Luật 91/2025/QH15 và Nghị định 356/2025 cho việc dữ liệu rời sàn, đã để ngỏ từ 0014. Phải xong
  trước khi sàn đầu tiên bật xác nhận. Mã người mờ vẫn là dữ liệu về một người.
- **Nối hàng với căn bằng khoá căn** thay cho `upi`. Phải xong trước khi nhận lô đầu tiên.
- **Thời điểm** của từng hàng đề xuất dưới đây, và việc đưa chúng vào lộ trình.
- **Năm điều kiện của Zalo Lookup:** không giữ và không trả ngày sinh, giới tính, ảnh hay dữ liệu thô cho kênh của
  Inventory; có hạn lưu và đường xoá theo yêu cầu; bộ nhớ đệm và nhật ký không trộn giữa các sàn; quyết nơi đặt dữ liệu,
  kèm hồ sơ chuyển dữ liệu ra nước ngoài nếu giữ ở nước ngoài; luật sư xác nhận căn cứ xử lý và rủi ro điều khoản của
  Zalo. Hôm nay Zalo Lookup chưa đạt điều nào. Kể cả khi đủ, chỉ tra số của Người mua, Người thuê; số của Chủ bán, Chủ
  cho thuê không gửi đi.

## Consequences

- Invest có khuôn để ghim và mở hai hàng của mình. Nguồn cấp ban đầu sẽ thưa: danh mục của Invest ngoài vùng đã gom còn
  ít căn.
- Khuôn chưa có mã nào đọc và chưa có phép kiểm trong `make check`. Hàng dựng cửa nhận phải thêm phép kiểm ấy, kèm ví
  dụ ở cạnh mỗi khuôn.
- Hai khuôn nằm ở `docs/contracts/` khi còn là tài liệu. Hàng đầu tiên có mã đọc khuôn sẽ quyết chỗ ở cuối cùng của
  chúng.
- Đổi khuôn theo luật ở [`docs/contracts/README.md`](../../docs/contracts/README.md): thêm trường không bắt buộc thì cùng phiên
  bản, còn lại là phiên bản mới.
- Danh mục của Inventory phải đổi trước khi nhận lô đầu: nhận căn chưa biết loại nhà (cột loại nhà hôm nay bắt buộc),
  có mức và ngày cho từng giá trị, dự án có dự án cha, đi theo gộp, tách, ngừng.
- Mô-đun `agreements` sẽ cần biết `catalog` và `identity`. Đó là đổi `architecture/modules.yaml`, cần trang quyết định
  riêng khi làm.
- Các hàng đề xuất, chưa vào lộ trình, tên tạm:
  - KN-1: Quản trị OneHub bật một Thoả thuận cho một hệ máy, khoá rút được, mọi lần gọi vào nhật ký.
  - «Hàng trỏ căn bằng khoá căn», trước KN-2.
  - KN-2: danh mục nhận lô của Invest. Chạy lại không nhân dòng, đi theo gộp, tách, ngừng, hàng của sàn không đổi.
  - KN-3: hồ sơ căn hiện mức và ngày của giá trị danh mục.
  - KN-4: Quản trị sàn bật xác nhận; hộp thư đi gom theo ngày; rút theo sự kiện, người hay sàn.
  - KN-5: «Báo sai danh mục» trên hồ sơ căn.
  - KN-6: «Mở Zalo» trên số của liên hệ.
  - KN-7: tra số qua Zalo Lookup theo Thoả thuận, sau MVP và sau năm điều kiện.
- Việc ở kho khác: Invest đẩy lô theo khuôn, kéo xác nhận, chấm độ tin; Zalo Lookup sửa theo năm điều kiện.
