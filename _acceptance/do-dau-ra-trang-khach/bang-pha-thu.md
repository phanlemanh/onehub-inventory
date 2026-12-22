---
type: note
title: Bảng phá thử của phép đo đầu ra trang khách (DT-10)
---

# Bảng phá thử trước vòng chấm 3

Mỗi ô là một lần cố ý phá bản chép của đường gửi khách; ô đạt khi phép đo đỏ và gọi đúng tên thông tin. Bảng do ca (13) và (16) tới (22)
của `tests/do-dau-ra-trang-khach.test.ts` chạy lại mỗi lần, danh sách trường rút từ kiểu sinh ra lúc chạy nên trường mới tự vào bảng.

## Đọc thừa một lần, không hiện ra đâu (ca 16)

| Thông tin | Luật ẩn | Bước lấy danh mục | Cửa chép | Màn Bảng hàng | «Chép tất cả» |
|---|---|---|---|---|---|
| Tin rao: mọi trường nội bộ, số tầng, và trường riêng của sàn theo ba mã | 55/55 | 55/55 | 55/55 | 55/55 | không nhận tin rao |
| Căn danh mục: mọi trường nội bộ, số tầng, và năm trường chỉ màn đọc | 29/29 | 29/29 | 29/29 | 29/29 | không nhận căn |
| Phần khác của kho hàng (tin rao, tin cũ, căn chờ, người giữ) | không nhận | 4/4 | không nhận | không nhận | không nhận |
| Dòng lưới: mọi ô, kể cả trường riêng của sàn và mã phụ | | | | 15/15 | |
| Ngăn gửi (mã nối, mã căn, toà) | | | | | 3/3 |

Cộng 358/358 ô đỏ đúng tên. Hai mã nối (mã tin rao, mã căn danh mục) không nằm trong bảng: chúng được đọc tự do để nối dòng.

## Hiện ra dưới một dạng nào đó (ca 13)

| Dạng lộ | Ô |
|---|---|
| Đúng giá trị | 86/86 |
| Có hay không có | 74/74 |
| Đúng một lựa chọn | 111/111 |
| Số cao hơn giá chào | 19/19 |
| Số tầng thật, từng nấc: thấp, giữa, cao, không có số (tin rao và danh mục) | 8/8 |

Cộng 298/298 ô đỏ đúng tên.

## Kiểu lộ do một người đọc riêng, ngữ cảnh sạch, tìm ra (ca 17 tới 22)

Người đọc phá ba lượt. Trước khi vá, mỗi kiểu dưới đây để phép đo xanh; sau khi vá, kiểu nào cũng đỏ. Mã sản phẩm không có kiểu nào.

| Lượt | Kiểu lộ | Phần vá |
|---|---|---|
| 1 | Căn chưa có trong danh mục | thêm căn mẫu không có căn danh mục |
| 1 | Chỉ lộ khi gửi hai căn, hay chỉ ở căn thứ hai | dựng một căn, căn đang xét đứng trước, rồi đứng sau |
| 1 | Số tầng hay số liệu danh mục lộ ở một loại hình, một mức nội thất, căn studio | thêm tổ hợp giá trị công khai |
| 1 | Đọc thêm bên trong hàm phụ của luật | mức đọc cho phép là bảng viết tay, không chạy hàm của sản phẩm để tính |
| 1 | Bỏ một lần đọc được phép để nhường chỗ cho lần đọc khác | số lần đọc phải khớp đúng, thiếu cũng đỏ |
| 1 | Mã căn dùng lại từ lần đọc của màn, chỉ khi trông như mã thật | thử thêm mã và pháp lý viết như ngoài đời |
| 1 | Mã phụ nhét vào ô toà của dòng lưới | điền mã phụ cho căn mẫu, đếm lần đọc từng ô của dòng lưới |
| 1 | Người giữ, giá của tin cũ, trọn danh mục đi kèm | theo dõi từng phần kho hàng, kiểm hình dạng dữ liệu bước danh mục trao đi |
| 1 | Lời chào để trống | dựng «Chép tất cả» với cả lời chào trống |
| 1 | Căn không được gửi mà vẫn có bản chép | thử mọi trạng thái khác và từng điều kiện còn thiếu, trên mọi căn mẫu |
| 2 | Câu nói số liệu là của danh mục, trùng danh mục, hay căn chưa có trong danh mục | chữ khách nhận phải bằng đúng bản viết tay từ các ô công khai |
| 2 | Mã căn khi có căn khác cùng toà, hay ở căn thứ ba | gửi ba căn giống nhau, căn đang xét đứng đầu rồi đứng cuối |
| 2 | Mã căn hay số tầng khi căn không có toà | thêm căn mẫu không có toà |
| 2 | Tên người giữ nhét vào ô toà của dòng lưới | thay mọi ô của dòng lưới và ngăn gửi bằng chữ đánh dấu, chữ ấy không được ra |
| 2 | Câu nói còn căn khác đang giao dịch | đặt một căn đang giao dịch cạnh căn được gửi |
| 2 | Nấc tầng chia nhỏ hơn ba nấc đã duyệt | thử mọi tầng từ 0 tới 60 |
| 3 | Mã căn của căn chưa có trong danh mục và chưa có số liệu nào | thêm căn mẫu mới tinh |
| 3 | Mã căn của căn cho thuê | dựng dòng lưới cả bán lẫn cho thuê |
| 3 | Tám ca phá đỏ vì lý do sai | sửa ca phá, thêm ca đối chứng: phá mà không nói gì thì phép đo phải xanh |

Một kiểu còn để ngỏ, ghi ở mục 3 của giới hạn trong hợp đồng: bước dựng dòng lưới và màn cùng phối hợp để lộ một giá trị chưa thử.
