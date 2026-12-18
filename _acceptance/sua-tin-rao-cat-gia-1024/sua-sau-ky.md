# Sửa sau chữ ký

Hồ sơ này đã qua Cổng Bằng chứng (máy thông). Hàng sau đổi vật đo của nó sau khi thông, theo luật đợt «đổi mã hay bài
của hồ sơ đã ký thì ghi ở đây và ghim lại cùng lượt».

## Hàng DT-7, 2026-12-18

Hàng DT-7 «Bộ trường theo loại hình» (`_acceptance/bo-truong-theo-loai-hinh/`) đổi `tests/ho-so-du-thong-tin.test.tsx`.
E5 của hồ sơ này so tệp ấy và `tests/e2e/ho-so-du-thong-tin.spec.ts` từng byte với `d6a708b56`, nên ghim lại sẽ báo «an
old test changed». Phép so ấy đã đỏ trên nhánh chính trước DT-7: tệp e2e có thêm 2 dòng từ `d6a708b56`
(`b43eb5044`, `855309022`, `e21144293`: cột Phân khu của NT-G). Ghim lại cần người quyết cách dời mốc so của E5; giám sát xếp lượt.

| Chỗ | Người dùng thấy khác gì | Phép |
| --- | --- | --- |
| `tests/ho-so-du-thong-tin.test.tsx` E3: thứ tự nhãn và giá trị của phần căn | Có: phần căn theo thứ tự mô hình của loại hình, thêm dòng Trục | AC-1 của DT-7 chủ kho duyệt 18/12; giám sát quyết 18/12 |
| `tests/ho-so-du-thong-tin.test.tsx` E6: số đếm mức đủ | Có: đếm theo loại hình, căn hộ đủ là 9/9 | Hỏi-1 (a) của DT-7, chủ kho duyệt 18/12 |
