# Gõ chữ vào ô chọn của bảng không tự ghi giá trị — thiết kế

Ngày 26/12/2026 · hồ sơ `_acceptance/go-chu-khong-chon-nham/` · dãy K đợt studio · nền: nhánh chính `1c612e7fe`, lúc duyệt là NQ-B `4477a819d`. Giám sát giao sau khi dãy K
đo thấy lỗi ở `main` `1c612e7fe` lúc 03:33.

## Vấn đề

Trên bảng, ô có danh sách chọn (trạng thái, điều kiện phí, loại hình, hướng, trường riêng kiểu chọn, và «cách viết khác» trong Cấu hình) mở ra
một danh sách nút, nút đầu nhận sẵn bàn phím, bấm nút nào là ghi ngay nút ấy. Người quen gõ để tìm thì gõ «Tạm ngừng»: phím cách giữa hai chữ
bấm đúng nút đầu.

| Ô                              | Gõ          | Đang là      | Bị ghi thành       |
| ------------------------------ | ----------- | ------------ | ------------------ |
| Trạng thái, căn 1101           | «Tam ngung» | Đang bán     | Đang giao dịch     |
| Hướng, căn 1101                | «Tam ngung» | Đông Nam     | Bắc                |
| Điều kiện phí, căn 0602        | «Chua gom»  | chưa bao phí | Bao phí            |
| Cách viết khác, chữ «dang ban» | «Ngung han» | Tạm ngừng    | dòng đầu danh sách |

Đo bằng phím thường ở 1440, không bấm Enter; hai dòng cuối đọc thẳng từ cơ sở dữ liệu của sàn thử. Gõ chữ không có dấu cách rồi Enter cũng ghi
dòng đầu. Sau lần ghi, chữ gõ tiếp mở lại ô, nên một câu ba chữ có thể ghi hai lần. Màn có báo và có «Hoàn tác»; riêng cách viết khác thì báo
«Đã lưu», không có «Hoàn tác», và mọi lần nạp tệp sau đọc chữ ấy theo nghĩa mới.

Luật đã duyệt nói khác: `chuan-hoa-he-design` AC-5, «khi khung sửa đang mở thì phím cách gõ một dấu cách vào ô». Bài đo của hàng ấy chỉ thử ở ô
giá, là ô gõ chữ.

## Cách làm

Một hàm phím dùng chung ở khung sửa ô (`useChoiceKeys` trong `src/components/candidate/cell-editor.tsx`), mỗi danh sách gắn một dòng:

- gõ một chữ thì Enter thôi chọn, tới khi người dùng bấm mũi tên hay Tab; chữ đã mở ô cũng tính;
- phím cách chỉ chọn dòng người dùng đã tự đi tới, và chỉ khi từ lúc mở chưa gõ chữ nào;
- Enter còn đang giữ từ lúc mở ô không chọn;
- mũi tên lên, xuống đi từng dòng, dừng ở hai đầu (phím mới, Hỏi-1);
- chữ tính theo việc nó tới, không theo phím: dán cũng là chữ, dù danh sách không có ô nào hiện nó; chép thì không;
- chuột luôn chọn.

Riêng «cách viết khác» còn một lỗi có sẵn: bấm ra ngoài thì danh sách không đóng mà theo bảng nhảy sang ô vừa bấm, và lần chọn kế ghi vào dòng
cũ. Nay nó đóng như các danh sách khác, không ghi gì.

Luật đã duyệt nói phím cách trong khung sửa chỉ gõ dấu cách. Danh sách không có chỗ để gõ, nên hàng này giữ một ngoại lệ có sẵn hôm nay: phím cách
chọn dòng người dùng đã tự đi tới. Ngoại lệ ấy cũng là lời giám sát giao.

Lối khác đã xét:

| Lối                                    | Vì sao không                                                                                                      |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Bỏ con trỏ ở nút đầu                   | Enter ngay sau khi mở, và người dùng trình đọc màn hình, mất chỗ đứng trong danh sách; hai việc ấy đang chạy đúng |
| Thay bằng ô chọn dùng chung (`Select`) | ô ấy cũng có lỗi chọn nhầm khi gõ, sẽ sửa ở hàng sau; đổi khung danh sách là đổi hình                             |
| Gõ để tìm trong danh sách              | việc mới, chưa hợp đồng nào hứa                                                                                   |

## Giới hạn

- Gõ chữ thì màn đứng yên, không nói gì: kho chưa có câu nào cho cảnh này. Danh sách vẫn mở với đủ các dòng để bấm.
- Danh sách không có ô chữ nên trình duyệt chỉ báo cho trang khi gõ phím hoặc khi dán; chữ tới lối khác mà trình duyệt không báo thì trang không biết.
- Bài kiểm gõ phím không dấu và mã phím mô phỏng của bộ gõ; chưa thử tay trên máy có bộ gõ tiếng Việt.
- Chỉ đo trên Chromium như mọi bài của kho. Trình duyệt bấm nút lúc nhả phím cách được chặn ở cả lúc nhả, và bài kiểm hỏi riêng điều ấy.

## Màn cùng khối

| Nơi dùng khung sửa ô                                                                        | Đổi theo?          | Lý do                                                                                                                         |
| ------------------------------------------------------------------------------------------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| Bảng hàng: trạng thái, điều kiện phí, loại hình, hướng, trường riêng kiểu chọn hay có/không | đổi theo           | ghi ngay khi chọn                                                                                                             |
| Cấu hình, Từ điển giá trị: cách viết khác                                                   | đổi theo           | ghi ngay khi chọn                                                                                                             |
| Ô giá, ô chữ, ô số ở các bảng ấy và ở Liên hệ                                               | giữ                | là ô gõ chữ; phím cách đang gõ đúng dấu cách                                                                                  |
| Ngăn đổi trạng thái ở điện thoại                                                            | đổi theo           | không dùng khung này nhưng cùng cách dựng; lỗi khi có bàn phím rời, người chỉ dùng bàn phím ảo không gặp vì nó không bật ở đó |
| Ô chọn dùng chung ở các hộp và hồ sơ                                                        | để sau, hàng riêng | chọn nhầm nhưng còn phải bấm Lưu mới ghi                                                                                      |
