# Vòng chấm 2: dừng giữa chừng, trượt

Vòng chạy trên `7517308b524d13d4e610c01df6396176c9cb6912`, từ 20:59 tới 21:19 ngày 2026-12-25. Dãy dừng vòng khi đã chắc trượt,
theo lệnh của giám sát đợt: có lỗi nặng hay vừa trong hợp đồng thì dừng ngay. Vòng không có báo cáo và không có bước phân loại
trong hay ngoài hợp đồng, nên `evidence-report.md`, `review-findings.md` và `run-log.jsonl` vẫn là của vòng 1. Giám sát đợt tính
đây là một vòng trong trần ba vòng.

| Phép đo | Kết quả |
| --- | --- |
| E1, E1b, E1c, E1d, E1e | thoát 0, 49 ca |
| E2, E2b | thoát 0 |
| E4, E4b | thoát 0 |
| E5 | thoát 0, 8 ca |
| E6 | đạt, trên hai ảnh |
| `npm run build` | thoát 0 |
| E3, `make check` | thoát 2: 2 ca hết giờ, 15.531 ca xanh |
| `make e2e` | dừng giữa chừng: 821 ca xanh, 0 ca đỏ |

## Lỗi làm trượt

1. Hai ca quét của `tests/cot-gia-hieu-phay-nghin-doi-y.test.ts` quá hạn 20 giây khi bật đo độ phủ, là cách `make check` chạy.
   CI trên cùng commit cũng đỏ một ca, 37,7 giây.
2. AC-1: khi từ nửa cột trở lên là số trên trần giá viết phẩy nghìn, `4650` cùng cột được ghi 4,65 tỷ, còn viết liền hay viết
   chấm thì được hỏi.

## Mục vừa khác của phiên soi

3. Luật «người nạp bỏ trống đơn vị giá» có trong mã mà chưa có trong ontology.
4. Phép đo giá chốt khi bỏ trống chỉ cấm ghi, không cấm hỏi oan.
5. Phép đo «đơn vị để lại» gọi hàm phụ, không đọc dòng được ghi vào kho.

Cả năm mục đã sửa trước vòng 3; xem sổ quyết định, giai đoạn `S4-r2`.
