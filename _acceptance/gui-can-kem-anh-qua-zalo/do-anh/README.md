# Đo gửi ảnh trên Zalo thật (ước 7 đến 10 phút, cần chủ kho)

Làm trước khi trình thẻ ZL-8b: câu trả lời quyết định khuyến nghị ở Hỏi-1 của hàng ấy. Chạy trên MacBook, ngay sau phần ZL-4 của cùng buổi thử.

## 1. Lệnh

Phiên Claude trên MacBook chuẩn bị trước, không cần chủ kho. `<sha>` là mã giám sát gửi kèm tờ này:

```bash
git worktree add --detach ~/dev/worktrees.noindex/do-anh-zl8b <sha>
```

```bash
bash ~/dev/worktrees.noindex/do-anh-zl8b/_acceptance/gui-can-kem-anh-qua-zalo/do-anh/chay.sh dien-lai
```

Lệnh thứ hai cài thư viện rồi diễn tập với Zalo giả, không gửi gì. Phải thấy «đủ 5 bước» và mã thoát 0 thì mới mời chủ kho.

Chủ kho chạy đúng một lệnh, trong ứng dụng Terminal của máy:

```bash
bash ~/dev/worktrees.noindex/do-anh-zl8b/_acceptance/gui-can-kem-anh-qua-zalo/do-anh/chay.sh
```

Đừng chạy trong khung lệnh của Claude: số điện thoại và tên hiện ra ở đó, các phiên Claude đọc được.

## 2. Lệnh gửi gì

Tối đa **năm tin**, đều tới **một số** do chủ kho tự gõ lúc chạy. Mỗi tin chỉ đi sau khi chủ kho gõ `g`; không gõ thì không có gì được gửi. Mỗi lần gõ `g` ra một lời gọi gửi, mang một ảnh và lời của nó.

| Bước | Gửi | Để biết |
| --- | --- | --- |
| 1 | một ảnh, lời của một căn | ảnh và lời có đi thành đúng một tin không, ảnh còn nét không |
| 2 | một ảnh, lời 1.000 ký tự | lời dưới ảnh có bị cắt không |
| 3 | một ảnh, lời 2.000 ký tự | như trên, ở mức dài nhất ZL-8 cho gửi |
| 4 | một ảnh ghép sáu căn đánh số, lời của sáu căn | khách có đọc được số và ghép đúng ảnh với căn không |
| 5 | một ảnh kiểu WebP | Zalo có hiện không |

Ảnh và lời đều là dữ liệu bịa. Số điện thoại không ghi vào tệp nào. Bản ghi `ket-qua.jsonl` chỉ có tên bước, giờ, số ảnh, số ký tự, mã lỗi và câu trả lời một phím.

Không đo bốn ảnh rời: một lần bấm sẽ ra năm tin. Mã thư viện đã cho biết điều cần cho Hỏi-1: lời thành một tin, mỗi ảnh thành một tin nữa.

## 3. Chủ kho làm gì

Cần điện thoại có Zalo của **số thử** (số gửi) và điện thoại có **số thứ hai** (số nhận). Hai số đã là bạn. Phần ZL-4 phải xong và đã lưu kết quả, vì Zalo cho một phiên máy tính mỗi số: quét mã ở đây có thể ngắt phiên của phần ấy.

| Lúc | Làm | Ước chừng |
| --- | --- | --- |
| Mở đầu | một trang hiện mã: quét bằng Zalo của số thử, bấm đồng ý | 1 phút |
| Chọn người nhận | gõ số thứ hai; màn hiện tên Zalo của số ấy, đúng thì gõ `c` | nửa phút |
| Năm bước | gõ `g` rồi Enter, nhìn hai điện thoại, trả lời ba đến bốn câu bằng một phím | 1 phút mỗi bước |
| Dọn | xem mục 4 | 1 phút |

Câu đầu tiên sau mỗi lần gửi luôn hỏi Zalo của số thử có cảnh báo gì không.

Dừng lúc nào cũng được bằng Ctrl và C. Chạy lại đúng lệnh ấy thì làm tiếp từ bước dở: bước đã gõ `g` không gửi lại, chỉ hỏi nốt câu còn thiếu.

## 4. Khi nào dừng, và dọn

**Dừng ngay** nếu Zalo của số thử hiện cảnh báo, đòi xác minh hay tự đăng xuất: trả lời `c` ở câu đầu. Lệnh dừng hẳn, chạy lại cũng không gửi thêm. Thấy cảnh báo khi chưa tới câu hỏi thì bấm Ctrl và C, rồi báo phiên Claude.

Zalo báo lỗi mà không cảnh báo thì lệnh cũng dừng sau khi hỏi xong bước ấy. Hỏi phiên Claude trước khi chạy lại, vì lần sau sẽ làm bước kế tiếp.

**Dọn** chỉ sau khi màn hiện «Bản ghi đã lưu đủ»:

1. Trên điện thoại của số thử, mở phần quản lý thiết bị đăng nhập của Zalo và đăng xuất phiên máy tính vừa thêm. Lệnh không giữ khoá của phiên ấy, nhưng Zalo vẫn liệt kê nó.
2. Phiên Claude chép `ket-qua.jsonl` ra ngoài và gửi giám sát.
3. Chép xong mới gỡ cây `do-anh-zl8b`.
