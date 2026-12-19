# Thiết kế: bài kiểm chỉ đọc trang khi mỗi thứ còn đúng một bản

Đọc trên `main` `b2e1da01d`, ngày 2026-12-17. Chưa có mã nào được viết; cách sửa dưới đây chưa chạy thử.

## Vì sao làm

Một số bài kiểm đọc trang ngay lúc hai bản của cùng một thứ đang có mặt. Phần lớn chỉ làm bài đỏ oan. Một chỗ nặng hơn: bài
kiểm quyền có thể xanh oan. Phần khung chờ là hàng CM-5 của lộ trình, hồ sơ này giữ đủ điều kiện «Bật khi» của hàng ấy.

## Nguyên nhân

**Ngăn ảnh.** `@base-ui/react` 1.9.0 (`TabsPanel.mjs`) giữ ngăn vừa đóng trong trang, có thuộc tính `inert`, tới khi hiệu ứng
đóng xong. Bài đọc ngay sau cú bấm nên thấy ô của cả hai ngăn.

- `tests/e2e-db/anh-can.spec.ts:349`: 15 trên 30 lượt chạy riêng bị đỏ. Cả 15 trace cho cùng một hình: đọc sau cú bấm
  1,5–2,5 ms, ra 4 ô thay vì 2. Bài chọn ô thứ ba rồi đợi nó tới hết 90 giây.
- `tests/e2e-db/anh-can-quyen.spec.ts:105`: bấm ngăn «Nội bộ» rồi đếm ô ngay, có ô là kết luận «xem được ảnh nội bộ». Ô của ngăn
  «Gửi được» đang đóng cũng được đếm. Suy ra từ mã, chưa tái hiện.

**Khung chờ và tiêu đề.** Máy chủ gửi trang từng phần. React giữ phần mới trong `<div hidden id="S:…">` tới khi thay xong.

- `cho-tai` trong `tools/e2e_templates/recipes.ts`: 19 trên 145 ca đỏ oan ở `b2e1da01d` (mini, 23:43 ngày 17/12), chỉ ở hai màn contacts và
  inventory, khổ 360 và 414; contacts ở hai khổ ấy đỏ mọi lần. Cả 19 trace cùng một lỗi «resolved to 2 elements», bản thứ hai nằm trong khối ẩn `S:0`. Hàng CM-5 ghi
  13 trên 145 ở `567b4de06`, nhưng không còn lệnh gốc nên không dùng để so. Ba trace của lượt trọn ở
  `b2e1da01d` đều có hai khung chờ, bản thứ hai nằm trong khối ẩn; khối ấy mất sau không quá 104 ms. Lệnh `catch` đổi mọi lỗi thành
  «khung cho khong hien», nên thông điệp nói ngược sự thật.
- `tests/e2e/grid.spec.ts:163, 177` và `tests/e2e/behavior.spec.ts:169` đọc khung chờ cùng cách, chưa thấy đỏ. Các chỗ đọc khung chờ khác trong
  `tests/` đã chờ trang gắn xong trước khi đọc.
- `tests/e2e/frame.spec.ts:282`: đỏ một lần ở nhánh NT-C. Bàn M6 đo trên `main`: có tải thì 108 trên 120 lần có hai `h1`, dài nhất 24,6 ms (`dc39fa407`).
  Chạy lặp `:282` và `:154` ở `b2e1da01d`: 0 đỏ trên 480 lần, chưa tái hiện; phần chứng minh nằm ở ca chèn khối ẩn.
- `tests/e2e/frame.spec.ts:154`: đỏ một lần ở 360 với hai `h1` «Bảng hàng» (`a5544c927`), chạy riêng 12 trên 12 xanh. Bài này đọc ngay sau `page.goto`,
  trong khi các bài khác của tệp gọi `pageShown` để chờ khối ẩn. Không có trace, nên nguyên nhân là suy ra.

## Người dùng có thấy không

- **Ngăn ảnh:** trong 150 khung hình trình duyệt đã vẽ quanh cú bấm (15 trace, mỗi trace 10 khung), không khung nào có hai lưới ảnh.
- **Khung chờ:** bản thứ hai nằm trong khối `hidden` ở cả 22 trace (19 của lượt đo mốc, 3 của lượt trọn), và cả hai khung đều chưa hiện.
- **Tiêu đề:** bản thứ hai luôn nằm trong khối `hidden` ở mọi lần Bàn M6 đo.

Vì vậy hồ sơ không báo lỗi sản phẩm nào và không đổi `src/`.

## Cách sửa

1. **Một hàm `openTab(part, tab)`** ở tệp mới `tests/e2e/photo-tab.ts`, cả `tests/e2e` và `tests/e2e-db` dùng chung. Hàm bấm, rồi chờ phần ảnh còn đúng
   một ngăn và là ngăn vừa chọn. Hạn 5 giây; hết hạn mà còn hai ngăn thì đỏ với «two photo tabs shown at once». Năm chỗ đổi ngăn gọi hàm này:
   `tests/e2e-db/anh-can.spec.ts:236, 379, 382`, `tests/e2e-db/anh-can-quyen.spec.ts:105`, `tests/e2e/anh-can.spec.ts:227`.
