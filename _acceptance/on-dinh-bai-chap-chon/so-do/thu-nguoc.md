# Thử ngược cho (d): ca điện thoại `app-shell.spec.ts:541`

Chạy trên Mini M6 (`mini-m6-02`) lúc 13:11–13:12Z ngày 20/12. Máy trống, tải 1,7–3,0; G cho phép chạy ở lượt này
(XONG K-2012-31). Có hai worktree tách: «trước» là main `b16139c52`, «sau» là main cùng bản vá của nhánh. Mỗi cây
chạy `--project=360 -g "no column takes the screen" --repeat-each=10 --retries=0`, cả nền sáng lẫn nền tối.

| Cây | Sáng | Tối | Lượt lâu nhất |
|---|---|---|---|
| trước (main) | 10/10 xanh | 10/10 xanh | 2469 ms |
| sau (nhánh) | 10/10 xanh | 10/10 xanh | 2365 ms |

Main cũng xanh 20/20, đúng như design dự báo: trang chỉ còn hai tiêu đề trong khoảnh khắc khi máy bận, và máy trống
không tạo ra khoảnh khắc ấy. Vì vậy thử ngược ở đây là phép canh hồi quy, không phải bằng chứng rằng bản sửa có tác dụng
(xem gap-probe P1). Bằng chứng cho cả lớp là phép quét E4: chiều đỏ của nó gọi tên đúng 21 chỗ trên main.

**Đây là số thử, không phải số chấm.** Cây trên mini chỉ dùng để đo, không phải đường giao hàng; lượt chấm chính
thức (E5) chạy lại trên cây đã đẩy.

Tệp kết quả: `so-do/mini/e2e-truoc.json`, `so-do/mini/e2e-sau.json`; nhật ký: `so-do/mini/nhat-ky.txt`.
