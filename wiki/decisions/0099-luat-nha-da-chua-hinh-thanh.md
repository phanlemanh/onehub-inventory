---
type: decision
title: Nhà đã hình thành hay chưa là một ô riêng, lấy mốc nghiệm thu; «dự án» chỉ là nơi chốn
links:
  [
    ontology/entities/Building.yaml,
    ontology/entities/Unit.yaml,
    ontology/entities/Listing.yaml,
    ontology/labels.yaml,
    wiki/entities/building.md,
    wiki/entities/unit.md,
    wiki/entities/listing.md,
    wiki/decisions/0097-luat-xep-cap-du-an.md,
    wiki/decisions/0098-luat-loai-hinh-nha.md,
    docs/plan/lo-trinh.json,
  ]
sources:
  [
    "user, 2026-12-23 08:45 (phiên hỏi đáp: yêu cầu làm rõ «Nhà đã hình thành và Nhà chưa hình thành»)",
    "user, 2026-12-23 09:22 (cùng phiên: «Chốt», trả lời câu chốt luật nhà đã hình thành, chưa hình thành năm câu)",
    "user, 2026-12-23 09:30 (cùng phiên: «Đưa bốn luật này vào lộ trình»)",
    "user, 2026-12-23 11:05 (cùng phiên: «Làm cả năm», trả lời thẻ Cổng Đáng năm hàng của bốn luật)",
    "https://vbpl.vn/van-ban/chi-tiet/luat-kinh-doanh-bat-dong-san-so-29-2023-qh15--169027",
    "https://vbpl.vn/van-ban/chi-tiet/169032",
    "https://xaydungchinhsach.chinhphu.vn/toan-van-luat-kinh-doanh-bat-dong-san-119261217170822265.htm",
    "https://xaydungchinhsach.chinhphu.vn/toan-van-luat-nha-o-119261217183935185.htm",
    "https://dd.reso.org/DD2.1/Property/PropertyCondition/",
    "https://dd.reso.org/DD2.1/Building/CertificateOfOccupancyYN/",
    "https://dd.reso.org/DD2.1/Property/AvailabilityDate/",
  ]
---

# 0099 Nhà đã hình thành hay chưa là một ô riêng, lấy mốc nghiệm thu; «dự án» chỉ là nơi chốn

## Status

Accepted, 2026-12-23, chỉ phần luật năm câu; cách dựng là đề xuất, chủ kho chưa quyết.

Phiên hỏi đáp trình luật năm câu rồi hỏi «Bạn Chốt luật nhà đã hình thành, chưa hình thành năm câu ở trên, hay Sửa
thêm? Tôi khuyên Chốt.» Lúc 09:22 chủ kho trả lời:

> «Chốt»

**Đã chốt:** năm câu ở mục «Luật». **Chưa chốt:** mục «Đề xuất cách dựng». `ontology/` và mã chưa đổi.

**Vào lộ trình:** lúc 09:30 chủ kho dặn «Đưa bốn luật này vào lộ trình». Việc dựng là hàng `DTH7`, phần nạp tệp là hàng `NT-T`. Lúc 11:05 chủ kho duyệt cả hai hàng ở Cổng Đáng, trong cùng thẻ với các hàng khác của bốn luật: «Làm cả năm». Cỡ và hạng vẫn là ước; chưa gắn mốc, chưa xếp thứ tự trong đợt, và phạm vi chi tiết chờ Cổng Phạm vi.

## Context

Lúc 08:45 chủ kho yêu cầu làm rõ «Nhà đã hình thành và Nhà chưa hình thành (Hay gọi dự án)», dựa trên nguyên tắc gốc, chuẩn RESO, luật Việt
Nam và thông lệ thị trường.

Chữ «dự án» của thị trường đang gánh bốn câu hỏi. Mỗi câu thuộc về một thứ khác nhau và đổi vào lúc khác nhau:

