---
type: decision
title: «Dự án» là tên thị trường gọi, cấp thật xếp bằng sáu câu hỏi
links:
  [
    ontology/entities/Subdivision.yaml,
    ontology/entities/Complex.yaml,
    ontology/entities/Building.yaml,
    ontology/entities/Unit.yaml,
    wiki/entities/subdivision.md,
    wiki/entities/complex.md,
    wiki/entities/building.md,
    wiki/entities/pending-subdivision.md,
    wiki/decisions/0091-du-an-cho-khop.md,
    docs/plan/lo-trinh.json,
  ]
sources:
  [
    "user, 2026-12-23 07:06 (phiên hỏi đáp về định danh căn, tin và dự án: «Tạm chốt luật, nhưng…»)",
    "user, 2026-12-23 07:52 (cùng phiên: «Tạm chốt.», trả lời câu chốt hai luật phân vùng và lấy danh sách ngày 06/11/2026 làm gốc)",
    "user, 2026-12-23 09:24 (cùng phiên: «Chốt luôn hai luật dự án và phân vùng địa lý»)",
    "user, 2026-12-23 09:29 (phiên giám sát: «Nên dùng chung danh bạ phường xã để khi đồng bộ nhất quán.»)",
    "user, 2026-12-23 09:30 (phiên hỏi đáp: «Đưa bốn luật này vào lộ trình»)",
    "user, 2026-12-23 11:05 (phiên hỏi đáp: «Làm cả năm», trả lời thẻ Cổng Đáng năm hàng của bốn luật)",
    "onehub-quy-hang, packages/core/src/address/ (danh sách phường, xã của Cục Thống kê, bản 06/11/2026)",
    "https://dd.reso.org/DD2.1/",
    "https://vnbusiness.vn/vinhomes-smart-city-mo-ban-sa2-toa-thap-can-ho-dau-tien-cua-phan-khu-the-sakura.html",
    "https://vbpl.vn/van-ban/chi-tiet/luat-kinh-doanh-bat-dong-san-so-29-2023-qh15--169027",
    "https://xaydungchinhsach.chinhphu.vn/toan-van-luat-kinh-doanh-bat-dong-san-119261217170822265.htm",
    "onehub-invest, CONTEXT.md (mục «Cụm», 24/11) và docs/ROADMAP.md (mục 39, sửa 10/12)",
  ]
---

# 0097 «Dự án» là tên thị trường gọi, cấp thật xếp bằng sáu câu hỏi

## Status

Accepted, 2026-12-23, chỉ phần hai luật dự án và địa lý; việc dựng, tên ô phường và điều xin VNRE là đề xuất, chủ kho chưa quyết.

Lúc 09:24, ở phiên hỏi đáp, chủ kho nói:

> «Chốt luôn hai luật dự án và phân vùng địa lý»

Trước đó cả hai luật mới tạm chốt. Lời lúc 07:06:

> «Tạm chốt luật, nhưng tôi muốn còn một phân vùng theo ranh giới địa lý hành chính và đường. Đây là cách phân loại song song ví dụ như Tỉnh -> Phường/Xã để mapping vào nhà, dự án.»

Lúc 07:52, được hỏi «Chốt hai luật phân vùng, lấy danh sách ngày 06/11/2026 làm gốc?», chủ kho trả lời:

> «Tạm chốt.»

**Đã chốt:** luật dự án (sáu câu hỏi xếp cấp, ba ý đi kèm, cách sang RESO, bốn chỗ sửa) và luật địa lý (sáu ý ở cột «Luật»).

**Danh sách phường, xã ngày 06/11/2026:** lời lúc 09:24 không nhắc riêng danh sách. Tính nó vào phần đã chốt là cách hiểu của phiên hỏi đáp,
vì câu được tạm chốt lúc 07:52 có cả danh sách. Phiên ấy đã nói rõ cách hiểu này với chủ kho ngay sau lời chốt.

**Vào lộ trình:** lúc 09:30 chủ kho dặn «Đưa bốn luật này vào lộ trình». Phần tỉnh, phường là hàng `DTH5`. Ba việc của luật dự án vẫn chờ dữ liệu ở mục `DTH4`. Lúc 11:05 chủ kho duyệt hàng `DTH5` ở Cổng Đáng, trong cùng thẻ với các hàng khác của bốn luật: «Làm cả năm». Cỡ và hạng vẫn là ước; chưa gắn mốc, chưa xếp thứ tự trong đợt, và phạm vi chi tiết chờ Cổng Phạm vi.

**Chưa chốt:** việc dựng, tên ô phường và điều xin VNRE vẫn là đề xuất. `ontology/` và mã chưa đổi.

## Context

