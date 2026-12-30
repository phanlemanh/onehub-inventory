# Đi qua ô trả lời mà không gõ gì

Vòng chấm ba (`00ba54c82`) tìm ra lỗi này ở AC-10. Trang này ghi cảnh lỗi, `main` hôm nay, chỗ chữa và bảng quét. Mọi số là của tệp dựng, chưa đo trên tệp thật của sàn.

## Cảnh lỗi

Người nạp trả lời câu chung của cột giá, rồi đổi đơn vị của tệp. Vài giá chuyển sang câu hỏi khác. Ô của câu hỏi mới điền sẵn câu trả lời chung cũ; bấm vào ô rồi bấm ra là máy ghi câu ấy như câu người nạp tự gõ.

| Cột | Bấm, rồi chọn | Bản đã chấm, sau khi đi qua ô | Bản chữa | `main` (`fb963a114`), cùng đơn vị |
|---|---|---|---|---|
| `8.000 ; 9.000 ; 4.650.000.000 ; … ; 35.000` | «8 triệu», rồi «Tỷ» | `35.000` ghi 35 triệu | vẫn hỏi | vẫn hỏi |
| `45,000 ; 52,000 ; 48,000` | «45 triệu», rồi «Triệu mỗi m²» | `52,000` ghi 52 triệu | vẫn hỏi | vẫn hỏi |

`main` chưa có câu chung nên không có cảnh này. Nhưng khi người nạp chưa chọn đơn vị, `main` tự ghi cột `45,000 ; 52,000 ; 48,000` thành 45, 52 và 48 tỷ mà không hỏi; hàng này hỏi.

## Mọi ô của màn Nạp tệp

| Ô | Nơi vẽ | Trước khi chữa | Sau khi chữa |
|---|---|---|---|
| Giá nằm dưới câu chung | `PriceColumnBox` | có chốt riêng, chỉ ở hộp này | luật chung |
| Giá hỏi vì lý do khác, chữ không đọc được, số lạ ở cột khác | `TypedAnswer` | không chốt: đi qua là ghi, ô trống thì ghi câu rỗng | luật chung |
| Câu hỏi của một dòng (tình trạng, lý do) | `RowAnswer` | có chốt riêng | luật chung |
| Chọn tệp | `file-pick.tsx` | không phải câu trả lời | không đổi |

Các chỗ còn lại là danh sách chọn, ô đánh dấu và nút: chỉ đổi khi người nạp tự chọn.

Luật chung ở một chỗ, `AnswerBox`: chữ không khác lúc ô hiện ra thì không phải câu trả lời.

## Phép quét

Ca `going through every box says nothing` trong `tests/gia-chua-ro-don-vi-man.test.tsx`. Đòi toàn bộ lựa chọn của người nạp y nguyên, và khi trả đơn vị về như cũ thì mọi giá về đúng như lúc vừa bấm nút.

| Chiều | Giá trị |
|---|---|
| Cột | bảy cột giá, có cột lẫn dấu, cột giá lệch xa, cột có chữ không đọc được |
| Nút của câu chung | không bấm, nút thứ nhất, nút thứ hai |
| Đơn vị của tệp lúc đầu | chưa chọn, triệu, tỷ, đồng, triệu mỗi m² |
| Đổi nghĩa câu hỏi | năm đơn vị ấy, hoặc đổi cột sang giá chốt, diện tích, hướng |
| Lối đi qua ô | rời ô, có và không nhấn Enter trước đó |

Tab và nút «tiếp» của bàn phím điện thoại đều kết thúc bằng rời ô, nên phép quét dùng chính sự kiện ấy. Chưa thử trên điện thoại thật.

Kết quả: bản đã chấm đỏ cả bảy cột, bản chữa xanh cả bảy.

## Chưa bao

Câu người nạp **tự gõ** vẫn đi theo cột khi cột đổi sang trường khác, như trên `main`. Hàng này không đổi chỗ ấy.
