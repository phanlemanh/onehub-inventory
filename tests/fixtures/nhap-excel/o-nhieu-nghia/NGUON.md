# Nguồn bộ tệp thử của hàng NT-C3 (nap-tep-tach-o-nhieu-nghia)

Không dữ liệu người thật: mã căn giả `TO-001…TO-054`, tên chỉ «[Tên]» và «Nguyễn Văn Mẫu», số chỉ `0900 000 0xx`. «Ocean
Park 2 – The Empire» và «Ocean Park 3 – The Crown» là tên dự án công khai, «Toà A – Khu B» là tên bịa.

- `nguon.csv` — gõ tay: 55 dòng (mã `TO-023` lặp ở dòng 24 để có một dòng bị bỏ ra), tám cột như tệp chủ nhà: «Mã căn»,
  «Phân khu» (tên dự án có « – », thành trường riêng chọn một; một ô «The Empire – đã bán»), «Toà» (tên toà, không bao giờ
  tách: «Toà A – Khu B», «S1.01 / S1.02», «A, đã bán», tên dự án có « – »), «Loại căn» (tập đóng, có ô «Căn hộ / view
  sông»), «Pháp lý» (chữ tự do lẫn tình trạng liên lạc và bán, như «Sổ hồng, chủ k nghe máy, đã bán»), «Tình trạng căn»
  (hoàn thiện lẫn «Đã bán», thành trường riêng chọn một), «Trạng thái» (có dòng «Đang bán» ngược với «đã bán» trong ô) và
  «Ghi chú» (có sẵn). Có đủ dấu phân cách «,» «;» «/» «-» «–» có cách, xuống dòng trong ô, «và»; đối chứng không tách
  «2+1 PN», «Sổ-hồng», «Sổ hồng-đã bán», «Căn hộ > 2 tỷ», ô có số điện thoại, ô chỉ một phần lạ, ô hai phần đọc ra; ô hai phần
  đọc ra kèm «đã bán» ở dòng 51 (tín hiệu vẫn rút ra, phần còn lại hỏi như hôm nay); ô «đã cọc», «cọc rồi», «Thô, đã cọc» ở
  trường riêng, ô một phần «đã cọc» ở dòng 53 (vẫn được đếm); «đã bán T11/2024», «đã bán.», «chủ k nghe máy, đã bán» (không phần
  nào đọc ra mà vẫn có tín hiệu); tên «Nguyễn Văn Mẫu» bị che ở dòng 19 và ba bản sao «…, đã bán» (viết thường, không
  dấu, khoảng trắng thừa), «Ông Nguyễn Văn Mẫu» bị che ở dòng bị bỏ ra (24) và bản sao ở dòng 25, «Nguyễn Văn Mẫu đi
  vắng» bị che ở dòng 53 và bản sao viết «di» ở dòng 54, «Sổ hồng, nguyễn văn mẫu gọi lại, đã bán» ở dòng 55 chứa
  trọn tên bị che của dòng 19 trong một phần dài hơn.
- `o-nhieu-nghia.xlsx` — `nguon.csv` đổi một lần bằng `npx tsx tests/fixtures/nhap-excel/o-nhieu-nghia/tao.ts`; kịch bản
  chép ô nguyên văn (kể cả xuống dòng trong ô), không biết gì về cách tách. Bộ đọc tệp cắt khoảng trắng hai đầu ô, nên ô
  `"  nguyễn  văn mẫu , đã bán"` đọc ra không có hai dấu cách đầu; khoảng trắng bên trong giữ nguyên.
- `dap-an.json` — đáp án viết tay theo hợp đồng (Hỏi-1 b, Hỏi-2, Hỏi-4, Cổng 1.5 «đã cọc» (a)) và các dòng sổ
  d-20261220T084447Z-10, d-20261220T091049Z-12, -13, d-20261220T091320Z-14, d-20261220T094128Z-15, -16, không sinh từ mã: mọi ô của «Phân khu»,
  «Loại căn», «Pháp lý», «Tình trạng căn», mọi ô có chữ của «Ghi chú» và mọi ô có dấu phân cách của «Toà» (230 ô; 33 ô
  tách, 197 ô không tách kèm lý do), từng phần của ô tách và nơi nó đến (giá trị của cột, ghi chú, tín hiệu bán), giá
  trị «Ghi chú» và đề xuất của từng dòng (17 dòng đề xuất «đã bán», 7 dòng cột Trạng thái nói ngược, 6 ô «đã cọc» /
  «cọc rồi»).