Người trong nghề gọi nhiều thứ là «dự án»: một khu đô thị lớn, một phần của nó do chủ đầu tư khác bán, một nhóm toà, có khi chỉ một đợt
mở bán. Danh mục dùng chung của kho này chỉ có dự án, phân khu, toà. Không có luật xếp chung thì cùng một tên sẽ vào hai cấp khác nhau,
tuỳ người nhập và tuỳ nguồn.

Kho VNRE (onehub-invest) là nơi danh mục lấy dự án. Bên ấy đã có luật riêng, trong đó câu ngày 10/12: so chủ đầu tư theo mã số doanh
nghiệp. Áp câu ấy vào vài ca có thật thì ra kết quả trái với cách thị trường gọi, nên luật phải sửa trước khi có căn thật.

## Decision

Với mỗi tên, hỏi lần lượt và dừng ở câu «có» đầu tiên:

|     | Hỏi                                                                  | Có thì là                                    | Ví dụ                            |
| --- | -------------------------------------------------------------------- | -------------------------------------------- | -------------------------------- |
| 1   | Có quyết định đầu tư riêng, hoặc do chủ đầu tư khác đứng tên mở bán? | **Dự án**, kể cả khi nằm trong dự án khác    | Ocean Park 1, Masteri Waterfront |
| 2   | Chỉ là tên gom nhiều dự án?                                          | **Khu lớn**, chỉ để tìm và lọc               | Ocean Park                       |
| 3   | Là một khối nhà có dãy số căn riêng?                                 | **Toà**                                      | S1.05                            |
| 4   | Là nhóm toà hoặc nhà trong một dự án?                                | **Phân khu**, một cấp, lấy nhóm gần toà nhất | The Sapphire, The Sakura         |
| 5   | Chỉ là đợt mở bán hoặc loại hàng?                                    | Tên gọi khác, không phải cấp                 | «… Thấp tầng»                    |
| 6   | Chưa đủ căn cứ?                                                      | Dự án riêng của sàn, giữ chữ sàn gõ          | Khu tập thể cũ                   |

Đi kèm:

- Căn là đơn vị bán riêng hoặc cho thuê riêng được.
- Dự án chỉ có một toà vẫn lưu cả dự án lẫn toà.
- Mã không chứa tên, và cấp đổi được về sau.

Sang RESO Data Dictionary 2.1:

| Cấp      | Trường RESO                              |
| -------- | ---------------------------------------- |
| Dự án    | `SubdivisionName`                        |
| Phân khu | `ComplexName`                            |
| Toà      | `BuildingName`                           |
| Khu lớn  | Không có ô riêng; không mượn trường khác |

### Bốn chỗ sửa so với luật đang có

1. **«Chủ đầu tư khác» là bên đứng tên mở bán**, không phải công ty đứng sau. The Sakura được mở bán như một phân khu của Vinhomes Smart
   City, nên là phân khu, dù phần đất có thể do một công ty khác nhận. Tên công ty vẫn lưu, như một thông tin của toà.
2. **Thêm câu 2 về khu lớn.** Bốn câu cũ xếp nhầm Ocean Park thành phân khu.
3. **Kho này không thêm cấp cụm.** Theo định nghĩa chủ kho chốt ngày 24/11 bên VNRE, cụm S1 chỉ là phần đầu của tên toà S1.05. Vậy S1.05
   thuộc The Sapphire.
4. **Căn chỉ cho thuê cũng là căn.** Câu cũ đòi «quyền sở hữu riêng» nên bỏ sót chung cư mini.

### Câu bên VNRE mà luật này sửa

