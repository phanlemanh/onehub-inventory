---
type: note
title: Bảng phá thử của căn không thuộc dãy nào (DT-9)
---

# Bảng phá thử trước vòng chấm 1

Mỗi dòng là một lần cố ý phá bản chép của mã; dòng đạt khi phép đo đỏ và nói đúng câu đã ghim. Chạy lại:
`python3 _acceptance/ma-can-khong-co-day/rang/pha-do.py <thư mục kết quả>`.

| Phép đo | Phá chỗ nào | Câu ghim | Kết quả |
|---|---|---|---|
| E1 | Bộ đọc tệp không so số căn với đuôi mã | `number is not the end of the code accepted` | đỏ đúng câu |
| E1 | Hai mã chỉ trùng khi cùng kiểu chữ hoa thường | `same code in two cases accepted` | đỏ đúng câu |
| E2 | Bộ đọc mã nhận cả dãy có gạch nối bên trong | `old code reads differently: LK-9M-101` | đỏ đúng câu |
| E3 | Căn không dãy bị dựng cho một dãy riêng | `load added a building` | đỏ đúng câu |
| E3 | Mã gốc bị lưu bằng chữ thường | `original code changed` | đỏ đúng câu |
| E3 | Khoá căn giữ kiểu chữ của mã, nên nạp lại sinh căn thứ hai | `same code in two loads made two units` | đỏ đúng câu |
| E3 | Căn đã có được nhận theo khoá, không hỏi dự án | `unit of another project taken as known` | đỏ đúng câu |
| E4 | Không có gì buộc căn vào dự án có thật | `unit without a building points to no project` | đỏ đúng câu |
| E4 | Căn nhận phân khu của dự án khác | `complex of another project accepted` | đỏ đúng câu |
| E5 | Tra mã ra căn của dự án khác | `code found a unit of another project` | đỏ đúng câu |
| E5 | Mã riêng của sàn ghi bằng gạch dài không còn được tìm | `a company code with a long dash is lost` | đỏ đúng câu |
| E5 | Căn hộ thắng khi căn không dãy có cùng mã | `apartment-like code matched another project` | đỏ đúng câu |
| E6 | Chưa có dự án mà căn hộ trả lời thay căn đang chờ cùng mã | `matched without a project` | đỏ đúng câu |
| E6 | Căn không dãy khớp khi chưa có dự án | `matched without a project` | đỏ đúng câu |
| E6 | Lúc nạp tệp, căn chờ mang mã đã có câu trả lời thì bị bỏ qua | `waiting unit with an apartment-like code never matched` | đỏ đúng câu |
| E6 | Căn chờ đang chào khớp vào căn danh mục cũng đang chào | `two open listings on one unit in no row` | đỏ đúng câu |
| E6 | Hai lần nạp cùng lúc không chờ nhau | `two open listings on one unit in no row, from two imports at once` | đỏ đúng câu |
| E7 | Mở phân khu ra cả dự án | `opening a complex shows the whole project` | đỏ đúng câu |
| E7 | Địa chỉ của phân khu không nói tên phân khu | `two complexes read as one place` | đỏ đúng câu |
| E7 | Địa chỉ nơi đã lưu mở ra nơi khác | `old place address opens another place` | đỏ đúng câu |
| E7 | Phân khu của căn chờ kéo toà của danh mục đi nơi khác | `old place address opens another place` | đỏ đúng câu |
| E7 | Căn chờ giữ cách ghi phân khu riêng nên mở phân khu bị sót | `opening a complex misses a waiting unit` | đỏ đúng câu |
| E7 | Hai dự án có phân khu cùng tên gộp thành một nhóm | `two projects share one group` | đỏ đúng câu |
| E8 | Tên căn chỉ ghép từ toà và số | `unit has an empty name in the log` | đỏ đúng câu |
| E8 | Báo sai căn luôn có dòng Toà | `empty building line in the report` | đỏ đúng câu |
| E8 | Như trên, với căn nạp thật từ cơ sở dữ liệu | `empty building line in the report` | đỏ đúng câu |
| E8 | Gợi ý tìm nối thêm một toà rỗng | `bang ca: search names every kind of unit` | đỏ đúng câu |
| E8 | Đoán loại hình đòi căn nào cũng có toà | `subtype guess fails on a unit without a building` | đỏ đúng câu |
| E8 | «So giá» không biết căn chờ đã khớp là căn không dãy | `of a matched unit in no row speaks of a building` | đỏ đúng câu |
| E8 | Thẻ điện thoại chỉ nói dự án | `phone card does not say the complex` | đỏ đúng câu |
| E9 | Tên nhóm bị cắt theo bề rộng cột | `group name is cut in a loose column` | đỏ đúng câu |
| E9 | Tên nhóm bị cắt khi cột được ghim | `group name is cut in a pinned column` | đỏ đúng câu |
| E9 | «n dòng» bị cột kế che khi cột ghim kéo hẹp | `group name is cut in a pinned column` | đỏ đúng câu |
| E9 | Mở phân khu có căn không dãy ra màn trống | `complex [MAU] Phân khu A lists 0 units, expected 2` | đỏ đúng câu |
| E12 | Một bài cũ bị đổi kỳ vọng | `old expectation changed: tests/ma-can-thap-tang.test.ts` | đỏ đúng câu |
| E13 | Phần gửi khách mang mã căn | `unit code in the customer text` | đỏ đúng câu |
| E13 | Phần gửi khách mang toà rỗng | `empty building in the customer text` | đỏ đúng câu |
| E13 | Phần gửi khách mang mã căn, với căn nạp thật từ cơ sở dữ liệu | `unit code in the customer text` | đỏ đúng câu |

Cộng 38/38 ca đỏ đúng câu.

Bảng này đo khi hàng còn đứng trên NT-D. Trên nhánh đứng thẳng trên main, sáu ca của luật «một căn một lần chào mở» và mọi ca khác chưa chạy lại.

## Phép đo đã sửa sau khi phá thử không đỏ (22/12)

- **Tên nhóm bị cắt (E9, hai ca).** Lần sửa đầu (đo cả số dòng) chưa đủ: lượt 22/12 21:36 ca ghim cột vẫn không đỏ, ca không
  ghim đỏ nhưng bằng câu của phần ghim. Hai lý do: cột Dự án của dữ liệu mẫu rộng đủ cho tên, và ca phá gỡ phần kiểu không có
  tác dụng. Lần sửa hai: bài thu cột về mức hẹp nhất rồi mới đo, mỗi phần một câu riêng, ca phá gỡ đúng phần có tác dụng.
- **Lỗi sản phẩm tìm ra khi sửa phép đo ấy.** Kéo hẹp một cột đang ghim thì cột kế che mất «n dòng». Đã sửa ở
  `src/components/candidate/data-region.tsx`: «n dòng» xuống dưới tên. Ca phá «n dòng» bị che canh chỗ này.
- **«So giá» của căn khớp sau khi nhập (E8).** Ca mới dừng ở bước dựng dữ liệu vì câu lệnh thiếu kiểu, nên chưa đo được gì và
  ca phá không đỏ đúng câu. Đã sửa: dựng dữ liệu bằng hai câu lệnh có kiểu. Mã sản phẩm không đổi.
