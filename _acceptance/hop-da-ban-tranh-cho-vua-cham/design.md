# Thiết kế: hộp «Đã bán» đứng tránh chỗ vừa chạm

## Cách làm

1. **Nhớ chỗ vừa bấm** (`listing-cell-edit.tsx`, `quick-edit.tsx`). Câu hỏi mang theo toạ độ của lần bấm đã chọn nấc. Mở bằng phím thì không có toạ độ.
2. **Dời hộp vừa đủ** (`away-from-press.ts`, qua thuộc tính `awayFrom` của `FormDialog`). Hộp vẫn canh giữa màn, rồi lên hay xuống vừa đủ để nút gửi cách chỗ vừa bấm một đầu ngón tay
   (24 điểm, bằng số mà lớp chặn bấm đúp đang dùng). Dời xuống trước: chỗ vừa bấm khi ấy nằm trên thân hộp, chạm lại không làm gì. Hết chỗ bên dưới mới dời lên;
   lúc đó chạm lại có thể trúng «Thôi», hộp đóng và căn vẫn giữ trạng thái cũ.
3. **Trọn trong màn, khi màn đủ chỗ cho hộp.** Phần nhìn thấy lấy theo `visualViewport`, nên bàn phím điện thoại mở ra thì hộp tự lên. Đo lại khi cửa sổ hay hộp đổi cỡ.
4. **Đo bằng bố cục, trước khi vẽ.** Hộp phóng nhẹ lúc mở, nên hình đang vẽ lệch với chỗ sẽ đứng; đo xong mới vẽ thì không thấy hộp nhảy.
5. **Lớp chặn 0,6 giây giữ nguyên.** Nó lo lần bấm rất nhanh, kể cả khi ngón tay trượt sang nút; hàng này lo lần bấm chậm.

**Không chọn:** thôi điền sẵn giá chốt (thêm việc cho mọi lần bán) hay cho hoàn tác «Đã bán» (đổi luật nấc cuối); chủ kho đã chọn cách này. Không dùng hai nút cạnh nhau (`sideBySide`): dòng
«Đã bán» trên điện thoại rộng hết màn, chạm nửa phải vẫn trúng.

Hộp khác không khai `awayFrom` nên không đổi một điểm ảnh nào.

## Đặc tả UX

Không màn, chữ, nút hay trạng thái mới. Hộp có lúc đứng lệch lên hay xuống so với giữa màn; đó là giá của cách đã chọn.
