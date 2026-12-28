# Bấm «Lưu» hai lần ở hồ sơ căn: trước và sau khi sửa

Bài đo: `tests/e2e/gia-chua-ro-don-vi.spec.ts`, phần (AC-3), chạy bằng `rang/chay.sh E2b`. Máy chạy: Mini M6, ngày 28/12, từ 00:28 tới 00:32. Trình duyệt thật trên công ty mẫu, căn đang chào, gõ giá 46,5 tỷ (lệch quá 20%).

Mỗi bề rộng có chín lượt bấm hai lần vào «Lưu»: năm điểm dọc theo nút, cách nhau 700 ms; và ở giữa nút, cách nhau 100, 400, 700, 1.200 ms.

| Bề rộng | Bố cục đã chấm ở vòng hai (`ff6edbe53`) | Bản sửa |
| --- | --- | --- |
| 360 | giá đổi khi bấm lại sau 700 ms, ở 3/4 chiều ngang nút | 0 lần lưu |
| 390 | giá đổi sau 700 ms, ở mép phải nút | 0 lần lưu |
| 414 | câu hỏi mất khi chưa ai đọc, sau 700 ms, ở 3/4 nút | 0 lần lưu |
| 768 | giá đổi sau 700 ms, ở mép trái nút | 0 lần lưu |
| 1024 | giá đổi sau 700 ms, ở mép trái nút | 0 lần lưu |
| 1440 | giá đổi sau 700 ms, ở mép trái nút | 0 lần lưu |

Câu đỏ nguyên văn ở từng bề rộng, trên bố cục của `ff6edbe53`:

```text
the second press of «Lưu» changed the price: 360, at 0.75, after 700 ms
the second press of «Lưu» changed the price: 390, at 0.98, after 700 ms
the question went away unread: the second press of «Lưu» changed the price: 414, at 0.75, after 700 ms
the second press of «Lưu» changed the price: 768, at 0.02, after 700 ms
the second press of «Lưu» changed the price: 1024, at 0.02, after 700 ms
the second press of «Lưu» changed the price: 1440, at 0.02, after 700 ms
```

Phần còn lại của cây thử là bản sửa; chỉ tệp `record-price-ask.tsx` lấy từ commit ấy. Bài dừng ở lượt đỏ đầu tiên của mỗi bề rộng, nên bảng không nói các điểm sau đó xanh hay đỏ.

**Vì sao đỏ:** lớp chặn cũ chỉ giữ 600 ms, mà «Đổi giá» đứng đúng chỗ «Lưu» vừa đứng. **Cách sửa:** hai nút đứng ở mép trái, trên điện thoại xếp chồng, nên chỗ «Lưu» không còn nút nào; lớp chặn 600 ms vẫn giữ. Đây là cách của hàng `cham-hai-lan-khong-doi-gia`.

**Bấm bằng phím Enter:** bố cục cũ cũng lưu 0 lần ở cả bốn nhịp, vì con trỏ phím nằm sẵn ở «Thôi». Enter lần hai muộn hơn 600 ms là bấm «Thôi»: câu hỏi đóng, giá đã gõ còn nguyên. Bốn ca ấy chỉ canh cho khỏi hỏng về sau.