2. **Khung chờ:** đọc khung ở **ngoài** khối `[hidden][id^="S:"]` và đòi đúng một khung như thế, đo ngay như hiện nay, rồi đòi mọi khối ẩn mất trong 5 giây.
   Sửa ngày 2026-12-18, sau Cổng Phạm vi, theo phép thử ở «Đã thử trước khi lập kế hoạch». Cách cũ, chờ khối mất rồi mới đọc, làm bài đã sửa đỏ oan: đồng hồ giả
   của Playwright vẫn trôi theo giờ thật trong lúc chờ. Khung ngoài khối là vùng thật, đã hẹn giờ 1 giây, nên chờ 800 ms rồi chạy thêm 500 ms thì khung đã hiện.
   `cho-tai` còn đọc mọi khung, kể cả khung trong khối ẩn, sau 500 ms; khung nào hiện trước 1 giây thì đỏ.
3. **Thông điệp của `cho-tai`:** hai khung chờ ngoài khối ẩn báo «cho-tai: hai khung cho cung luc»; khối ẩn không mất báo «cho-tai: trang chua thay xong»;
   «khung cho khong hien» chỉ còn nghĩa là không có khung, và in kèm lỗi gốc.
4. **Bài màn chậm (`:282`)** mở trang với `waitUntil: "commit"`, nên khối ẩn có thể tới sau. Bài phải chờ sự kiện `load` trước, rồi chờ khối ẩn hết, rồi mới chạy
   câu khẳng định cũ. Câu ấy giữ nguyên từng chữ, kể cả hạn 10 giây. Sau câu ấy bài
   tự đỏ nếu ba bước cộng lại quá 10 giây, tính từ lúc bắt đầu chờ, nên tổng thời gian không dài hơn hiện nay. Chờ `load` không làm mất điều bài đang kiểm: màn chậm đợi 4 giây rồi mới
   vẽ tiêu đề (`src/app/(app)/proto/[slug]/page.tsx:77, 84`), nên tiêu đề luôn tới cùng phần cuối của trang.
5. **Bài đánh dấu màn (`:154`)** gọi `pageShown` như các bài khác trong tệp.

Đã bỏ hai cách gọn hơn: lọc ngăn theo `inert`, và dùng `.first()`. Cả hai vẫn xanh khi sản phẩm thật sự hiện hai bản mãi.

Giới hạn của cách chờ: hai ngăn cùng hiện chưa tới 5 giây rồi tự hết thì bài không bắt.

## Đã thử trước khi lập kế hoạch

Ngày 2026-12-18, trên Studio, `main` `b2e1da01d`, bài thử bỏ đi sau khi chạy, khổ 360 và 1440:

- Giữ ngăn vừa đóng bằng hiệu ứng có hạn: bình thường hai ngăn chồng nhau một khung hình (25–31 ms sau cú bấm); giữ 800 ms thì hai ngăn còn tới 826 ms;
  giữ 60 giây thì sau 6,5 giây vẫn còn. Cú đếm ngay sau bấm ra 10 ô thay vì 2.
- Khối ẩn mang bản sao, còn 800 ms sau `load`, ở bốn trang (Bảng hàng, Liên hệ và hai trang mẫu của lưới), mỗi cách 8 lần: cách cũ đỏ «resolved to 2 elements»;
  chờ khối mất rồi đo thì đỏ oan vì khung đã hiện; đo khung ngoài khối thì xanh. Khối còn 7 giây thì đỏ «trang chua thay xong», hai khung ở ngoài thì đỏ «resolved
  to 2 elements». Gác hydration 0 cảnh báo.
- `h1` thứ hai trong khối ẩn trên Bảng hàng: đọc ngay thì đỏ «resolved to 2 elements», chờ khối mất rồi đọc thì xanh.

## Làm cho ca đỏ chắc chắn

- **Giữ ngăn vừa đóng:** thêm cho ngăn `inert` một hiệu ứng có hạn. Mã thư viện (`useAnimationsFinished.mjs`) chờ mọi hiệu ứng có hạn của ngăn xong mới gỡ, và bỏ
  qua hiệu ứng vô hạn. Vì vậy «giữ quá hạn» dùng hiệu ứng 60 giây, không dùng hiệu ứng lặp mãi. Mới đọc mã, chưa chạy; đây là việc đầu tiên của bước viết mã. Không dựng
  được thì dừng và báo giám sát, không thay bằng phép đo yếu hơn.
- **Khối ẩn:** chèn `<div hidden id="S:9">` mang bản sao. Khối phải còn 800 ms sau sự kiện `load`, hoặc sau khi tiêu đề thật có mặt, để hai bản chắc chắn cùng tồn tại. Với `:282` thử cả hai mốc: có sẵn từ đầu, và tới sau khi bài đã bắt đầu chờ.
- **Ảnh nội bộ không xem được:** bỏ ảnh nội bộ khỏi câu trả lời của máy chủ cho màn hình. Ngăn «Nội bộ» vẫn mở được nhưng rỗng.
