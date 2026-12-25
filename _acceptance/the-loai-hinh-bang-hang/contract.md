---
schema_version: 1
feature: Đầu chủ chia Bảng hàng theo thẻ loại hình và mỗi thẻ hiện bộ cột hợp với loại ấy
slug: the-loai-hinh-bang-hang
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: [inventory]
status: draft
design_doc: _acceptance/the-loai-hinh-bang-hang/design.md
---

# Acceptance Contract: the-loai-hinh-bang-hang

## Context

Hàng BHH2 của lộ trình, đợt `bo-cuc-bang-hang`, dãy U, mốc 31/12. Đứng trên hàng 3i, đã vào `main` ở `98c51066e` trở về trước.

Hiện trạng trên `main` `98c51066e`:

- Cột Loại hình giữ mã chuẩn trong ô và lọc bằng danh sách (`inventory-rows.ts`, hàng 3i). Địa chỉ và góc nhìn mang mã ấy.
- Liền kề, shophouse đã quy về Nhà phố; song lập, tứ lập, đơn lập đã quy về Biệt thự, ở một chỗ (`src/modules/catalog/low-rise.ts`).
  Hàng này đọc mã có sẵn, nên không phải chờ quyết định 0098 (PR #386) vào `main`.
- Bộ trường theo loại hình khai ở `ontology/entities/Unit.yaml`, sinh ra `UNIT_FIELD_SETS`: Tầng chỉ thuộc căn hộ.
- Nút trạng thái (hàng BH-4) đã là một lối nhìn khác của ô lọc cột Trạng thái. Hàng này làm cùng cách cho Loại hình.
- Bản thử 16/12 thêm bốn cột thấp tầng (Loại thấp tầng, Số tầng, Vị trí lô, Hoàn thiện). `main` chưa có bốn cột ấy.

Không migration, không truy vấn mới, không cửa ghi mới, không đổi `ontology/`. Luật sản phẩm SP-1, SP-3, SP-4 không chạm.

Từ dùng dưới đây: **thẻ** là một trong Tất cả, Căn hộ, Nhà phố, Biệt thự. **Bộ cột của thẻ** là các cột thẻ ấy hiện khi vừa mở.
Căn A là căn hộ; N nhà phố; B biệt thự; D đất; C chưa rõ loại hình. Các câu «theo Hỏi-n» ghi lối máy khuyên; chủ kho trả khác
thì đổi câu ấy trước khi dựng.

## Criteria

- AC-1: Given Bảng hàng có đủ A, N, B, D, C, When mở trang, Then dòng công cụ có bốn thẻ Tất cả, Căn hộ, Nhà phố, Biệt thự theo thứ tự
  ấy và Tất cả đang sáng. Bấm Căn hộ chỉ còn A, Nhà phố chỉ còn N, Biệt thự chỉ còn B, Tất cả ra đủ cả D và C. Chữ của ba loại lấy từ
  cùng bảng chữ với cột Loại hình. Bốn thẻ luôn có mặt, kể cả khi sàn không có căn của một loại.
- AC-2: Given thẻ và ô lọc cột Loại hình, When đổi ở một bên, Then bên kia đổi theo, vì chỉ có một trạng thái lọc: không lọc thì Tất cả
  sáng; lọc đúng một trong ba loại thì thẻ ấy sáng và dải «Đang lọc» không lặp lại nó; chỉ lọc Đất, hay lọc từ hai loại, thì không
  thẻ nào sáng và chip Loại hình vẫn ở dải. Bỏ chip, «Xoá tất cả» hay bấm Tất cả đều về Tất cả. Bấm thẻ giữ nơi đang chọn, các ô lọc
  khác, cách sắp và cách nhóm.
- AC-3 (cross-layer): Given đang ở thẻ Nhà phố và một phân khu, When tải lại, mở địa chỉ ở thẻ trình duyệt khác, hay đi qua đăng nhập, Then
  thẻ, bộ cột và tập căn đúng ngay lần vẽ đầu. Địa chỉ mang mã chuẩn, không mang chữ, và là cùng một chữ lọc với ô lọc cột của hàng 3i;
  không thêm từ mới vào địa chỉ. Mã lạ thì Tất cả sáng và dải nói «không áp được».
- AC-4 (theo Hỏi-1): Given bốn thẻ, When mở từng thẻ, Then Tất cả hiện đúng các cột của hôm nay; Căn hộ ẩn Loại hình; Nhà phố và Biệt thự
  ẩn Loại hình và Tầng. Tầng ẩn vì bộ trường của loại ấy không có Tầng, đọc từ `UNIT_FIELD_SETS`, không viết lại danh sách. Các
  cột còn lại giữ nguyên thứ tự với nhau; cột riêng của sàn không tự ẩn.
- AC-5: Given một thẻ đang sáng, When người dùng tích hay bỏ tích cột trong «Hiển thị», Then chỉ bộ cột của thẻ ấy đổi, đi thẻ khác rồi về
  vẫn còn, tải lại trang thì về bộ cột ban đầu như hôm nay. Cột bị thẻ ẩn vẫn có trong «Hiển thị» và bật lại được. Tích một loại ở ô lọc
  cột Loại hình thì thẻ sáng theo nhưng cột ấy không biến mất dưới tay người đang tích; nó chỉ ẩn khi bấm thẻ hay mở lại trang.
- AC-6 (cross-layer): Given góc nhìn lưu trước hàng này và góc nhìn lưu ở thẻ Nhà phố sau hàng này, When mở, Then thẻ sáng theo bộ lọc của góc
  nhìn, cột hiện đúng như lúc lưu, và không báo «đã đổi» khi chưa ai đổi gì. Bấm thẻ khác khi góc nhìn đang mở thì báo «đã đổi» như
  đổi một ô lọc. Góc nhìn không thêm trường dữ liệu nào.
- AC-7: Given khổ 1440, When mở lần lượt bốn thẻ, cột trái mở và gập, chưa kéo cột nào, Then từ Căn tới Về tay nằm trọn trong khung nhìn đầu
  ở cả tám lượt, với tên dự án dài nhất của bộ mẫu. Trang không cuộn ngang ngoài lưới; cột thứ hai không có số đếm nào.
- AC-8 (theo Hỏi-2): Given khổ 1024 và 1440, ca ngắn nhất và ca rộng nhất của hàng BH-4 (có và không có hồ sơ mở bên cạnh), When mở trang, Then mọi
  công cụ vẫn trên đúng một dòng: loại hình, trạng thái, rồi nhóm Góc nhìn, Hiển thị, Toàn màn hình. Đủ chỗ thì bốn thẻ bày ra; không đủ
  thì gọn thành một nút ghi loại đang chọn, mở ra danh sách bốn dòng. Chữ không đè nhau, không cắt mất tên loại trong danh sách.
- AC-9: Given điện thoại 360, 414 và bàn phím ở 1440, When chọn loại hình, Then điện thoại có nút loại hình cạnh nút trạng thái trên một hàng,
  vùng chạm từ 44 px, chọn được cả bốn; ô Loại hình trong ngăn Lọc là cùng trạng thái. Bằng bàn phím tới được, đi được, chọn được, và
  sau khi chọn tiêu điểm ở lại đúng thẻ vừa chọn. Trình đọc màn hình đọc được loại nào đang chọn. Sáng và tối, axe không có lỗi nặng mới.
- AC-10 (cross-layer): Given đang ở thẻ Nhà phố, When đổi Loại hình của một căn sang Biệt thự rồi Hoàn tác, hay lọc sẵn Tầng 10 tới 20 rồi vào thẻ,
  Then căn rời bảng rồi trở lại như khi lọc cột hôm nay; lọc Tầng vẫn áp và dải vẫn nói rõ dù cột đang ẩn, bỏ chip là ra lại căn. Thẻ
  không có căn nào thì hiện câu «không khớp» của lưới với lối bỏ lọc, không hiện câu của bảng trống.
- AC-11: Given lưới Liên hệ, lưới Đã gửi, nút trạng thái và các hành vi cũ của Bảng hàng, When hàng này xong, Then y như trước. Bài cũ xanh; mỗi
  kỳ vọng cũ phải đổi có tên trước ở Notes, ngoài danh sách ấy thì đỏ.

## Coverage

Quét theo khuôn entity-feature: loại hình × chỗ đổi lọc × việc người làm. Đối chiếu với bản thử 16/12 (`trial-columns.ts`).

- Trục loại hình: căn hộ · nhà phố · biệt thự · đất · chưa rõ [thước CE: bốn giá trị `PROPERTY_SUB_TYPES` cộng không có] → AC-1, AC-2.
- Trục trạng thái lọc: không · một trong ba · chỉ Đất · từ hai loại · mã lạ → AC-2, AC-3.
- Trục cửa đổi lọc: thẻ · ô lọc cột · bỏ chip · «Xoá tất cả» · địa chỉ · góc nhìn · ngăn Lọc điện thoại [thước CE: các chỗ gọi
  `filtersWithStatus` và `clearAll` hôm nay] → AC-2, AC-3, AC-5, AC-6, AC-9.
- Trục bộ cột: theo thẻ · người dùng tự đổi · góc nhìn đã lưu · đang tích dở ở ô lọc → AC-4, AC-5, AC-6.
- Trục khổ: 360 · 414 · 1024 · 1440 × cột trái mở, gập × hồ sơ mở bên cạnh → AC-7, AC-8, AC-9.
- Trục đổi dữ liệu khi đang ở thẻ: đổi loại hình · hoàn tác · thẻ rỗng · lọc trên cột ẩn → AC-10.

Ngoài vùng quét, có tên: nhiều góc nhìn chồng nhau, và chép ô ra ngoài; cả hai theo lưới như hôm nay.

## Vai × Màn

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| inventory | được — bấm thẻ, xem bộ cột (AC-1…10) | được — như Đầu chủ | được — như Đầu chủ | được — như Đầu chủ |

## Đường đo

- Thước: bấm thẻ ra đúng căn của loại, căn chưa rõ vẫn ở Tất cả · số từ: E1 · bảo đảm bởi: AC-1
- Thước: thẻ và ô lọc cột là một trạng thái · số từ: E2 · bảo đảm bởi: AC-2
- Thước: mở lại đúng từ đường dẫn · số từ: E3 · bảo đảm bởi: AC-3
- Thước: bộ cột đổi theo thẻ, đọc bộ trường đã khai · số từ: E4 · bảo đảm bởi: AC-4, AC-5
- Thước: góc nhìn đã lưu vẫn mở được · số từ: E5 · bảo đảm bởi: AC-6
- Thước: ở 1440 Về tay trong khung nhìn đầu ở mọi thẻ · số từ: E6 · bảo đảm bởi: AC-7
- Thước: điện thoại chọn được loại hình · số từ: E7 · bảo đảm bởi: AC-9
- Thước: không thêm số đếm ở cột thứ hai · số từ: E6 · bảo đảm bởi: AC-7

## Out of scope

- Bốn cột thấp tầng của bản thử và các cột đất, mặt tiền (theo Hỏi-1): thành cột là một hàng riêng.
- Cột Đường: mục chờ BHH1.
- Thẻ cho Đất, và cách ghi đất: hàng `DTH6`. Căn đất nằm ở Tất cả, lọc riêng được bằng ô lọc cột.
- Mỗi sàn đổi chữ của loại hình: hàng `DT-14`. Thẻ đọc cùng bảng chữ nên sẽ đổi theo.
- Tự ẩn cột Dự án, Phân khu theo nơi đang chọn (có trong bản thử, chưa ai chốt).
- Điền sẵn loại hình khi thêm căn ở cuối bảng trong lúc đang ở một thẻ.
- Nhớ bộ cột của từng thẻ sau khi tải lại trang.

## Notes

- Lời đã ký phải đổi: hàng BH-4 (`bang-hang-mot-dong-cong-cu`, AC-1) nói «nút trạng thái ở đầu dòng». Hàng này đặt loại hình trước
  trạng thái, như bản thử. Mọi điều khác của AC-1 ấy giữ nguyên, nhất là «đúng một dòng».
- Kỳ vọng cũ sẽ đổi, đã đọc trong mã, chưa chạy: `tests/e2e/bang-hang-mot-dong-cong-cu.spec.ts` (câu «status button is at …, wanted
  first» thành «ngay sau loại hình»). Danh sách đủ chốt ở bước lập kế hoạch bằng một lượt quét; thêm tệp nào thì báo giám sát trước.
- Giới hạn đã biết: bộ cột đầu tiên của thẻ thấp tầng chỉ bớt cột, chưa có cột riêng của nhà đất (Hỏi-1).
