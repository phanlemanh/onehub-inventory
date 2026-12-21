# DT-8 · Cổng Kế hoạch (Cổng 1.5): đất và đường của căn thấp tầng

Chưa có gì được quyết cho tới khi anh gửi.

## Anh duyệt gì

Kế hoạch thi công của DT-8 (`ke-hoach-nhap.md` cùng thư mục). Phạm vi anh đã duyệt ngày 18/12 với Hỏi-1…4 là a. Thẻ này
chỉ hỏi cách làm, không hỏi lại phạm vi. Hàng mở sau khi DT-7 gộp.

## Kế hoạch trong năm dòng

1. Thêm kiểu hiển thị độ dài, để mặt tiền, chiều sâu và độ rộng đường hiện «5,5 m». Hôm nay ba trường này bị ẩn vì chưa
   có kiểu ấy.
2. Một migration (059) thêm tám giá trị riêng của tin rao, mỗi giá trị có nguồn «Sàn gõ», như năm trường của hàng 3h.
   Danh mục chung không đổi.
3. Hồ sơ đọc theo thứ tự: giá trị riêng của tin › căn trong danh mục › dãy (riêng loại đường và độ rộng đường) ›
   trống.
4. «Thêm căn» và hồ sơ có ô nhập cho tám trường, đánh dấu «khác danh mục» và «Lấy lại danh mục» như hôm nay. Giá trị sai
   được báo dưới ô.
5. Bảy bước, mỗi bước có bài đỏ trước rồi mới viết mã. Chạy thử đủ bộ trên mini rồi mới chấm.

## Một chỗ máy đã chọn (không cần anh trả lời, ghi để anh biết)

Tám trường đi một danh sách riêng, không nối vào năm trường cũ. Lý do: danh sách năm trường cũ còn lái Bảng hàng, dán từ
Sheet và Nạp tệp; nối vào sẽ làm cả ba màn ấy có thêm cột hay thêm luật, đúng điều phạm vi đã hứa không đổi. Giá: hai
danh sách song song trong mã, có một hàm đọc chung để không viết luật hai lần.

## Rủi ro đã thấy

- Mô hình tin rao đã khai bốn trường thấp tầng riêng của hàng NT-F mà cơ sở dữ liệu chưa có cột. DT-8 không sửa nợ ấy,
  chỉ ghi lại.
- Độ dài là số không có trần trong cơ sở dữ liệu. Bộ đọc phải chặn số vô lý ngay ở ô (bài học DT-7 lượt 2).

## Ước giờ

S3 khoảng 6–7 giờ máy, chạy thử trên mini khoảng 1 giờ, mỗi lượt chấm khoảng 55 phút.

## Trả lời

Máy khuyên duyệt: kế hoạch giữ đúng phạm vi đã duyệt, không đụng Bảng hàng hay Nạp tệp, và mỗi bước có bài đỏ trước.

```text
Cổng Kế hoạch dat-va-duong-thap-tang: duyệt hay sửa: duyệt
```

Ô đã điền sẵn theo khuyến nghị. Anh sửa chữ nào anh nghĩ khác rồi gửi.

## Lời chủ kho ở Cổng Kế hoạch (trên bản nháp)

2026-12-19T05:29:11Z — chủ kho gõ trong phiên dãy L, nguyên văn:

`Cổng Kế hoạch dat-va-duong-thap-tang: duyệt hay sửa: duyệt`

Khi hàng mở, kế hoạch chép vào nhánh trùng từng byte phần trên dòng này, rồi ghi lời trên thành dòng sổ duyệt kế hoạch
(Cổng 1.5) của hồ sơ `dat-va-duong-thap-tang`, như lời Cổng Phạm vi ngày 18/12.
