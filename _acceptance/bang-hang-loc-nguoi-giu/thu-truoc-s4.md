# Thử trước s4 vòng 1

Đỉnh đem chấm: commit mang tệp này. Mọi lượt dưới đây chạy ngày 20/12 trên MacBook, lane DB `v` (5593), dãy V giữ khoá máy.

## Vì sao kết quả ở a2b435a4 vẫn tính

Từ `a2b435a4` tới đỉnh đem chấm chỉ có ba thứ đổi: lớp hiển thị của ô lọc chọn giá trị ở cột khai `valueLabels`
(`src/components/candidate/column-filter-cell.tsx`), phép đo ô lọc trong bài của E6, và tệp hồ sơ. E6 và ảnh đã chạy lại sau khi
đổi. E12 không chạy lại vì chỉ đo mã căn. E4 và E5 chạy
trước khi dời cột: chúng đọc cột theo khoá, không theo chỗ đứng; lượt chấm chạy lại cả ba.

## Kết quả từng eval

| Eval | Đỉnh | Kết quả |
| --- | --- | --- |
| E1, E2, E3, E11 | đỉnh đem chấm | 4/4, 14/14, 5/5; E11 2/2 và 113/113 |
| E4 | trước khi dời cột | 8/8; chưa chạy lại sau khi dời cột |
| E5 | trước khi dời cột | 2/2; chưa chạy lại sau khi dời cột |
| E6 | đỉnh đem chấm | 12/12 |
| E7 (`make e2e`) | — | chưa chạy trọn; chạy cùng lượt chấm. Các bài cũ theo chỗ cột: 215 đạt ở a2b435a4 |
| E8 | đỉnh đem chấm | phần soát kỳ vọng: xanh, 9 tệp bài cũ đổi, mọi dòng đã khai, đối chứng đỏ đúng. `make check` trọn chạy cùng lượt chấm |
| E9 | đỉnh đem chấm | xanh |
| E10 (ui-check) | — | bên chấm chạy |
| E12 | a2b435a4 | 2 + 2 + 12 đạt (MacBook, Linux, ba lưới) |

Thêm, trên dữ liệu thật ở a2b435a4: `them-can-tren-luoi`, `bang-hang-ma-can-tron`, `lop-rieng`, 24 đạt.

## Lỗi thấy khi soi ảnh, đã sửa trước khi chấm

Lọc «Chưa ai giữ» thì ô lọc của cột hiện «Chọn» rồi «Ch»: chữ bị cắt, trái AC-8. Bài E6 lúc ấy không đo ô lọc nên vẫn xanh. Đã thêm
phép đo kèm đối chứng: đỏ ở 1024 và 1440 trước khi sửa, xanh sau khi sửa. Đo mọi giá trị của cột sau khi sửa: nút và chữ nằm trong
ô ở cả hai khổ.

Cột Trạng thái đo cùng lượt: cả sáu giá trị bị cắt, chữ quá mép 13 tới 60 px, ở cả hai khổ. Có sẵn trước hàng này, không sửa ở đây.

## Sau lượt chấm 1 (REJECT trên E7)

- Hai ca đỏ: `tests/e2e/the-dien-thoai.spec.ts` › `nguong (E2)`, 360 và 414. Đỏ thật, do hàng này: dòng «Đầu chủ» (Hỏi-3 a) làm thẻ cao
  từ 87 lên 103 px, màn đầu còn 5 thẻ ở 360 và 6 ở 414. AC-1 của `bang-hang-the-dien-thoai` đòi ít nhất 6 và 7.
- Vì sao lọt tới lượt chấm: `make e2e` trọn chưa chạy lần nào trước đó. Lượt thử chỉ chạy các bài phụ thuộc chỗ đứng của cột, không
  chạy bài của thẻ điện thoại.
- «Mốc so đỏ» của E7 trong báo cáo không phải đối chứng: ở mốc, server thử không lên trong 120 giây nên không ca nào chạy.
- E10 ở 360 hỏng lần đầu sau 8 phút rồi bên chấm chạy lại đạt; mười hai khung ảnh là của các lần đạt.

## Sau lượt chấm 2 (REJECT trên E6)

- Ca đỏ: `bon-kho-sang-toi` ở 360, 11 ca kia đạt. Không phải lỗi sản phẩm: `regionHydrated` đọc lúc trang còn bản ẩn của máy chủ, thấy
  hai nút «Lọc». Sửa ở hàm chung; `vung-da-hydrate.spec.ts` thêm hai ca điện thoại: bản thừa rời đi thì chờ, bản thừa ở lại thì đỏ.
- Hai phát hiện trong hợp đồng (AC-4): trang đọc lại bị lỗi thì địa chỉ mất lọc; người đang lọc mất căn cuối cùng thì dải lọc ghi «—»
  và địa chỉ bỏ lọc. Ba ca mới của `doc-loi-roi-doc-lai` đỏ trên mã cũ, xanh trên mã mới; ca thứ ba đo cột riêng của sàn, cùng lớp.
- Bản đỏ của thẻ ở E6 trước đó đo khi lọc còn bật, nên thiếu căn vì dải lọc chứ không vì thẻ cao. Nay đo trên danh sách chưa lọc.
- Sáu mục mang từ vòng 1: năm mục đã sửa ở 69a476a6; mục xung đột khi ghi ô giữ ở Ngoài.
