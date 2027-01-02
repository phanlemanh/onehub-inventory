# Lối ra sau vòng chấm một: che số phần một

**Bản này thay các bản gửi lúc 12:54, 13:18 và 13:22 ngày 2/1.** So với bản 13:22 chỉ thêm ví dụ rất hiếm vào nhóm C, D, E; sáu nhóm và câu trả lời
không đổi. So với bản 12:54: kê đủ các dạng còn lọt mà chủ kho chưa có lời, và xin lời cho chúng.

Vòng một chấm trên `69409b556` lúc 10:17 ngày 2/1, mất 77 phút. Chủ kho đã cho tối đa một vòng, nên máy dừng ở đây.
Kit không tự in khối «Lối ra» ở vòng một; trang này chép đúng ba lối của kit.

## Vòng một lộ gì

Cả 8 lệnh máy đều xanh, nhưng phần soát thấy bốn dạng số trong tên cột vẫn gửi cho Claude, trái tiêu chí một:

- «Tài khỏan 12ー00ー34»: chữ «khoản» đặt dấu lệch;
- «STK 12ОО34»: chữ O của bảng chữ Nga trong số 6 chữ số;
- «STKー123456»: gạch kiểu Nhật ngay sau «STK»;
- «О9ОО i2О ООО»: có chữ i thường.

## Bản sửa: đã xanh gì, chưa chạy gì

- Xanh: năm phép đo riêng, gồm 100 ca và 29 lần cố ý làm hỏng mã; 2.188 ca của các bài đã ký; kiểm kiểu dữ liệu và lỗi viết mã.
- So 200.000 số viết lạ với bản vòng một: 1 số lộ lại, hiếm gặp.
- Ba lượt soi độc lập đã chạy; lượt ba đọc cả phần sửa cuối và không thấy gì chặn vòng chấm. Lỗi nặng đã sửa: một chỗ treo máy do chính bản sửa đầu gây ra, và
  hai kiểu tên cột thường bị che oan («Báo cáo – II/2026», «2025 - 2026» dán từ Word). Vài dạng hiếm được để lại.
- Chưa chạy: kiểm toàn bộ, dựng bản, bài trình duyệt.

## Còn lọt trên bản sửa: cần lời chủ kho

Luật chấm của kho (`wiki/decisions/0056-luat-cham-bai-do.md`, L2): lộ dữ liệu cá nhân thì phải sửa, hoặc chủ kho quyết; máy không được tự ghi thành
giới hạn. Một hàng khác vừa trượt vòng hai vì điều này. Sáu nhóm dưới đây đều đã chạy thử trên bản sửa, chỉ ở **tên cột**, và chưa nằm trong
điều chủ kho đã duyệt lúc 4:06 ngày 2/1.

| Nhóm | Ví dụ còn lọt (số mẫu) | Người thường có gõ không |
|---|---|---|
| A. Số tài khoản 6 chữ số gõ thường, có ngoặc, gạch dài, dấu bằng hay gạch chéo trước số | «STK (120034)», «STK – 120034», «STK = 120034», «STK/120034» | **Có** |
| B. Số tài khoản 6 chữ số, từ chỉ tài khoản viết kiểu khác hoặc có chữ chen giữa | «S.T.K 120034», «Tài-khoản 120034», «Tài khoản là 120034», «Tài khoản ngân hàng 120034» | **Có** |
| C. Số tài khoản 6 chữ số có chữ O thường, O kiểu toán hay toàn khổ, kèm gạch ở giữa hoặc ngay sau số | «STK 12OO-34», «STK 12𝐎𝐎34 – lô» | Hiếm |
| D. Email dính liền chữ hay số đứng sau, có ký tự vô hình quanh @, hoặc hơn 20 dấu cách quanh @ | «mau @ gmail.comkhách», «mau @ gmail.com0900000012» (số được che, email thì không), «mau@example.com/0900 ООО 012» (còn 6 chữ số) | Hiếm |
| E. Số điện thoại hay số tài khoản dài có chữ O, I (cả kiểu toán) dính liền chữ kế bên | «O.938.O.IOkhách», «3825 – 𝐎𝐎 – 𝐈𝐈khách» | Rất hiếm |
| F. Số dùng ký hiệu khác thay số 0 | «º9ºº ººº º12», «Ø9ØØ ØØØ Ø12» | Rất hiếm |

Nhóm A và B chỉ gặp với số đúng 6 chữ số; từ 7 chữ số thì được che. Nhóm A: 146 tệp mẫu, 1.307 tên cột, 117.415 ô không có chỗ nào; ô dữ liệu và
tin chủ nhà đã che. Nhóm B tới F chưa đếm. Hai nhóm A và B do luật đã ký từ trước, hàng này không làm nặng thêm.

Đã được chủ kho duyệt từ trước («Còn hở» của hợp đồng, mục 1 tới 5): chữ chen giữa số, số viết bằng chữ, email đuôi lạ có dấu cách, «STK VCB 123456», chữ số
Hán kiểu kế toán.

Chữa nhóm A và B ở «Che số, phần hai»: nếu chỉ ở tên cột thì ước một vòng, khoảng 80 phút máy, chạm 2 hồ sơ đã ký; ở luật chung thì chạm 4 hồ sơ đã ký nêu
đích danh tệp ấy.

Che oan còn lại: tên cột có chữ Nga hay chữ Hán đứng cạnh ngày, năm hoặc mã căn; và 24 trên 18.480 tên cột thường ghép thử, kiểu «TK 1205 O2»; và ngày có ký tự vô hình ở giữa, sau từ chỉ tài khoản.

## Ba lối

| Lối | Được gì | Giá |
|---|---|---|
| 1. Thu phạm vi: ghi bốn dạng vòng một lộ, cùng nhóm A tới F, thành giới hạn, ký lại phạm vi | Dùng bản vòng một: 2 trên 140 kiểu viết còn lọt, cộng bốn dạng vòng một lộ | Ký lại một lần, chấm lại phần còn lại; bỏ bản sửa |
| 2. **Chấm thêm đúng một vòng trên bản sửa, nhận nhóm A tới F là ngoài phần một (khuyên)** | Che cả bốn dạng; A tới F thành việc của phần hai | Khoảng 77 phút máy, chờ máy trống |
| 3. Dừng, giữ nhánh và hồ sơ | Không tốn thêm máy | Nhánh chính giữ luật cũ: 34 trên 140 kiểu viết còn lọt ở tên cột |

Lối 3 là **bỏ điều kiện chủ kho đặt lúc 22:05:12 ngày 1/1: «chỉ phần một phải xong trước khi mời sàn»**.

Khả năng kịp mời sàn ngày 6/1, phiên theo dõi mốc tính lúc 11:39, lúc thường · lúc chậm:

- thêm đúng một vòng, trượt thì dừng: 91 · 63 trên 100;
- dừng ngay: 91 · 63 trên 100.

Vòng hai không chắc đạt: từ 22/12 có 21 hàng cùng hạng trượt vòng một, 6 hàng đạt ngay ở vòng hai.
