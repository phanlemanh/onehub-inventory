---
schema_version: 1
feature: Đầu chủ chia Bảng hàng theo thẻ loại hình và mỗi thẻ hiện bộ cột hợp với loại ấy
slug: the-loai-hinh-bang-hang
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: [inventory]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-25
design_doc: _acceptance/the-loai-hinh-bang-hang/design.md
---

# Acceptance Contract: the-loai-hinh-bang-hang

## Context

Hàng BHH2 của lộ trình, đợt `bo-cuc-bang-hang`, dãy U, mốc 31/12. Đầu chủ giữ cả căn hộ lẫn nhà phố, biệt thự thì mọi loại nằm lẫn trong
một bảng, và cột chỉ có nghĩa với một loại (Tầng) để trống ở loại kia.

Hướng đã chốt: chủ kho 25/12 11:24 «Chốt hướng này», trên đề xuất ghi «giữ bảng; thẻ loại nhà ở đầu dòng công cụ»
(`docs/tri-thuc/raw/2026-12-25-the-bang-hang/loi-chu-kho.md`, `nhin-toan-canh.md`). Lời ấy chưa phải lời duyệt phạm vi của hàng này.

Hiện trạng trên `main` `7c6e063d9`:

- Cột Loại hình giữ mã chuẩn trong ô và lọc bằng danh sách (hàng 3i, `inventory-rows.ts`). Địa chỉ và góc nhìn mang mã ấy.
- Liền kề, shophouse đã quy về Nhà phố; song lập, tứ lập, đơn lập đã quy về Biệt thự, ở một chỗ (`src/modules/catalog/low-rise.ts`).
  Hàng này đọc mã có sẵn, nên không phải chờ quyết định 0098 (PR #386).
- Bộ trường theo loại hình khai ở `ontology/entities/Unit.yaml`, sinh ra `UNIT_FIELD_SETS`. Trong năm cột đọc từ Căn (Diện tích,
  Phòng ngủ, Loại hình, Tầng, Hướng), nhà thấp tầng chỉ không có Tầng.
- Nút trạng thái (hàng BH-4) là một lối nhìn khác của ô lọc cột Trạng thái. Hàng này làm cùng cách cho Loại hình.

Không migration, không truy vấn mới, không cửa ghi mới, không đổi `ontology/`. Luật sản phẩm SP-1, SP-3, SP-4 không chạm.

Từ dùng dưới đây. **Thẻ**: một trong Tất cả, Căn hộ, Nhà phố, Biệt thự. **Chỗ trống**: bề rộng còn lại ở bên trái dòng công cụ, trước nhóm
Góc nhìn, Hiển thị, Toàn màn hình. Căn A là căn hộ; N nhà phố, gồm liền kề và shophouse; B biệt thự, gồm song lập, tứ lập, đơn lập; D đất;
C chưa rõ loại hình. Cách xếp N và B theo luật loại hình nhà chủ kho chốt 23/12 (quyết định 0098, PR #386, chưa vào `main`); duyệt phạm vi
này là xác nhận cách xếp ấy cho thẻ. Câu «theo Hỏi-n» ghi lối máy khuyên; chủ kho trả khác thì đổi câu ấy trước khi dựng.

## Criteria

- AC-1: Given Bảng hàng có đủ A, N, B, D, C, mở ở 1440, When trang vẽ xong, Then đầu dòng công cụ có bốn thẻ theo thứ tự Tất cả, Căn hộ, Nhà phố, Biệt
  thự, và Tất cả đang sáng. Căn hộ chỉ ra A, Nhà phố chỉ ra N, Biệt thự chỉ ra B, Tất cả ra đủ, có cả D và C. Tên ba loại lấy từ cùng bảng chữ với cột
  Loại hình. Mỗi thẻ ghi số căn sẽ thấy khi bấm nó (theo Hỏi-3), dưới nơi, trạng thái và các ô lọc khác đang chọn; bấm rồi thì chân bảng ra đúng số
  ấy. Thẻ không ẩn theo dữ liệu: loại chưa có căn nào vẫn có thẻ, ghi 0 và bấm được.
- AC-2: Given thẻ và ô lọc cột Loại hình, When đổi loại hình từ bất kỳ cửa nào (thẻ, ô lọc cột, bỏ chip, «Xoá tất cả», «Tất cả hàng», địa chỉ, góc
  nhìn, ngăn Lọc của điện thoại), Then mọi chỗ khác nói đúng điều ấy, vì chỉ có một trạng thái lọc: không lọc thì Tất cả sáng; lọc đúng một trong ba
  loại thì thẻ ấy sáng và dải «Đang lọc» không lặp lại, trừ lúc phần loại hình nhường chỗ (AC-7); chỉ Đất, hay từ hai loại, thì không thẻ nào sáng và
  chip Loại hình ở dải. Bấm thẻ chỉ đổi loại hình: nơi đang chọn, trạng thái, ô lọc khác, cách sắp, cách nhóm và hồ sơ đang mở giữ nguyên; chữ đang gõ
  dở trong hồ sơ còn nguyên, kể cả khi căn ấy vừa rời bảng. Đang sửa một ô ngay trên bảng mà bấm thẻ: giá trị dùng được thì lưu rồi bảng đổi; giá trị
  chưa hiểu được, hay còn phải hỏi lại, thì bảng chưa đổi, ô ấy ở nguyên chỗ với lời báo của nó, trả lời xong bấm lại là đổi.
- AC-3 (cross-layer): Given đang ở thẻ Nhà phố của một phân khu, When tải lại, mở địa chỉ ấy ở cửa sổ khác, hay phải đăng nhập giữa chừng, Then thẻ,
  bộ cột và các căn đúng ngay lần vẽ đầu. Địa chỉ dùng lại chữ lọc của cột Loại hình, mang mã chuẩn, không mang chữ hiển thị, không thêm từ mới. Mã lạ
  thì Tất cả sáng và dải nói bộ lọc ấy không áp được.
- AC-4 (theo Hỏi-1): Given bốn thẻ, chưa ai đổi cột, When mở từng thẻ, Then Tất cả hiện đúng các cột hôm nay; Căn hộ bớt Loại hình; Nhà phố và Biệt
  thự bớt Loại hình và Tầng. Tầng ẩn vì bộ trường của loại ấy không có Tầng, đọc từ `UNIT_FIELD_SETS`, không chép danh sách riêng. Cột còn lại giữ
  nguyên thứ tự; không thẻ nào thêm cột; cột riêng của sàn không tự ẩn.
- AC-5: Given một thẻ đang sáng, When tích hay bỏ tích cột trong «Hiển thị», Then cột người dùng tắt thì tắt ở mọi thẻ; cột do thẻ ẩn vẫn có trong
  «Hiển thị», bật lại ở thẻ nào thì hiện ở thẻ ấy. Đi thẻ khác rồi về, các thay đổi ấy còn nguyên; tải lại trang hay bấm «Tất cả hàng» thì về ban đầu,
  như hôm nay. Tích một loại ở ô lọc cột Loại hình thì thẻ sáng theo nhưng không cột nào biến mất dưới tay: cột chỉ đổi khi bấm thẻ (kể cả thẻ đang
  sáng), khi mở trang, và khi lọc loại hình về không.
- AC-6 (cross-layer): Given một góc nhìn lưu trước hàng này (đang lọc Nhà phố, còn cột Tầng) và một góc nhìn lưu ở thẻ Nhà phố sau hàng này, When mở
  từng góc nhìn, Then thẻ sáng theo bộ lọc của nó, cột hiện đúng như lúc lưu, và không báo «đã đổi» khi chưa ai đổi gì. Bấm thẻ khác thì báo «đã đổi»;
  bấm về thẻ cũ thì hết báo. Bản ghi góc nhìn không thêm trường nào.
- AC-7 (theo Hỏi-3, Hỏi-4): Given khổ 1024 và 1440, cột trái mở và gập, hồ sơ đóng, nổi và ghim, góc nhìn nguyên và đã đổi (thêm hai nút lưu), lọc không,
  một và hai loại hình, When mở trang, Then dòng công cụ vẫn đúng một dòng, loại hình đứng trước trạng thái, không nút nào đè nhau hay cắt chữ nhiều hơn
  hôm nay. Thẻ đổi dạng theo chỗ trống: từ 576 px là bốn thẻ có số; từ 408 px bốn thẻ không số; từ 240 px một nút; hẹp hơn thì nút trạng thái đứng một
  mình như hôm nay. Đang lọc loại nào thì trang luôn nói tên loại ấy: ở thẻ, ở nút, hay ở chip của dải; chỉ chữ «Nhiều loại hình» được cắt gọn, khi chỗ
  trống dưới 276 px. Dạng đổi lúc tiêu điểm đang ở đó thì tiêu điểm theo sang nút, hay sang chip loại hình khi phần ấy nhường chỗ. Ở 1440, cả bốn thẻ,
  cột trái mở và gập, không có hồ sơ mở: từ Căn tới Về tay nằm trọn trong khung nhìn đầu. Ca hôm nay đã đè nhau sẵn có tên ở Notes, chỉ đòi không tệ
  hơn.
- AC-8 (theo Hỏi-4): Given điện thoại 360 và 414, và bàn phím ở 1440, When chọn loại hình, Then điện thoại có một nút «Loại hình» trước nút trạng thái
  trên cùng một hàng, vùng chạm từ 44 px; danh sách có «Mọi loại hình» rồi từng loại kèm số căn; các hàng công cụ khác và số căn thấy trọn ở màn đầu
  như hôm nay. Bằng phím: Tab tới được, mũi tên đi giữa các thẻ, Enter hay phím cách chọn, tiêu điểm ở lại thẻ vừa chọn. Trình đọc màn hình đọc được
  tên nhóm «Loại hình», thẻ nào đang chọn, và số căn khi thẻ có ghi. axe sáng và tối không có lỗi mới.
- AC-9 (cross-layer): Given đang ở thẻ Nhà phố, When đổi Loại hình của một căn sang Biệt thự, trong hồ sơ của căn hay trong ô khi đã bật lại cột ấy,
  Then căn rời bảng, số trên hai thẻ đổi theo, tải lại vẫn đúng; sửa trong ô rồi Hoàn tác thì căn trở lại. Given đang lọc Tầng 10 tới 20, When bấm Nhà
  phố, Then lọc Tầng vẫn áp và chip Tầng vẫn ở dải dù cột đã ẩn; bỏ chip thì ra lại nhà phố. Thẻ không có căn nào thì hiện câu «Không có dòng nào
  khớp» với lối bỏ lọc, không hiện câu của bảng trống.
- AC-10: Given Liên hệ, Đã gửi, Căn chờ khớp, các danh sách trong Cài đặt và mọi hành vi cũ của Bảng hàng, When hàng này xong, Then y như trước. Bài
  cũ xanh, số phép so không giảm; dòng nào của bài cũ phải đổi thì nguyên văn đã ghi trước ở `rang/cau-doi.json` (bảng ở Notes), đổi ngoài danh sách
  ấy là đỏ.

## Màn cùng khối

Khối đổi: dòng công cụ của khung bảng chung (`data-region.tsx`). Hai khai báo đều tuỳ chọn; bảng không khai thì vẽ như cũ.

| Nơi dùng cùng khối | Đổi theo? | Lý do |
| --- | --- | --- |
| Bảng hàng trên máy tính | đổi | nơi duy nhất khai loại hình |
| Bảng hàng trên điện thoại | đổi | một nút cạnh nút trạng thái; hàng công cụ và thẻ căn giữ nguyên |
| Liên hệ, Đã gửi | giữ | không khai; bên trái dòng công cụ là việc của hàng sau, chưa có lời duyệt |
| Căn chờ khớp | giữ | nút lọc theo tình trạng là việc của hàng NQ-C |
| Từ điển giá trị, Trường riêng, Mẫu nhập, Dự án chờ khớp, Nhãn riêng | giữ | sẽ đổi sang danh sách ở hàng sau |

## Coverage

Quét theo khuôn entity-feature: loại hình × cửa đổi lọc × bộ cột × khổ. Đối chiếu với bản thử 16/12 và 60 ca đo trên bản đang chạy (`design.md` §3).

- Trục loại hình: căn hộ · nhà phố · biệt thự · đất · chưa rõ [thước CE: bốn mã `PROPERTY_SUB_TYPES` cộng không có] → AC-1, AC-2.
- Trục trạng thái lọc: không · một trong ba · chỉ Đất · từ hai loại · mã lạ → AC-2, AC-3.
- Trục cửa đổi lọc: thẻ · ô lọc cột · bỏ chip · «Xoá tất cả» · «Tất cả hàng» · địa chỉ · góc nhìn · ngăn Lọc điện thoại [thước CE: mọi chỗ gọi
  `filtersWithStatus`, `clearAll`, `withoutPlace` và bộ đọc địa chỉ hôm nay] → AC-2, AC-3, AC-5, AC-6, AC-8.
- Trục bộ cột: thẻ ẩn · người dùng ẩn · bật lại cột thẻ ẩn · góc nhìn đã lưu · đang tích dở ở ô lọc → AC-4, AC-5, AC-6.
- Trục khổ: 360 · 414 · 1024 · 1440 × cột trái mở, gập × hồ sơ đóng, nổi, ghim × góc nhìn nguyên, đã đổi × lọc không, một, hai loại → AC-7, AC-8.
- Trục thứ đang mở khi bấm thẻ: không có gì · hồ sơ đang xem · hồ sơ đang gõ dở · căn đang mở vừa rời bảng · ô đang sửa trên bảng (dùng được, chưa hiểu
  được, còn hỏi lại) → AC-2.
- Trục dữ liệu đổi khi đang ở thẻ: đổi loại hình · hoàn tác · thẻ rỗng · lọc trên cột đang ẩn → AC-9.

Ngoài vùng quét, có tên: chép ô ra ngoài và chọn nhiều dòng (theo lưới như hôm nay); khổ 768 (đo rồi, theo cùng luật chỗ trống, không ghim).

## Vai × Màn

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| inventory | được — bấm thẻ, đổi cột, lưu góc nhìn (AC-1…9) | được — như Đầu chủ | được — như Đầu chủ | được — như Đầu chủ |

## Đường đo

- Thước: bấm thẻ ra đúng căn của loại, căn chưa rõ vẫn ở Tất cả · số từ: E1 · bảo đảm bởi: AC-1
- Thước: thẻ và ô lọc cột là một trạng thái · số từ: E1b · bảo đảm bởi: AC-2
- Thước: mở lại đúng từ đường dẫn · số từ: E2c, E3c · bảo đảm bởi: AC-3
- Thước: bộ cột đổi theo thẻ, đọc bộ trường đã khai · số từ: E1c, E1d · bảo đảm bởi: AC-4, AC-5
- Thước: góc nhìn đã lưu vẫn mở được · số từ: E1e, E3 · bảo đảm bởi: AC-6
- Thước: ở 1440 Về tay trong khung nhìn đầu ở mọi thẻ khi chưa mở hồ sơ, dòng công cụ luôn một dòng · số từ: E2, E3d · bảo đảm bởi: AC-7
- Thước: điện thoại chọn được loại hình · số từ: E2b · bảo đảm bởi: AC-8
- Thước: không thêm số đếm ở cột thứ hai · số từ: E2 · bảo đảm bởi: AC-7

## Out of scope

- Cột riêng của nhà đất: Diện tích đất, Mặt tiền, Số tầng, và bốn cột thấp tầng của bản thử 16/12 (theo Hỏi-1).
- Sàn tự đổi tên bốn loại, và tách nhà liền kề, song lập… thành thẻ riêng (theo Hỏi-2). Cả hai chưa có hàng nào trên lộ trình. Thẻ đọc cùng bảng chữ với
  cột Loại hình, nên khi sàn đổi được tên thì thẻ đổi theo.
- Thẻ cho Đất: hàng `DTH3`. Căn đất nằm ở Tất cả, lọc riêng được bằng ô lọc cột và danh sách của nút.
- Điện thoại: bốn thẻ thay cho một nút, gộp ba nút chỉ có hình, thẻ căn ngắn lại (theo Hỏi-4; hàng sau, chưa có mốc).
- Cột Đường: chờ hàng BHH1.
- Tự ẩn cột Dự án, Phân khu theo nơi đang chọn (có trong bản thử, chưa ai chốt).
- Điền sẵn loại hình khi thêm căn ở cuối bảng trong lúc đang ở một thẻ. Căn mới chưa rõ loại hình thì hiện ở Tất cả.
- Nhớ cột người dùng đã đổi sau khi tải lại trang: lối giữ lâu là góc nhìn đã lưu, như hôm nay.

## Notes

**Lời đã ký và luật chủ kho bị chạm.** Chữ mới đề nghị cho `design/behaviors.md` ở `design.md` §6.

| Lời hôm nay | Ở đâu | Hàng này đổi gì |
| --- | --- | --- |
| «nút trạng thái ở đầu dòng» | hàng BH-4 `bang-hang-mot-dong-cong-cu`, AC-1 | loại hình đứng đầu, trạng thái ngay sau. «Đúng một dòng» và «Về tay trong khung nhìn đầu» giữ nguyên |
| lọc nhanh «dùng cùng một nút ở đầu dòng» | hàng BH-7 `luoi-mot-kieu-dong-cong-cu`, AC-1; `behaviors.md` «Lọc nhanh trên dòng công cụ» | đủ chỗ thì bày thành bốn thẻ; dạng một nút theo đúng luật cũ |
| «60 dòng» chỉ ở chân bảng trên máy tính | chủ kho 27/11 «Duyệt cả bốn nhóm», D1 | chân bảng giữ nguyên; thẻ ghi thêm số căn của từng loại (Hỏi-3) |
| hồ sơ mở cạnh lưới thì nút chỉ còn hình, trừ nút trạng thái | `behaviors.md` «Mở hồ sơ cạnh bảng»; chủ kho 19/12 «Đạt» | phần loại hình cũng giữ chữ, cùng lý do; chật quá thì nó nhường, nút trạng thái giữ nguyên lời đã duyệt (Hỏi-4) |
| «Xoá tất cả» giữ cột ẩn | `behaviors.md` «Lọc từng cột» | cột người dùng ẩn vẫn giữ; cột do thẻ ẩn thì hiện lại, vì đã về Tất cả |

**Bài cũ phải đổi.** Đọc hết 56 tệp bài cũ có mở Bảng hàng rồi đọc nút, thẻ hay dòng công cụ (chưa chạy). Bảy chỗ phải đổi, hai tệp chỉ thêm; nguyên văn
từng dòng cũ và dòng mới ở `rang/cau-doi.json`. Mọi câu đòi khác giữ nguyên: đúng một dòng, đúng thứ tự, nút lạ là đỏ. Phần loại hình có câu đòi riêng
ở E2 và E3d.

| Tệp | Dòng | Đổi gì |
| --- | --- | --- |
| `tests/e2e/bang-hang-mot-dong-cong-cu.spec.ts` | 83 | gom nút của dòng công cụ, trừ nút của phần loại hình |
| `tests/e2e/luoi-mot-kieu-buoc.ts` | 136 | như trên |
| `tests/e2e/khung-luoi-nut.spec.ts` | 460, 494 | như trên |
| `tests/e2e/khung-luoi-3.spec.ts` | 389 | như trên |
| `tests/e2e/can-cu-tra-gia.spec.ts` | 85 | đếm thẻ trong hồ sơ, thay vì trên cả trang |
| `tests/e2e/ghi-cuoc-goi.spec.ts` | 105 | như trên |
| `tests/bang-hang-du-cot.test.tsx` | 517 | **thêm sau Cổng Phạm vi**, máy sót ở bước thiết kế: chữ mới của loại hình đọc ở thẻ đang sáng, thay cho dải lọc |
| `tests/e2e/nut-cho-ban-do.ts`, `tests/may-giu-nut-ban-do.test.ts` | chỉ thêm | một chỗ cho phần loại hình trong danh sách nút |
| `tests/don-mot-kieu/declared.ts` | chỉ thêm | **thêm sau Cổng Phạm vi**, khi ghép lên NQ-C: một dòng nói nút gọn «Loại hình» là gì |

**Vùng tệp và thứ tự.** Tệp mới: `src/modules/listings/ui/type-scope.ts`, `type-tabs.tsx`. Tệp sửa: `inventory-grid.tsx`, `inventory-rows.ts` (dòng mẫu
chỉ có ở bản phát triển), `src/components/candidate/data-region.tsx`, `design/behaviors.md`, `design/decisions.yaml`, `design/release-notes.md`,
`design/screens/inventory.yaml`, và các bài ở bảng trên. #438 (NQ-B) đang giữ bốn tệp trong số đó. Theo giám sát, chủ kho đã cho viết chồng lên nhánh
của hàng trước từ 24/12 («Chốt 31/12»), nên có lời duyệt phạm vi là **viết mã ngay trên bản r5 của NQ-B** (`03a43d565`, ref
`refs/tam/nqb-r5`, 17:07 ngày 25/12), kể cả `data-region.tsx`. **Chấm và đẩy thì chỉ sau khi #438 vào `main`.** #438 không chạm bài cũ nào ở bảng
trên. Hàng này không chạm tệp nào của NQ-C: `status-menu.tsx`, `status-strip.tsx` giữ nguyên.

r5 đã gồm cả tám tệp NQ-B báo sẽ sửa thêm (hồ sơ căn, Liên hệ, khung hộp) và không chạm dòng nào của hàng này. So với bản r4 (`348bd75e4`, nhánh sẽ bị
gỡ) nó chỉ đổi ba tệp mã: ô tên ở Liên hệ, ô của lớp riêng sàn, tấm giá trên điện thoại. Số đo lấy trên r4, phần ô đang sửa và phần giữ chữ lấy lại
trên r5, đều ra y như cũ (`design.md` §5, §7), nên không còn phần nào phải chờ. Việc chia làm hai đợt:

| Lúc nào | Phần |
| --- | --- |
| ngay sau lời duyệt, trên `03a43d565` | mọi tệp mã ở trên, kể cả `data-region.tsx`; ba tệp chữ trong `design/`; bài đơn vị; các dòng bài cũ của `rang/cau-doi.json`; mọi ca của E1 tới E4b |
| sau khi #438 vào `main` | đo nền; **chạy khô `s4-args`** bằng lượt của dãy U, bắt buộc trước vòng 1 (chưa chạy lần nào: chiều 25/12 dãy khác giữ khoá chấm); vòng chấm; đẩy |

**Nền từ 26/12.** Nhánh dựng lại trên bản gom của NQ-B `b439c0d33` (ref `nhap/nqb-gom-2612`), theo giám sát. Tiêu chí không đổi. Khác với bản trên r5:

- Khoá lưới của trang nay ở `grid-visit.tsx`. Bộ lọc loại hình đi bằng `filter=`, không phải từ mở lưới, và không lối nào trong app chỉ mở `filter=`, nên
  `OPENING_WORDS` không thêm gì.
- Góc nhìn bị xoá lúc đang mở thì bảng đứng yên. Ghép nguyên xi thì lựa chọn cột của người dùng mất ở đúng cảnh ấy; đã sửa ở `inventory-grid.tsx`, bài ở E1e.
- E1 thêm một tệp bài trên cả trang thật, `tests/the-loai-hinh-bang-hang-trang.test.tsx`.
- NQ-B đã sửa `record-panel.tsx` và `cell-editor.tsx` sau r5, nên phần giữ chữ (E2d) và các ca có hồ sơ (E2, E3d) phải chạy lại trên nền này trước vòng 1.

**Nền từ 27/12.** Dựng trên đỉnh NQ-C đã ký (#452, đã có `main` với #438), mốc ở `rang/goc.txt`. Chấm trước khi NQ-C vào `main` theo lời chủ
kho 26/12 «Cho chấm và đẩy trước»; thứ tự gộp: NQ-C, rồi hàng này. `design/decisions.yaml` có một xung đột chữ, giữ cả hai mục. Nút gọn
`type-menu` khai một dòng trong `tests/don-mot-kieu/declared.ts`, như nút trạng thái: khối chung `state-menu.tsx` viết cứng tên nút `status-menu`, sửa
khối ấy là đụng mã NQ-C đã chấm. Cho khối nhận tên nút rồi bỏ cả hai dòng khai là việc sau 31/12.

**Giờ máy.** Bảy hàng gần giống mất 2,7 tới 58,6 giờ từ lúc duyệt phạm vi tới vòng chấm đạt, ở giữa là 18,7. Ước cho hàng này: 10 tới 20 giờ tính từ
lời duyệt, hay khoảng 5 tới 13 giờ tính từ lúc NQ-B vào `main`; số sau là ước chia ra, không có số đo. Cả hai dừng ở vòng chấm đạt, chưa gồm chờ ký,
CI và gộp. Số 14 tới 23 giờ trong đề xuất sáng 25/12 đếm cả phần soạn hồ sơ; số 5 tới 7 của dãy U chỉ đếm tới lúc xong mã. Chọn thêm ba cột nhà đất ở
Hỏi-1 thì cộng cỡ 50 giờ nữa; giám sát tính là không kịp 31/12.

**Giới hạn đã biết.**

- Ở 1440, cột Loại hình và Tầng đã nằm ngoài khung nhìn đầu, nên ẩn chúng chỉ thấy khi cuộn ngang (bớt 276 px ở hai thẻ nhà đất, 160 px ở Căn
  hộ) hay trên màn rộng: ở 1920, Nhà phố thấy thêm được cột Hướng.
- Góc nhìn cũ đang lọc Nhà phố vẫn hiện cột Tầng trống cho tới khi người dùng lưu lại (AC-6: góc nhìn thắng).
- Đang mở một góc nhìn mà bấm thẻ thì hai nút lưu hiện ra, chỗ trống hẹp lại: ở 1440, cột trái
  mở, số trên thẻ ẩn đi; ở 1024 bốn thẻ gọn thành một nút.
- Đang gõ dở trong hồ sơ mà đổi **nút trạng thái** thì vẫn mất chữ như hôm nay. Việc ấy là hàng riêng NQ-E, đã ghi vào lộ trình trên nhánh của #438.
  Bấm thẻ loại hình thì không mất: AC-2.
- Hỏng sẵn từ trước, không sửa ở đây: đang lọc cả trạng thái lẫn một cột khác mà bấm «Tất cả hàng» thì lọc kia bỏ đi còn trạng thái ở lại (3 trên 3
  lần thử 25/12). Có thẻ thì cặp lọc ấy sẽ hay gặp hơn. Giám sát ghi vào danh sách việc sau mốc.
- Hỏng sẵn từ trước, không sửa ở đây: đang sửa ô giá trên bảng mà giá trị chưa hiểu được hay còn phải hỏi lại, rồi lọc ở **ô lọc đầu cột** cho dòng ấy
  rời bảng, thì khung sửa trôi lên góc trái trên của màn; câu «đổi chứ?» ở đó không nói căn nào, mà bấm «Đổi giá» vẫn lưu. Đo 25/12 trên
  `main` (`2493d1062`), 3 trên 3 lượt. Bấm thẻ loại hình không đi vào cảnh này: AC-2. Giám sát xếp lỗi ấy vào hàng sửa phím trên lưới của dãy K, sau NQ-B.
- Hỏng sẵn từ trước, không sửa ở đây: ở 1024, cột trái mở, hồ sơ mở và góc nhìn đã đổi thì dòng công cụ đè nhau (thiếu khoảng 70 px). Đo bằng
  hai nút lưu dựng tay, vì ca này cần cơ sở dữ liệu. Giám sát ghi vào danh sách việc sau mốc.
  Đo lại 25/12 với hai nút lưu thật: dòng còn gãy làm hai, có hay không có phần loại hình cũng vậy. E2 và E3d chỉ miễn đúng chỗ đứng này;
  nơi khác gãy hay đè nhau là đỏ.
- Trên máy tính, bấm đúp một thẻ loại hình có thể chọn nhầm loại bên cạnh; bấm lại là đúng. Chủ kho 27/12: sửa sau 31/12.
  Đo 26/12 ở khổ 1440 trên `f0564d494`: 12 trên 12 lượt bấm giữa hoặc bên phải thẻ, 0 trên 6 lượt bấm bên trái. Chưa đo trên bản chấm: quy tắc cú
  bấm thứ hai (`second-press.ts`) đã đổi từ sau bản đo ấy. Chưa lượt thử nào ghi đè góc nhìn đã lưu.
- Bài `tests/e2e/ket-ban.spec.ts:1102` (hàng ZL-4) đỏ một lần, khổ 414, trong lượt `make e2e` thử ngày 27/12 ở M6-01 lúc tải máy 33; 2.973 ca khác
  đạt. Trong vòng chấm một, ca ấy và cả `make e2e` đều đạt. Lỗi của bài, không phải của sản phẩm: bước giữ đồng hồ đặt đồng hồ của trang về 5 giây dù
  trang đã sống lâu hơn (vết lần đỏ: khoảng 8,7 giây), nên cú bấm bị coi là quá sớm. Đo hai chiều trên đúng ca ấy: trang tải nhanh đạt 3 trên 3; trang
  tải chậm 6 giây đỏ đúng câu 3 trên 3; cũng chậm thế mà cộng tuổi trang vào đồng hồ thì đạt 3 trên 3. Hàng này không chạm tệp ấy; dãy Z sửa ở hàng
  của mình. Số đo: `evidence/ket-ban-1102.txt`.
- Bài E3b ẩn nút «N» của Next trước khi bấm «Lưu» ở hồ sơ căn. Nút ấy chỉ có ở bản phát triển, đứng góc phải dưới và đè lên «Lưu» khi hồ sơ mở nổi ở 1440; người dùng không bao giờ gặp. Các bài `thue-phi`, `dong-hop-xoa` và `lich-su-muc-thue-phi` cũng làm vậy.
- Ngoài-1 (máy định tuyến 2026-12-27, đề xuất S4 known-limits): Hôm nay người dùng chưa thấy khác biệt rõ, nhưng nút loại hình và nút trạng thái nằm cạnh nhau được làm riêng. Sau này sửa một bên mà quên bên kia thì hai nút có thể đếm hoặc ghi số không giống nhau. — `src/modules/listings/ui/type-scope.ts`
- Ngoài-2 (máy định tuyến 2026-12-27, đề xuất S4 known-limits): Người dùng vẫn thấy đúng chữ «Tất cả». Chỉ là khi muốn đổi cách gọi thì phải sửa thêm một chỗ, dễ bị sót. — `src/modules/listings/ui/type-scope.ts`
- Ngoài-3 (máy định tuyến 2026-12-27, đề xuất S4 known-limits): Người dùng không thấy khác biệt nào. Phần mã của Bảng hàng dài quá mức quy ước nên lần sửa sau khó đọc và dễ sót hơn. — `src/modules/listings/ui/inventory-grid.tsx`
- Ngoài-4 (máy định tuyến 2026-12-27, đề xuất S4 known-limits): Nếu sau này nút bỏ lọc ở bảng không còn dòng khớp bị mất, bài kiểm tự động vẫn báo đạt. Khi đó người dùng có thể kẹt ở bảng trống mà không thấy lối thoát rõ ràng. — `tests/e2e-db/the-loai-hinh-bang-hang.spec.ts`
- Ngoài-5 (máy định tuyến 2026-12-27, đề xuất S4 known-limits): Nếu cột bên trái vô tình hiện thêm số đếm, bài kiểm tự động có thể không phát hiện. Người dùng sẽ thấy con số thừa mà không ai được báo trước. — `tests/e2e/the-loai-hinh-bang-hang.spec.ts`
- Ngoài-6 (máy định tuyến 2026-12-27, đề xuất S4 known-limits): Nếu tên trên bốn thẻ loại hình bị cắt cụt ở một khổ màn nào đó, bài kiểm tự động không nhận ra. Người dùng có thể không đọc trọn được mình đang lọc loại nào. — `tests/e2e/the-loai-hinh-bang-hang-buoc.ts`
- Ngoài-7 (máy định tuyến 2026-12-27, đề xuất S4 known-limits): Nếu lúc mở trang các cột chớp sai, hoặc khung sửa ô bị trôi, chưa chắc bài kiểm tự động bắt được. Người dùng có thể gặp mà không ai được báo trước. — `tests/e2e/the-loai-hinh-bang-hang.spec.ts`
- Ngoài-8 (máy định tuyến 2026-12-27, đề xuất S4 known-limits): Nếu sau này bấm thẻ loại hình lại bật lên một câu hỏi làm ngắt việc đang gõ, bài kiểm tự động có thể không nhận ra. — `tests/e2e/the-loai-hinh-bang-hang.spec.ts`
- Known limits — chọn ở Cổng Bằng chứng 2026-12-27:
  - Ngoài-1: quy tắc của nút loại hình và nút trạng thái viết ở hai nơi; sửa một bên mà quên bên kia thì hai nút có thể đếm hay ghi số khác nhau.
  - Ngoài-2: chữ «Tất cả» nằm trong tệp quy tắc; đổi cách gọi phải sửa thêm một chỗ.
  - Ngoài-3: tệp mã Bảng hàng dài quá mức quy ước, lần sửa sau khó soát hơn.
  - Ngoài-4: nút bỏ lọc ở bảng không còn dòng khớp mà mất thì bài của hàng này không báo; hai bài cũ của Bảng hàng đang canh nút ấy.
  - Ngoài-5: cột bên trái hiện thêm số thì phép của hàng này có thể không báo; hai bài cũ của cột trái đang canh việc ấy.
  - Ngoài-6: tên trên bốn thẻ bị cắt ở một khổ màn nào đó thì bài kiểm không nhận ra.
  - Ngoài-7: cột chớp sai lúc mở trang, hay khung sửa ô bị trôi, thì chưa chắc bài kiểm bắt được.
  - Ngoài-8: sau này bấm thẻ lại bật lên câu hỏi làm ngắt việc đang gõ thì bài kiểm có thể không nhận ra.
