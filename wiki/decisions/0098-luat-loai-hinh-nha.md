---
type: decision
title: Loại hình nhà lấy RESO làm chuẩn, tên Việt Nam ở tầng dưới, chữ hiển thị do sàn đặt
links:
  [
    ontology/entities/Unit.yaml,
    ontology/entities/Listing.yaml,
    ontology/labels.yaml,
    wiki/entities/unit.md,
    wiki/entities/listing.md,
    wiki/decisions/0008-domain-seed-and-reso.md,
    wiki/decisions/0076-thap-tang-vao-mvp.md,
    wiki/decisions/0097-luat-xep-cap-du-an.md,
    docs/plan/lo-trinh.json,
  ]
sources:
  [
    "user, 2026-12-23 07:52 (phiên hỏi đáp: yêu cầu rà loại hình nhà, «giữ RESO là chuẩn»)",
    "user, 2026-12-23 08:45 (cùng phiên: «Chốt», trả lời câu chốt luật loại hình năm câu)",
    "user, 2026-12-23 09:30 (cùng phiên: «Đưa bốn luật này vào lộ trình»)",
    "user, 2026-12-23 11:05 (cùng phiên: «Làm cả năm», trả lời thẻ Cổng Đáng năm hàng của bốn luật)",
    "https://dd.reso.org/DD2.1/lookups/PropertySubType/",
    "https://dd.reso.org/DD2.1/lookups/PropertySubType/Unimproved%20Land/",
    "https://dd.reso.org/DD2.1/lookups/PropertyType/Land/",
    "https://dd.reso.org/DD2.1/lookups/CommonWalls/",
    "https://dd.reso.org/DD2.1/lookups/StructureType/",
  ]
---

# 0098 Loại hình nhà lấy RESO làm chuẩn, tên Việt Nam ở tầng dưới, chữ hiển thị do sàn đặt

## Status

Accepted, 2026-12-23, chỉ phần luật năm câu; cách dựng là đề xuất, chủ kho chưa quyết.

Lúc 08:41 phiên hỏi đáp trình luật năm câu và hỏi «Chốt luật loại hình năm câu ở trên, hay Sửa thêm?». Lúc 08:45 chủ
kho trả lời:

> «Chốt»

**Đã chốt:** năm câu ở mục «Luật». **Chưa chốt:** mục «Đề xuất cách dựng». `ontology/` và mã chưa đổi.

**Vào lộ trình:** lúc 09:30 chủ kho dặn «Đưa bốn luật này vào lộ trình». Câu 4 là hàng `DTH6`, câu 5 là hàng `DT-14`; officetel và condotel ở mục chờ `DTH8`. Lúc 11:05 chủ kho duyệt cả hai hàng ở Cổng Đáng, trong cùng thẻ với các hàng khác của bốn luật: «Làm cả năm». Cỡ và hạng vẫn là ước; chưa gắn mốc, chưa xếp thứ tự trong đợt, và phạm vi chi tiết chờ Cổng Phạm vi.

## Context

Lúc 07:52 chủ kho yêu cầu rà loại hình nhà:

> «giữ RESO là chuẩn, chỉ chấp nhận bổ sung thêm nếu đặc trưng riêng của thị trường Việt Nam mà RESO không có»

Cùng lời ấy, chủ kho muốn chữ hiển thị đặt được theo cách gọi của mỗi sàn, mỗi địa phương.

Rà xong thì khung hiện có đã theo RESO, trừ ô Đất. Kho này ghi mọi lô đất bằng `Unimproved Land`, mà RESO chỉ dành từ ấy cho đất thương mại
chưa xây. Quỹ hàng và VNRE cũng ghi như vậy.

## Decision

### Luật

1. **Loại chuẩn lấy đúng từ RESO**, không thêm gì vào danh sách ấy.
2. **Tên Việt Nam mà RESO không có thì nằm ở tầng dưới**, mỗi tên gắn với đúng một loại chuẩn. Ngày 10/12 chủ kho đã duyệt năm tên: liền kề,
   shophouse, song lập, tứ lập, đơn lập. Thêm officetel và condotel khi có sàn bán.
3. **Nhà phố hay biệt thự là do cách xây.** Sát nhau thành dãy là nhà phố; đứng riêng, ghép hai hay ghép bốn là nhóm biệt thự. Mặt phố hay
   trong ngõ không đổi loại, vì loại đường đã có ô riêng.
