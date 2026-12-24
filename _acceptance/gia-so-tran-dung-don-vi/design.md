# Thiết kế: gia-so-tran-dung-don-vi

Đo trên main `0b702d7e9` ngày 24/12, trùng từng ô với bảng đo trên NT-J `84dee076c`.

## Nguyên nhân
`readPrice` (`src/modules/listings/edit-rules.ts`) nhận mọi số trần từ một triệu là đồng, đúng cho ô sửa giá. `readPriceCell` và
`readPriceIn` (`src/modules/imports/cell-readers.ts`) gọi nó TRƯỚC khi xét đơn vị của cột. Cách viết «4,650,000» còn lọt cả nhánh mỗi m²,
vì `numberText` chỉ biết dấu chấm nhóm nghìn.

## Luật, xét theo thứ tự
0. Ô tự ghi đơn vị ở cột mỗi m² (tiêu đề có m², sqm, mét vuông, đơn giá, hoặc người chọn mỗi m²) mà ra ≤ 500 triệu → hỏi `price-per-sqm`, người chọn
   đơn vị nào cũng vậy. Từ đây trở xuống chỉ nói về số trần.
1. Người chọn đơn vị thì theo người: «Đồng» bỏ mọi nghi ngờ; «mỗi m²» → hỏi; triệu, tỷ vào luật 5.
2. Tiêu đề mỗi m², dù còn chữ khác → hỏi `price-per-sqm`.
3. Tiêu đề tiền thuế, tiền phí → hỏi mọi số trần. Người đã chọn triệu hay tỷ thì theo luật 1, không tới đây: câu đã ký 22/12 đặt người lên trước.
4. Tiêu đề nghìn: có chữ thuê hay chữ lạ, hoặc cột có số trần trên 100 triệu → số trần dưới 1 tỷ hỏi. Không thì nhân 1.000; chỉ ô ra ngoài 1–100 tỷ bị hỏi.
5. Cột đang đọc theo đơn vị khác đồng (tiêu đề, máy đoán, lần nạp trước, người chọn triệu hay tỷ) hay tiêu đề có chữ lạ: số trần từ 1 triệu tới 100 triệu
   → hỏi `price-unread`. Trừ tiêu đề giá thuê ghi triệu, tỷ hay không ghi đơn vị: 25.000.000 ở «Giá thuê (triệu)» chỉ có một cách hiểu, giữ như hôm nay.
6. Còn lại: hai hàm cũ, không đổi. Câu trả lời có đơn vị của người bỏ qua mọi luật trên.

Chữ của giá thuê bỏ đi trước khi xét chữ lạ: thuê, cho thuê, mướn, tiền thuê, tháng, theo tháng, hàng tháng, mỗi tháng, 1 tháng, rent, rental, monthly,
per month. Chữ lạ thì hỏi: thiếu một chữ chỉ tốn một câu hỏi.
Tiêu đề được tách thành từng chữ một lần (`src/modules/imports/price-header.ts`), mỗi chữ tra bảng một lần và nhận đúng một loại: đơn vị, nghìn, thuê, thuế
phí, đã biết, lạ. Mọi luật chỉ đọc loại chữ, không dò chuỗi con. Năm điều của bảng, thêm ngày 24/12 sau lượt soát trước vòng chấm:
- Mỗi m²: mọi cách viết m², mét vuông, sqm, sqft, PSM, đơn giá, ĐG; «Unit price» là chữ lạ vì «unit» cũng là «căn»; «mét» trơ chỉ khi có «/», «mỗi», «theo», «1» hay chữ giá ngay trước. Số khác 1 đứng
  trước «mét» là kích thước («đường 12 mét»); «100 m2» vẫn hỏi vì AC-3 nói có m² là hỏi. Sào, ha đọc như trước.
- Nghìn: chữ nghìn hay ngàn đứng làm đơn vị, hoặc «k», «1.000» trước «đồng», sau «ĐVT», trong ngoặc cuối tiêu đề. «ngđ», «'000», «Giá K» thì hỏi, không nhân. «lô K»,
  «(1.000 căn)» là chữ lạ. «không (nghìn đồng)» và ô lẫn hai loại dấu như «4.650,000» thì hỏi.
- Giá thuê: mọi chữ còn lại phải nằm trong danh sách ngắn (căn hộ, nhà, văn phòng, mặt bằng, năm, nội thất…), và không vế nào khác nói một giá: «Giá chốt/thuê», «Giá có
  khách thuê», «Giá cập nhật hàng tháng» thì hỏi.
- «thue» không dấu ngoài một tiêu đề thuê là chữ lạ, vì có thể là «thuế»: «Gia full thue (trieu)» thì hỏi.
- Chữ không dấu có hai nghĩa (ca, can, cu, ky, lo) là chữ lạ, như trước hàng này.

«ĐVT», «đơn vị» chỉ bỏ khi ngay sau là một đơn vị. Tiền thuế, phí: chữ thuế hay phí đứng NGAY SAU «giá» hoặc «tiền», và sau chữ «gồm, chưa, đã…» còn một
thứ thuế, phí khác. Dữ kiện chỉ ghi vào cột khi có ô bị ảnh hưởng, vì bài đã ký đòi cột bình thường không mang dữ kiện.

