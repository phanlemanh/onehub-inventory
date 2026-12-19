# Bài cũ đổi theo hàng NT-C2

Ghi trước khi sửa bài. Hợp đồng (E7) cho đổi đúng hai loại ca; mỗi dòng dưới thuộc một trong hai loại.

| Bài | Ca | Loại đổi | Trước | Sau | Vì sao |
| --- | --- | --- | --- | --- | --- |
| `tests/db/nhap-excel.db.test.ts` | ma trận ô nhập (dòng «What the person asked to remember») | «NOT_REMEMBERED» bớt bốn cột | `Loại căn`, `Phí`, `Nội thất`, `Người ở` nằm trong `NOT_REMEMBERED`, câu trả lời không vào từ điển | bốn cột chuyển sang `REMEMBERED`; câu trả lời có nhớ vào từ điển của sàn | Hỏi-3 đã duyệt: bốn trường tập đóng thêm vào nhớ (`STANDARD_VALUE_SETS`) |

Loại «câu giá trị gõ tay thành nút»: không bài cũ nào phải đổi. Bài màn cũ (`tests/nhap-tep-gia-tri-man.test.tsx`,
`tests/nhap-excel-man.test.tsx`) trả lời câu ở cột tự do hay câu nghi ngờ, vẫn là ô nhập; câu ở cột tập đóng chuyển thành nút
chỉ trong bài mới `tests/nhap-tep-gia-tri-nhom-man.test.tsx`.

Bài «tệp sạch đọc y hệt trước» (`tests/nhap-tep-gia-tri.test.ts`, bản chụp `sach-truoc.json`) không đổi: câu không có nút giữ
đúng hình dạng cũ (dòng sổ S3 ngày 19/12).
