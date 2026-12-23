---
type: decision
title: «Dự án» là tên thị trường gọi, cấp thật xếp bằng sáu câu hỏi
links:
  [
    ontology/entities/Subdivision.yaml,
    ontology/entities/Complex.yaml,
    ontology/entities/Building.yaml,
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
    "https://dd.reso.org/DD2.1/",
    "https://vnbusiness.vn/vinhomes-smart-city-mo-ban-sa2-toa-thap-can-ho-dau-tien-cua-phan-khu-the-sakura.html",
    "https://hethongphapluat.com/luat-kinh-doanh-bat-dong-san-2023/dieu-39",
    "onehub-invest, CONTEXT.md (mục «Cụm», 24/11) và docs/ROADMAP.md (mục 39, sửa 10/12)",
  ]
---

# 0097 «Dự án» là tên thị trường gọi, cấp thật xếp bằng sáu câu hỏi

## Status

Proposed (ĐỀ XUẤT, tạm chốt), 2026-12-23. Lời chủ kho lúc 07:06 ở phiên hỏi đáp:

> «Tạm chốt luật, nhưng tôi muốn còn một phân vùng theo ranh giới địa lý hành chính và đường. Đây là cách phân loại song song ví dụ như Tỉnh -> Phường/Xã để mapping vào nhà, dự án.»

Luật dưới đây là bản tạm chốt, chưa phải bản cuối: còn thiếu trục song song mà chủ kho nêu. Chưa có việc dựng nào được chốt, chưa có hàng
nào mở, `ontology/` và mã chưa đổi.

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
**Việc sửa ở kho ấy CHƯA làm.** Tới khi sửa xong, hai kho nói hai điều khác nhau, và danh sách lấy từ VNRE có thể xếp theo câu cũ.

### Trục song song: hành chính và đường

Đang phân tích.

## Consequences

- **Chưa dựng gì.** Ba việc chờ nằm ở mục `DTH4`, phần chờ điều kiện của `docs/plan/lo-trinh.json`: tên gọi khác cho dự án và phân khu,
  dự án mẹ, và nhận toà từ VNRE về đúng phân khu. Cả ba chờ VNRE trả thêm dữ liệu.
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
- **Luật mới đọc qua trang tổng hợp**, chưa đọc văn bản gốc. Theo trang ấy, Điều 39 Luật Kinh doanh bất động sản 2023 coi bên nhận một phần
  dự án là chủ đầu tư của phần ấy. Xếp The Sakura là phân khu là cố ý theo cách mở bán, không theo pháp lý.
- Luật đã thử trên giấy với hơn 20 ca, chưa thử trên dữ liệu thật.

## Alternatives

- So chủ đầu tư theo mã số doanh nghiệp: có thể tách The Sakura khỏi Smart City, trái cách thị trường gọi. Bỏ.
- Thêm cấp cụm giữa phân khu và toà: cụm đã nằm trong tên toà, thêm cấp chỉ thêm chỗ xếp sai. Bỏ.
- Dựng ngay cùng DT-11: VNRE chưa trả dự án mẹ, loại và tên gọi khác, nên chưa có dữ liệu để dựng. Để chờ.