| Câu hỏi                         | Thuộc về                   | Đổi khi nào             | Ô hôm nay            | Luật hay cách gọi                                                              |
| ------------------------------- | -------------------------- | ----------------------- | -------------------- | ------------------------------------------------------------------------------ |
| Xây xong chưa?                  | Toà hoặc dãy, căn lấy theo | Một lần, lúc nghiệm thu | **Chưa có**          | Luật định nghĩa                                                                |
| Người bán đang cầm giấy gì?     | Căn, sàn ghi ở tin         | Vài lần                 | Pháp lý              | Luật quy định các loại giấy; «sổ đỏ», «sổ hồng» là cách gọi                    |
| Mua của chủ đầu tư hay mua lại? | Tin                        | Mỗi lần bán lại         | Chưa có, để sau      | «Sơ cấp», «thứ cấp» chỉ là cách gọi                                            |
| Có thuộc dự án không?           | Căn                        | Không đổi               | Dự án, Phân khu, Toà | Luật định nghĩa dự án; gọi nhà chưa hình thành là «hàng dự án» chỉ là cách gọi |

Không ô nào có sẵn trả lời được «xây xong chưa». Hiện trạng nói ai đang ở. Pháp lý ghi hợp đồng mua bán cho cả nhà đang xây lẫn nhà đã nhận mà
chờ sổ. Hoàn thiện nói nhận thô hay hoàn thiện, nhà đang xây cũng đã biết.

## Decision

### Luật

1. **Một phép thử: nhà đã xây xong và nghiệm thu chưa?** Rồi thì «Đã hình thành», chưa thì «Chưa hình thành». Không biết thì để trống, máy
   không đoán.
2. **«Dự án» chỉ là nơi chốn.** Không dùng chữ ấy để gọi nhà chưa hình thành.
3. **Ghi ở toà hoặc dãy, căn lấy theo.** Căn nào khác thì ghi riêng. Không gán một tình trạng cho cả dự án.
4. **Giấy tờ và người bán là chuyện riêng.** Chưa có sổ không có nghĩa là chưa hình thành.
5. **Nhà chưa hình thành thì hỏi ngày dự kiến nhận nhà, không hỏi Hiện trạng.** Trang khách nói rõ nhà chưa hình thành. Đất không dùng ô này.

**Vì sao mốc là nghiệm thu, không phải bàn giao.** Một căn đi qua bốn mốc: khởi công, nghiệm thu, bàn giao, ra sổ. Luật lấy mốc nghiệm thu. Bàn
giao đến sau và tính theo từng căn: toà đã xong mà chủ đầu tư còn căn chưa bán thì căn ấy chưa giao cho ai, nhưng đã hình thành.

### Các ca dễ nhầm

| Ca                                                       | Ghi là                                                            |
| -------------------------------------------------------- | ----------------------------------------------------------------- |
| Toà đã bàn giao, chưa ra sổ                              | Đã hình thành; Pháp lý ghi HĐMB                                   |
| Toà đang xây, chủ đầu tư bán hay người mua trước bán lại | Chưa hình thành                                                   |
| Toà đã xong, chủ đầu tư còn căn chưa bán                 | Đã hình thành                                                     |
| Căn «sẵn sàng bàn giao»                                  | Đã hình thành nếu biết toà đã nghiệm thu; chưa rõ thì để trống    |
| Toà cho dân vào ở khi chưa nghiệm thu                    | Chưa hình thành                                                   |
| Nhà phố, biệt thự nhận thô                               | Đã hình thành; Hoàn thiện ghi Thô                                 |
| Nhà riêng đang xây, ngoài dự án                          | Chưa hình thành; ô Dự án ghi «Ngoài dự án» (0097), không để trống |
| Nhà cũ đang sửa                                          | Đã hình thành                                                     |
| Nhà cũ đã đập, đang xây lại                              | Chưa hình thành                                                   |
| Dự án nhiều đợt                                          | Theo từng toà, không ghi ở dự án                                  |
| Đã qua ngày dự kiến mà chưa ai xác nhận                  | Giữ Chưa hình thành; máy nhắc hỏi lại, không tự đổi               |
| Đất nền                                                  | Không dùng ô                                                      |

Nhà tự xây không có biên bản nghiệm thu thì hỏi: đã xây xong, dọn vào ở được chưa.