## Người nạp thấy gì
Hôm nay ô ở Xem trước vẽ chữ gốc (`import-wizard.tsx`), không màn nạp tệp nào hiện giá đã đọc. Hàng này thêm:
- Dưới chữ gốc của mọi ô số trần đã thành giá: «đọc là 4,65 tỷ», chữ nhỏ, màu phụ. Ô đã nhân: «nhân 1.000: 4,65 tỷ», màu chữ chính, đậm vừa. Câu ngắn vì cột
  rộng 160 px, lề 12 px mỗi bên.
- Trên bảng, cạnh các dòng tóm tắt sẵn có: «Máy đã nhân 1.000 cho N ô giá, từ X tới Y. Sai thì quay lại «Chọn tệp», đổi Đơn vị giá thành «Đồng, viết đủ số».» N đếm từ các ô có lý do
  đọc mới `price-thousand` trên cả tệp, như dòng «ô giá lệch xa» đang đếm; X và Y là giá thấp nhất và cao nhất của chính các ô ấy. Bảng chỉ vẽ 50 dòng, nên đây là chỗ duy nhất
  người nạp thấy ô nhân ở dòng 51 trở đi.
- Giá lấy từ chính ô mà mọi lượt ghi dùng, viết bằng `formatMoneyPrecise` (từ 1 tỷ ba số lẻ, dưới 1 tỷ một số lẻ của triệu), không tính lại ở màn.
- Khung nạp tệp chỉ vẽ từ 768 px (`hidden md:block`), nên hàng này không có mặt ở điện thoại.

Đường lùi có sẵn, đã chạy thử trên `ImportWizard` thật với bản thử vứt đi (`evidence/thu-duong-lui.txt`): về bước một thì `choices` không bị xoá (`go`), và `unitFor` để lời người (`source: person`) đứng trên tiêu đề ở mọi cột giá.

## Chỗ sửa (ba tệp đọc ô, hai tệp màn)
- `src/modules/imports/cell-readers.ts` — nhận số trần ở mọi cách viết; luật 2–4.
- `src/modules/imports/column-facts.ts` — dữ kiện của cột, tính một lần trên cả tệp và đi theo mọi lượt ghi; chữ «ĐVT», «đơn vị»; tiền thuế
  và phí. Giá giữa cột phải tính bằng CÙNG hàm đọc với ô.
- `src/modules/imports/price-header.ts` — tách tiêu đề và bảng chữ; dời từ `column-facts.ts` ngày 24/12.
- `src/modules/imports/cell-value.ts` — gọi luật mới, một chỗ.
- `src/modules/imports/ui/import-wizard.tsx`, `ui/copy.ts` — hai dòng ở ô giá và dòng tổng. Giám sát mở vùng 24/12.
- `tests/gia-so-tran-dung-don-vi.test.ts` — ma trận viết tay. `tests/gia-so-tran-dung-don-vi-soat.test.ts` — tiêu đề của lượt soát, chữ lạ chèn mọi chỗ, cặp chữ do máy ghép.
- Bài: `tests/db/gia-so-tran-dung-don-vi.db.test.ts` (E4), `tests/gia-so-tran-dung-don-vi-man.test.tsx` (E5), `tests/e2e/gia-so-tran-dung-don-vi.spec.ts` (E6), `tests/fixtures/nhap-excel/gia-so-tran/**`.

## Đã thử (bản thử vứt đi, không phải mã giao; bảng ở `evidence/ma-tran-ban-thu.txt`)
- Ma trận 56 tiêu đề × 23 ô, chưa ai chọn đơn vị: 1.288 ca, 268 ca đổi: 233 từ ghi sang hỏi, 25 sang giá đã nhân 1.000, 10 từ hỏi sang đọc («ĐVT»). Người
  đã chọn đơn vị: 368 ca, 56 ca đổi, đều từ ghi sang hỏi, 0 ca đổi khi chọn «Đồng».
- Sáu cột trộn (lẫn số đủ đồng, 3 giá, nhớ lần trước, câu trả lời): ra đúng ý.
- 77 tệp bài nạp tệp đang có: 6.938 bài xanh, không sửa bài nào.
- Bản thử khác luật trên ở ba chỗ, sẽ đo lại khi viết mã: «Giá thuê (triệu)» 25.000.000 (thử: hỏi; luật: giữ), tiền thuế trên 100 triệu (thử: ghi; luật: hỏi), ô «75 triệu» ở cột mỗi m² khi người chọn «Đồng» (thử: ghi; luật: hỏi).
- Chưa thử qua cơ sở dữ liệu và trình duyệt. Chưa đếm được trên tệp thật: kho và ghi chú không có tệp thật nào.

## Hai lượt soát độc lập 24/12
Lượt một: 2 lỗi nặng, 6 lỗi vừa, 2 ghi chú. Lượt hai (`gap-probe.md`): 3 nặng, 2 vừa. Đề nghị «chọn Đồng vẫn hỏi ô ở cột mỗi m²» của lượt một từng bị bác; lượt hai chỉ ra
câu đã ký chỉ nói về số trần, nên nay ô tự ghi đơn vị vẫn hỏi và chủ kho quyết ở Hỏi-2.
Lượt ba, chỉ trên phần đã đổi và có đọc mã: 2 nặng, 1 vừa, 4 nhẹ, đều đã sửa. Không theo một đề nghị: hỏi ô ở cột thuế cả khi người đã chọn «Tỷ», vì trái câu đã ký.