4. **Đất nhận bằng nhóm Đất của RESO**, bỏ tên con đang mượn sai.
5. **Chữ hiển thị do mỗi sàn đặt**, có gợi ý sẵn theo miền. Trang khách giữ chữ chung.

Đây là chữ đầy đủ gửi chủ kho lúc 08:29. Lúc 08:41 năm câu được trình lại ở bản rút gọn, cùng nghĩa.

### Bảng ánh xạ sang RESO

Cột «Phân biệt thêm bằng» là gợi ý khi cần nói rõ hơn loại chuẩn. Phần lớn các ô ấy kho này chưa có.

| Môi giới gọi                                       | Loại chuẩn                     | Phân biệt thêm bằng                   | RESO có từ riêng?                                   |
| -------------------------------------------------- | ------------------------------ | ------------------------------------- | --------------------------------------------------- |
| Căn hộ, nhà tập thể cũ, chung cư mini bán từng căn | `Condominium`                  |                                       | Có                                                  |
| Studio, penthouse                                  | `Condominium`                  | Kiểu căn (`UnitTypeType`)             | Có, là kiểu căn chứ không phải loại hình            |
| Căn thông tầng («duplex»)                          | `Condominium`                  | `Levels`: hai tầng                    | Có, nhưng không phải từ `Duplex`                    |
| Căn hộ dịch vụ trong toà một chủ, từ năm căn       | `Apartment`                    |                                       | Có. Kho này chưa có giá trị này                     |
| Officetel                                          | `Condominium`                  | Công trình `Office` hoặc `Mixed Use`  | Không. Thêm tên khi có sàn bán                      |
| Condotel                                           | `Condominium`                  | Công trình `Hotel/Motel`              | Không. Thêm tên khi có sàn bán                      |
| Nhà phố, nhà ống, nhà mặt phố, nhà trong ngõ       | `Townhouse`                    | Loại đường, đã có ô riêng             | Có                                                  |
| Liền kề                                            | `Townhouse`                    | Vách chung: từ hai vách, hoặc đầu dãy | Có. Vẫn giữ tên đã duyệt 10/12                      |
| Shophouse có đất riêng                             | `Townhouse`                    | Công trình `Mixed Use`                | Không. Tên đã duyệt 10/12                           |
| Đơn lập, nhà vườn, nhà cấp bốn đứng riêng          | `Single Family Residence`      | Không vách chung                      | Có. Vẫn giữ tên «đơn lập» đã duyệt 10/12            |
| Song lập                                           | `Single Family Residence`      | Một vách chung                        | Không, cho nửa căn đang bán. Tên đã duyệt 10/12     |
| Tứ lập                                             | `Single Family Residence`      | Từ hai vách chung                     | Không, cho một phần tư đang bán. Tên đã duyệt 10/12 |
| Đất nền, đất ở                                     | Nhóm `Land`, loại con để trống | Mục đích đất `Residential`            | Có                                                  |
| Đất nông nghiệp                                    | Nhóm `Land`, loại con để trống | Mục đích đất `Agricultural`           | Có                                                  |
| Đất thương mại chưa xây                            | `Unimproved Land`              |                                       | Có. Đây mới là nghĩa đúng của từ này                |

Hàng thương mại chưa thuộc phạm vi sản phẩm. Khi bán thì dùng thẳng từ của RESO: `Retail`, `Office`, `Warehouse`, `Industrial`,
`Hotel/Motel`, `Multi Family`, `Deeded Parking`. Chỉ có **phòng trọ** là RESO thiếu hẳn; để tới khi làm cho thuê phòng.

**Ba từ dễ dùng sai:**

- `Unimproved Land` chỉ dành cho đất thương mại.
- `Duplex` và `Quadruplex` là cả công trình có hai hay bốn căn độc lập. Không dùng cho song lập, tứ lập hay căn thông tầng.
- `Apartment` không dùng cho căn hộ để ở bán từng căn; RESO chỉ sang `Condominium`.

**Ba chỗ là cách ta hiểu, RESO không viết ra:**

- `Townhouse`: RESO nói chung vách với căn bên cạnh. Ta tính cả nhà ống có tường riêng nhưng xây sát nhau thành dãy.
- `Single Family Residence`: RESO không nói tới nửa căn ghép hai hay ghép bốn. Ta xếp vào đây, theo lời duyệt 10/12.
- Officetel, condotel xếp cùng căn hộ là theo cách bán, không theo pháp lý: quy chuẩn chung cư không coi hai loại này là căn hộ để ở. Vì vậy
  khi có sàn bán thì phải thêm tên, không gộp im lặng vào căn hộ.

