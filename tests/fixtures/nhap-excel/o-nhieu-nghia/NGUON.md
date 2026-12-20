# Nguồn bộ tệp thử của hàng NT-C3 (nap-tep-tach-o-nhieu-nghia)

Không dữ liệu người thật: mã căn giả `TO-001…TO-047`, tên chỉ «[Tên]» và «Nguyễn Văn Mẫu», số chỉ `0900 000 0xx`.

- `nguon.csv` — gõ tay: 48 dòng (mã `TO-023` lặp ở dòng 24 để có một dòng bị bỏ ra), sáu cột như tệp chủ nhà: «Mã căn»,
  «Loại căn» (tập đóng, có ô «Căn hộ / view sông»), «Pháp lý» (chữ tự do lẫn tình trạng liên lạc và bán, như «Sổ hồng, chủ
  k nghe máy, đã bán»), «Tình trạng căn» (hoàn thiện lẫn «Đã bán», thành trường riêng chọn một), «Trạng thái» (có dòng
  «Đang bán» ngược với «đã bán» trong ô) và «Ghi chú» (có sẵn). Có đủ dấu phân cách «,» «;» «/» «-» có cách, xuống dòng
  trong ô, «và»; đối chứng không tách «2+1 PN», «Sổ-hồng», «Sổ hồng-đã bán», «Căn hộ > 2 tỷ», ô có số điện thoại, ô chỉ
  một phần lạ, ô hai phần đọc ra; ô «đã cọc», «cọc rồi»; tên «Nguyễn Văn Mẫu» bị che ở dòng 19 và ba bản sao «…, đã bán»
  (viết thường, không dấu, khoảng trắng thừa), «Ông Nguyễn Văn Mẫu» bị che ở dòng bị bỏ ra (24) và bản sao ở dòng 25.
- `o-nhieu-nghia.xlsx` — `nguon.csv` đổi một lần bằng `npx tsx tests/fixtures/nhap-excel/o-nhieu-nghia/tao.ts`; kịch bản
  chép ô nguyên văn (kể cả xuống dòng trong ô), không biết gì về cách tách. Bộ đọc tệp cắt khoảng trắng hai đầu ô, nên ô
  `"  nguyễn  văn mẫu , đã bán"` đọc ra không có hai dấu cách đầu; khoảng trắng bên trong giữ nguyên.
- `dap-an.json` — đáp án viết tay theo hợp đồng (Hỏi-1 b, Hỏi-2, Hỏi-4, Cổng 1.5 «đã cọc» (a), dòng sổ
  d-20261220T084447Z-10), không sinh từ mã: mọi ô của «Loại căn», «Pháp lý», «Tình trạng căn» và mọi ô có chữ của
  «Ghi chú» (149 ô; 27 ô tách, 122 ô không tách kèm lý do), từng phần của ô tách và nơi nó đến (giá trị của cột, ghi chú,
  tín hiệu bán), giá trị «Ghi chú» và đề xuất của từng dòng (13 dòng đề xuất «đã bán», 6 dòng cột Trạng thái nói ngược,
  4 ô «đã cọc» / «cọc rồi»).