### Căn cứ luật Việt Nam

| Câu hỏi                             | Luật nói gì                                                                               | Đang áp dụng                                            | Từ 01/7/2027                                            |
| ----------------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------- |
| Thế nào là nhà có sẵn?              | Đã nghiệm thu. Đang xây hoặc chưa nghiệm thu là hình thành trong tương lai                | Kinh doanh, Điều 3 khoản 4–5; Nhà ở, Điều 2 khoản 23–24 | Kinh doanh, Điều 2 khoản 4–5; Nhà ở, Điều 2 khoản 24–25 |
| Chưa có sổ thì sao?                 | Hai định nghĩa không nhắc tới sổ. Luật mới kể riêng nhà có sẵn mà chưa có giấy chứng nhận | Kinh doanh, Điều 3 khoản 4                              | Kinh doanh, Điều 38 khoản 1 điểm b                      |
| Bàn giao nhà ở khi nào?             | Chỉ sau khi nghiệm thu                                                                    | Nhà ở, Điều 37 khoản 4                                  | Nhà ở, Điều 25 khoản 3                                  |
| Nhà chưa hình thành đem bán cần gì? | Đã khởi công và nằm trong dự án được chấp thuận                                           | Kinh doanh, Điều 24 khoản 1, 5                          | Kinh doanh, Điều 19 khoản 1, 5                          |
| «Dự án bất động sản» là gì?         | Dự án đầu tư xây dựng được nhà nước chấp thuận để kinh doanh                              | Kinh doanh, Điều 3 khoản 3                              | Kinh doanh, Điều 2 khoản 3                              |

- **Đang áp dụng:** Luật Kinh doanh bất động sản số 29/2023/QH15 và Luật Nhà ở số 27/2023/QH15, từ 01/8/2024 tới 01/7/2027.
- **Từ 01/7/2027:** Luật Kinh doanh bất động sản số 48/2026/QH16 và Luật Nhà ở số 56/2026/QH16.
- Hai luật mới đổi chữ «nghiệm thu đưa vào sử dụng» thành «nghiệm thu hoàn thành». Phép thử của ta đúng với cả hai cách viết, nên không phải
  sửa.
- Thị trường gọi gộp là có lý do: nhà chưa hình thành đem bán phải nằm trong dự án. Chiều ngược lại không đúng, vì nhà trong dự án rồi sẽ
  xong, còn dự án vẫn là dự án.

**«Hết hiệu lực một phần».** Cơ sở dữ liệu quốc gia về pháp luật ghi hai luật 2023 như vậy, và gắn nhãn ở từng điều đã được sửa, thay hay bãi
bỏ. Rà ngày 23/12: không điều nào dẫn ở bảng trên có nhãn. **Điểm chưa rõ:** ghi chú nguồn nêu mốc 01/6/2026 cho tình trạng này, lần rà ấy không
thấy mốc đó trên trang. Đây là đọc để đặt tên và đặt ô, không thay ý kiến luật sư.

### RESO nhận phần nào

| Ý                             | Ô RESO                             | Giá trị                                                   |
| ----------------------------- | ---------------------------------- | --------------------------------------------------------- |
| Căn chưa hình thành           | `PropertyCondition`                | `Under Construction` (đang xây), `To Be Built` (chưa xây) |
| Căn đã hình thành, còn mới    | `PropertyCondition`                | `New Construction`                                        |
| Căn đã hình thành nói chung   | `PropertyCondition`                | Không có                                                  |
| Toà đã được phép sử dụng chưa | `CertificateOfOccupancyYN` của toà | Có, không                                                 |
| Ngày dự kiến nhận nhà         | `AvailabilityDate`                 | Ngày                                                      |

Hai chỗ là cách ta hiểu, RESO không viết ra:

- RESO chỉ nói `New Construction` là nhà mới xây, không nói rõ đã xong. Ta hiểu là đã xong, vì đang xây đã có giá trị riêng.
- `Fixer` (cần sửa) và `Updated/Remodeled` (đã sửa sang) cũng là nhà đã có, nhưng nói về chuyện sửa chữa. Không giá trị nào nói chung là «đã xây
  xong».

