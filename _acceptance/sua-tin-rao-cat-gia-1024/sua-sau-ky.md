# Sửa sau chữ ký

Hồ sơ này đã qua Cổng Bằng chứng (máy thông). Hàng sau đổi vật đo của nó sau khi thông, theo luật đợt «đổi mã hay bài
của hồ sơ đã ký thì ghi ở đây và ghim lại cùng lượt».

## Hàng DT-7, 2026-12-18

Hàng DT-7 «Bộ trường theo loại hình» (`_acceptance/bo-truong-theo-loai-hinh/`) đổi `tests/ho-so-du-thong-tin.test.tsx`.
E5 của hồ sơ này so tệp ấy và `tests/e2e/ho-so-du-thong-tin.spec.ts` từng byte với `d6a708b56`, nên ghim lại sẽ báo «an
old test changed». Phép so ấy đã đỏ trên nhánh chính trước DT-7: tệp e2e có thêm 2 dòng từ `d6a708b56`
(`b43eb5044`, `855309022`, `e21144293`: cột Phân khu của NT-G). Chủ kho quyết dời mốc so của E5 (bên dưới); giám sát xếp lượt ghim lại.

| Chỗ | Người dùng thấy khác gì | Phép |
| --- | --- | --- |
| `tests/ho-so-du-thong-tin.test.tsx` E3: thứ tự nhãn và giá trị của phần căn | Có: phần căn theo thứ tự mô hình của loại hình, thêm dòng Trục | AC-1 của DT-7 chủ kho duyệt 18/12; giám sát quyết 18/12 |
| `tests/ho-so-du-thong-tin.test.tsx` E6: số đếm mức đủ | Có: đếm theo loại hình, căn hộ đủ là 9/9 | Hỏi-1 (a) của DT-7, chủ kho duyệt 18/12 |
| `_acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh` E5: mốc so `BASE` | Không: chỉ đổi mốc so của bài cũ | Chủ kho «Cho dời» 18/12 (câu `h-20261218T110229Z-159`, giám sát chuyển lời), theo tiền lệ Hướng A 17/12 |

### Dời mốc so E5

Chủ kho trả lời «Cho dời» ngày 2026-12-18 (câu `h-20261218T110229Z-159`, qua giám sát), theo tiền lệ «Hướng A» ngày
2026-12-17. Mốc so của E5 (`BASE` trong `rang/chay.sh`) dời từ `d6a708b56` sang commit cuối của DT-7, trong chính PR
DT-7. Hai nguồn thay đổi của hai tệp bài cũ từ `d6a708b56`:

- cột Phân khu của NT-G: `b43eb5044`, `855309022`, `e21144293`;
- DT-7 AC-1: phần căn theo thứ tự mô hình của loại hình, và mức đủ đếm theo loại (Hỏi-1 a).

Ghim lại hồ sơ này và `ho-so-du-thong-tin` trong cùng một lượt, trước khi trình PR DT-7.

Mốc mới là `b6a640db6`: commit cuối của DT-7 chạm hai tệp bài cũ (bài trình duyệt cũ tìm lần chào thiếu phần có đưa căn vào, sổ DT-7 `d-20261218T163641Z-27`). E5 xanh trên mốc ấy ngày 2026-12-18, sau khi gộp main `9e3f87bca`.
