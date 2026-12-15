# Phiếu quyết — ba câu «làm ở đâu» của hàng 18a

Ba câu khó đảo (chỗ làm việc của một màn). Mỗi câu một khuyến nghị của máy và căn cứ. Lời của anh ghi vào
`design/structure.yaml` bằng `structure-record --said`, nguyên văn.

**Hỏi-A · Khoá và Mở khoá một thành viên** (Member × sửa)
- Khuyến nghị: hộp thoại xác nhận, mở từ nút Khoá / Mở khoá trên dòng của màn Thành viên; xong thì dòng hiện «Đã khoá» tại chỗ.
- Căn cứ: Đổi vai đã là hộp thoại mở từ dòng của màn này (hàng 9). Bản bấm được ở Gate 1.5 cũng đặt Khoá như vậy.

**Hỏi-B · Bàn giao căn và khách của người đã khoá** (MemberHandover × tạo)
- Khuyến nghị: hộp thoại mở từ dòng của màn Cài đặt › Bàn giao. Trong hộp: chọn người nhận căn và người nhận khách, xem trước số lượng, rồi áp.
- Căn cứ: Ở Gate 1.5 anh đã duyệt hướng A: màn riêng Cài đặt › Bàn giao theo khuôn Danh sách khung, không đặt trên màn Thành viên.

**Hỏi-C · Hoàn tác một lần bàn giao** (MemberHandover × sửa)
- Khuyến nghị: nút Hoàn tác ngay trên dòng của màn Bàn giao, có hộp xác nhận.
- Căn cứ: Hoàn tác không có ô nào để điền. Dòng đã ghi lần bàn giao gần nhất, nên nút đặt ngay đó.

Trả lời một dòng:

```text
Hỏi-A: ___; Hỏi-B: ___; Hỏi-C: ___
```

Mỗi ô ghi `giữ` để nhận khuyến nghị, hoặc ghi chỗ anh muốn.