**Ba tên dễ dùng nhầm:** `NewConstructionYN` hỏi mới xây và chưa ai ở, trả lời «không» thì vẫn chưa biết nhà đã xong chưa. `DevelopmentStatus` nói
tiến độ phát triển của toà hay khu đất; VNRE dùng ở cấp dự án, phân khu, toà. `Vacant`, chữ «Để trống» ở Hiện trạng, là nhà có rồi mà không ai ở.

### Đề xuất cách dựng (chủ kho chưa quyết)

- Ô «Tình trạng xây» với hai chữ «Đã hình thành», «Chưa hình thành», và ngày «Dự kiến nhận nhà». Tránh nhãn «Bàn giao», vì đó đang là nút chuyển
  căn giữa nhân viên. Sàn đổi nhãn được, trừ đúng chữ «Dự án».
- Lưu theo `PropertyCondition`, bổ sung đúng một giá trị cho nhà đã xây xong nói chung. RESO để danh sách này mở. Ai nói rõ hơn thì lưu thêm chưa
  xây, đang xây, mới xây xong.
- Dùng lại khuôn «đường của dãy, căn ghi riêng khi khác» (`street-of-row`). Toà xong thì sửa một chỗ, mọi căn lấy theo đổi cùng.
- Máy chỉ điền «Đã hình thành» khi có một trong ba dấu hiệu: đã bàn giao, đang có người ở, căn hộ đã có sổ. Người sửa được. Không suy từ «HĐMB»,
  «chờ sổ», «chưa bàn giao», «đã hoàn thiện», «sẵn sàng bàn giao», hay sổ chỉ ghi đất.
- Nạp tệp phân biệt theo chữ trong ô, không theo tên cột: «bàn giao thô» là Hoàn thiện; «đã bàn giao», «nhận nhà quý 3/2027» là ô này.
- Văn bản pháp lý dùng đúng chữ của luật: «nhà ở có sẵn», «nhà ở hình thành trong tương lai».

Việc dựng là hàng `DTH7` của lộ trình, kèm ba câu để dành cho Cổng Phạm vi. Phần nạp tệp là hàng `NT-T`.

## Consequences

- NT-D, DT-9 và DT-11 không phải đổi vì luật này, và không gấp cho mốc 25/12.
- **Giá nếu làm sau:** thiếu Hiện trạng thì căn không gửi cho khách được, nên căn đang xây phải ghi tạm «Để trống» và lẫn với căn trống thật. Sau
  này phải hỏi lại từng căn. Trang khách cũng không báo nhà chưa xây xong. Đọc từ mã, chưa chạy thử.
- Giá ấy nhỏ khi sàn chỉ làm khu đã bàn giao, và tăng ngay khi có sàn đưa hàng đang xây vào.
- «Đất không dùng ô này» cần biết chắc tin nào là đất, nên ô Đất (`DTH6`) đi trước.
- **Đã gửi VNRE ngày 23/12:** luật này, chỗ lệch, và yêu cầu trả tình trạng xây cùng ngày dự kiến nhận nhà theo toà, ở [PR 844 của onehub-invest](https://github.com/phanlemanh/onehub-invest/pull/844), mục 6 và 7. Việc sửa
  bên ấy **chưa làm**.
- Sơ cấp, thứ cấp để sau ở mục chờ `DTH9`, tới khi có sàn bán hàng của chủ đầu tư.

## Alternatives

- Gọi nhà chưa hình thành là «dự án»: trùng với ô Dự án đang chỉ nơi chốn, bộ lọc sẽ trả lời sai. Bỏ.
- Lấy mốc bàn giao: căn chủ đầu tư chưa bán trong toà đã xong sẽ thành chưa hình thành, trái luật. Bỏ.
- Suy từ Pháp lý: hợp đồng mua bán có ở cả hai loại nhà. Bỏ.
- Ghi ở dự án: dự án nhiều đợt có toà xong, toà chưa. Bỏ.