### Điều hàng 3i phải giữ

Cột Loại hình trên Bảng hàng **giữ mã loại chuẩn trong ô, và hiện chữ qua bảng nhãn của cột**, như cột Đầu chủ của hàng BH-6. Bản dựng sẵn
của cột này (`src/modules/listings/ui/attribute-cells.ts`) đang đặt thẳng chữ «Biệt thự» vào ô. Bộ lọc so đúng giá trị trong ô và góc nhìn đã
lưu cất bộ lọc ấy, nên khi sàn hay ta đổi chữ, góc nhìn sẽ ra trống. Hệ quả này suy ra từ mã, chưa chạy thử.

### Đề xuất cách dựng (chủ kho chưa quyết)

- **Ô Đất** là hàng `DTH6`, xong trước DT-12, vì hàng ấy đưa đất nền thật vào. Mọi chỗ ghi `Unimproved Land` phải đổi cùng lúc: ba bảng dữ
  liệu, hai khuôn trao đổi danh mục, mô hình, từ điển và mã đọc chúng. Tin rao hôm nay chỉ có loại con, không có nhóm: để trống loại con mà
  không thêm nhóm thì một lô đất trông y như căn chưa rõ loại hình.
- **Chữ theo sàn** (hàng `DT-14`): thêm «Loại hình», bốn loại chuẩn, năm tên thấp tầng và hai tên ngõ vào danh sách sàn đổi được, hôm nay mới có tám tên. Dữ
  liệu không đổi. Tệp nạp đọc được cả chữ chung lẫn chữ của sàn. Chặn sàn đặt trùng tên của loại khác, nếu không máy xếp nhầm mà không hỏi.
- **Thẻ của BHH2:** liền kề, shophouse vào thẻ Nhà phố; song lập, tứ lập, đơn lập vào thẻ Biệt thự. Suy từ câu 3 của luật, Cổng Phạm vi chỉ xác nhận.
- **Chú thích về `CommonWalls` và `LotFeatures`** trong `ontology/entities/Unit.yaml` nói hai ô ấy mang nghĩa khác. Đọc lại thì `CommonWalls` đếm
  đúng số vách chung của căn đang bán. Sửa được ở `DTH6`, vì hàng ấy chạm đúng tệp này.

## Consequences

- NT-D, DT-9 và DT-11 không phải đổi vì luật này. NT-D thêm một chỗ nữa ghi `Unimproved Land`, nên `DTH6` mở sau khi NT-D vào main.
- Ô Đất càng để càng đắt: có đất nền thật rồi mới sửa thì phải đổi cả dữ liệu của sàn lẫn khuôn trao đổi với VNRE.
- **Shophouse đang lệch, cả trong kho VNRE.** Bảng loại căn của một nguồn (chủ kho duyệt 18/11) và bộ đọc yêu cầu bên ấy xếp shophouse vào mặt
  bằng; hai lời nhắc của máy đọc lại xếp là nhà. Kho này xếp shophouse có đất riêng vào nhà phố (duyệt 10/12). Phải khớp trước khi lấy loại
  hình từ VNRE; DT-11 chưa lấy. Việc này ghi ở hàng `DTH6`.
- **Đã gửi VNRE ngày 23/12:** luật này và các chỗ lệch, gồm shophouse và đất, ở [PR 844 của onehub-invest](https://github.com/phanlemanh/onehub-invest/pull/844), mục 6. Việc sửa bên ấy **chưa làm**.
- Căn officetel, condotel lỡ ghi là căn hộ thì sau phải hỏi lại từng căn.
- Mỗi sàn một bộ chữ. Sàn có chi nhánh ở hai miền dùng chung một bộ (`design/language.md`).
- Gợi ý chữ theo miền chưa có nguồn, người ở sàn phải soát.

## Alternatives

- Thêm tên Việt Nam thẳng vào danh sách loại của RESO: trao đổi ra ngoài thì bên nhận không hiểu. Bỏ.
- Dùng `Duplex`, `Quadruplex` cho song lập, tứ lập: RESO chỉ cả công trình, còn ta bán từng căn. Bỏ.
- Tách loại hình theo mặt phố hay trong ngõ: loại đường đã có ô riêng. Bỏ.
- Giữ `Unimproved Land` cho mọi loại đất: dùng tên RESO cho nghĩa khác, trái luật của kho. Bỏ.