Chỗ sửa thứ nhất thay câu «So chủ đầu tư theo mã số doanh nghiệp, không theo tên» ngày 10/12 (onehub-invest, `docs/ROADMAP.md`, mục 39).
Ngày 23/12 đã gửi bốn luật và bảy chỗ lệch sang kho ấy: [PR 844 của onehub-invest](https://github.com/phanlemanh/onehub-invest/pull/844). **Việc sửa ở kho ấy CHƯA làm.** Tới khi sửa xong, hai kho nói hai điều khác nhau, và danh sách lấy từ VNRE có thể xếp theo câu cũ.

### Trục song song: hành chính và đường

Phân vùng này chạy song song với luật dự án: một nhà có thể có cả dự án lẫn phường, hai nhánh không nằm trong nhau. Môi giới còn làm hàng
ngoài dự án, nên chỉ xếp theo dự án thì không đủ.

|     | Luật                                                           | Nghĩa là                                                                                               |
| --- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| 1   | Chỉ có hai cấp là tỉnh và phường, xã, theo danh sách nhà nước. | Lưu bằng mã nhà nước. Quận, huyện và phường cũ chỉ là tên để tìm và để đọc tệp cũ.                     |
| 2   | Đường ghi riêng, không nằm dưới phường.                        | Một đường chạy qua nhiều phường. Trên màn vẫn mở được Tỉnh → Phường → Đường.                           |
| 3   | Mỗi nhà thuộc đúng một phường.                                 | Toà hoặc dãy có phường thì nhà theo đó. Chưa biết thì ghi «Chưa rõ phường», máy không đoán.            |
| 4   | Nhà không bắt buộc có dự án.                                   | Có ba câu trả lời: tên dự án, «Ngoài dự án», «Chưa rõ». Nhà ngoài dự án là dữ liệu riêng của từng sàn. |
| 5   | Địa chỉ là tên gọi, không phải mã.                             | Đường đổi tên hay phường sáp nhập thì mã căn giữ nguyên. Hai nhà trùng địa chỉ thì hỏi người.          |
| 6   | Số nhà chỉ dùng trong sàn.                                     | Khách thấy tới đường và phường.                                                                        |

Cột «Luật» là chữ chủ kho đã đọc và chốt; cột «Nghĩa là» là phần giải nghĩa của phiên hỏi đáp. Ý 5 và 6 khớp hai luật đang có,
`address-is-a-name` và `street-number-internal` (`ontology/entities/Unit.yaml`). Luật thứ hai mới cho khách thấy tên đường, chưa nói tới
phường.

**Sang RESO:** tỉnh là `StateOrProvince`, đường là `StreetName`, số nhà là `StreetNumber`, thửa đất là `ParcelNumber`. RESO **không có** cấp
phường, xã; gần nhất là `City`. Đề xuất: giữ tên riêng `ward` như DT-11 đang dùng, chỉ quy đổi sang `City` khi trao đổi ra ngoài, vì kho cấm
dùng tên RESO cho nghĩa khác. Tên cuối do Cổng Phạm vi của hàng dựng nó quyết.

**Danh sách gốc** là danh sách của Cục Thống kê, bản ngày 06/11/2026: 34 tỉnh, thành phố và 3.321 đơn vị dưới tỉnh (709 phường, 2.599 xã, 13
đặc khu). Bản này đang nằm ở kho Quỹ hàng, `packages/core/src/address/`, kèm bảng nối 10.033 phường, xã trước sáp nhập sang tên mới. VNRE
chép cùng danh sách: đo ngày 23/12, ba tệp danh bạ của hai kho trùng từng byte, đủ 3.321 mã.

**Dùng chung với VNRE.** Lúc 09:29 ngày 23/12 chủ kho nói:

> «Nên dùng chung danh bạ phường xã để khi đồng bộ nhất quán.»

Nên kho này không dựng danh bạ riêng mà dùng chung với VNRE, nối bằng mã nhà nước. Đề xuất, chưa phải lời chủ kho: VNRE giữ bản gốc và trả qua
API, kho này giữ bản đồng bộ kèm ngày và mã băm. Nơi đặt và cách nối do Cổng Phạm vi chọn.

Khi dựng:

- Lấy lại danh sách một lần, vì phường, xã còn đổi. Nối theo mã, không theo tên.
- Địa chỉ có quận, huyện thì đọc là tên cũ: 95,6% ra đúng một nơi, 441 tên bị tách thì hỏi người. Địa chỉ không có quận, huyện thì đọc tên
  mới trước, và bản xem trước hiện phường máy đã đọc, vì 278 tên cũ sẽ ra nhầm nơi.
- Sửa một lỗi của bản đang có: xã mã `06325` mang tên «xã Bắc Sơn», dính cả chữ «xã». Tên sai ở cả VNRE lẫn Quỹ hàng.

**Dự án nằm trên nhiều phường:** dưới mỗi tỉnh có hai nhánh song song là Phường và Dự án, như VNRE đang làm.

- Chọn dự án thì ra mọi căn của nó; chọn phường thì chỉ ra căn ở phường ấy.
- Dự án có đúng một phường thì máy điền cho mọi toà, dãy và căn của nó.
- Dự án nhiều phường mà chưa biết toà nằm ở đâu thì để «Chưa rõ phường», thành một mục riêng, không giấu.

**Điều cần xin VNRE** (đề xuất; đã gửi ngày 23/12 ở [PR 844 của onehub-invest](https://github.com/phanlemanh/onehub-invest/pull/844), mục 7, chưa có trả lời):

1. Mã tỉnh của mỗi dự án.
2. Danh sách mã phường của mỗi dự án, đủ cả khi dự án nằm trên nhiều phường.

Hôm nay VNRE chỉ trả một tên phường, và để trống khi dự án nhiều phường mà không có phường chính. Tên thôi không đủ: 52 trên 168 phường, xã
của TP.HCM và 35 trên 126 của Hà Nội trùng tên với một nơi ở tỉnh khác. Nên xin cùng lần với ba thứ mục `DTH4` đang chờ.

## Consequences

- **Chưa dựng gì.** Ba việc chờ nằm ở mục `DTH4`, phần chờ điều kiện của `docs/plan/lo-trinh.json`: tên gọi khác cho dự án và phân khu,
  dự án mẹ, và nhận toà từ VNRE về đúng phân khu. Cả ba chờ VNRE trả thêm dữ liệu.
- Phần tỉnh, phường là hàng `DTH5`: sau nửa đầu của DT-11, xong trước DT-12. DT-12 giữ đường, số nhà, thửa và nhà
  ngoài dự án. Bộ lọc và góc nhìn đã lưu theo phường phải giữ mã, không giữ tên.
- Mã căn không chứa phường, nên gắn phường sau không phải đổi mã. Giá của việc chờ nằm ở nhà ngoài dự án: tới khi DT-12 xong, mỗi nhà như vậy
  chỉ là một mã chờ khớp, sau phải đọc lại địa chỉ.
- **Mốc khó đảo là lần nạp căn thật đầu tiên** vào danh mục dùng chung. Mã nối của căn chứa mã dự án
  (`src/modules/catalog/catalog-file.ts`), nên đổi dự án của căn sau đó là đổi mã nối. Ngày 23/12 danh mục trong kho chưa có căn nào.
- Dự án mẹ trái với luật hiện hành «dự án không có cha» (`ontology/entities/Complex.yaml`, `wiki/entities/subdivision.md`). Hàng dựng nó phải
  sửa ontology trong cùng thay đổi.
- **Giá của việc làm sau:** lọc «Smart City» chưa ra Imperia Smart City. Sàn gõ «The Sapphire» làm dự án rồi nối vào Ocean Park 1 thì Bảng
  hàng chỉ còn chữ Ocean Park 1; tên cũ vẫn được giữ nên lấy lại được.
- DT-9, DT-11 và NT-D không đổi phạm vi vì luật này.

### Ba thứ DT-11 phải giữ

Nhờ ba thứ này mà xếp lại cấp về sau không mất dữ liệu:

1. `catalog_project_sources.source_id` và `missing_at`: mã của VNRE và lúc VNRE thôi liệt dự án ấy.
2. `company_pending_subdivisions.name`: tên gốc sàn đã gõ, không ghi đè khi nối.
3. `company_pending_units.via_pending_subdivision_id`: căn đến dự án qua tên nào của sàn. Ngày 23/12 cột này mới có trong kế hoạch của
   DT-11, chưa có mã.

### Chưa chắc

- **The Sakura là suy ra.** Việc phần đất của nó do một công ty khác nhận là suy từ diện tích trùng nhau trong tin báo, chưa có văn bản xác
  nhận. Kết quả xếp không phụ thuộc điều này, vì luật nhìn bên đứng tên mở bán.
- **Pháp lý và cách mở bán có thể khác nhau.** Theo luật, bên nhận chuyển nhượng một phần dự án là chủ đầu tư của phần ấy: Luật Kinh doanh bất
  động sản số 29/2023/QH15, Điều 39 khoản 3, và luật thay nó từ 01/7/2027, số 48/2026/QH16, Điều 30 khoản 3. Đã đọc cả hai điều ở nguyên văn
  ngày 23/12. Khoản 3 của luật 2023 từng được sửa, nhưng chỉ đổi một cụm từ về quy hoạch. Xếp The Sakura là phân khu là cố ý theo cách mở
  bán, không theo pháp lý.
- VNRE có nhận trả thêm mã tỉnh và mã phường không: đã gửi ngày 23/12, chưa có trả lời.
- Sáu câu hỏi xếp cấp đã thử trên giấy với hơn 20 ca, chưa thử trên dữ liệu thật.

## Alternatives

- So chủ đầu tư theo mã số doanh nghiệp: có thể tách The Sakura khỏi Smart City, trái cách thị trường gọi. Bỏ.
- Thêm cấp cụm giữa phân khu và toà: cụm đã nằm trong tên toà, thêm cấp chỉ thêm chỗ xếp sai. Bỏ.
- Dựng ngay cùng DT-11: VNRE chưa trả dự án mẹ, loại và tên gọi khác, nên chưa có dữ liệu để dựng. Để chờ.
- Đặt dự án dưới phường: nhiều căn mới chỉ gắn tới tỉnh, xếp vậy thì chúng rơi khỏi cây. Bỏ.
- Đặt đường dưới phường: một đường qua nhiều phường bị xé thành nhiều đường. Bỏ.
- Giữ cấp quận, huyện: nhà nước đã bỏ cấp này từ 01/07/2025. Chỉ giữ làm tên để tìm.
- Khu thị trường (Nội thành, Đông, Tây): là nhóm để lọc, không phải cấp hành chính, và chưa rõ quyền dùng cách chia đang có. Để sau.
