# Thiết kế: goi-y-nep-cho-trang-gan — bài gợi ý của nút gập chờ trang gắn xong

Hàng ngoài đợt, do phiên giám sát «Điều phối macbook pro» giao ngày 13/12. Nhánh `fix/e2e-fold-hint-waits-hydration`,
trên main `d74769a0`. Mặt chạm: một bài kiểm (`tests/e2e/cot-thu-hai-chi-noi-chon.spec.ts`) và một dòng nhật ký wiki.
Không đổi mã sản phẩm.

## Vấn đề

Bài «AC-6 · a press on the fold's hint does not fold the column» (dòng 273 trên main) làm bốn bước:

1. rê chuột vào nút gập;
2. chờ gợi ý hiện, hạn 5 giây;
3. bấm vào gợi ý;
4. kiểm cột vẫn mở.

Trên job `e2e` của main, bài đỏ 5/8 lượt ngày 11–13/12, phần lớn ở khổ 1440, một lần ở 1024. Lỗi luôn là «không thấy
gợi ý». Thời gian chia hai cụm rõ: xanh 2–3,5 s, đỏ 6,2–7,0 s. Không thấy liên hệ với bài chạy ngay trước.

## Gốc (đã chứng tại máy)

- `beforeEach` của nhóm chỉ chờ `data-state="open"` của cột. Thuộc tính ấy có sẵn trong HTML máy chủ gửi về
  (`second-column.tsx`), nên chờ nó không có nghĩa là React đã gắn xong.
- Gợi ý là Tooltip của Base UI 1.9.0. Nó chỉ mở khi chuột đi vào nút (`mouseenter`). Rê chuột vào lúc trang chưa gắn
  xong thì không có trình xử lý nào nhận sự kiện. Sau khi gắn xong, chuột vẫn đứng yên trên nút, không có lần «đi vào»
  mới, nên gợi ý không bao giờ mở.
- Bằng chứng:
  - Ảnh chụp trong trace lúc rê chuột và lúc bắt đầu chờ gợi ý: `<html>` chưa mang `data-hydrated`.
  - CPU trình duyệt chậm 4 lần: bản của main đỏ 8/8. Chậm 6 lần: cũng đỏ 8/8. Lỗi giống hệt CI: không thấy phần tử.
  - Trên máy dev, trang gắn xong 285–592 ms sau khi mở (6 lần đo).
- Thử đầu tiên bằng cách làm chậm tệp JS cho kết quả âm tính giả: `goto` chờ sự kiện `load`, mà `load` chờ chính các
  tệp bị làm chậm. Làm chậm CPU mới tái hiện được.

## Phương án

- **Chọn: `await pageReady(page)` ở cuối `beforeEach` của nhóm.**
  - `pageReady` (`tests/e2e/sua-trang.ts`) là lời chờ chung mà các bài khác của kho đã dùng. Nó chờ ba điều: dấu
    `data-hydrated` ở gốc trang, không còn phần trang đang chờ đổ vào, mọi vùng dữ liệu mang dấu của nó.
  - Bài không nới gì: hạn 5 giây chờ gợi ý giữ nguyên; không thử lại; không `expect` nào đổi.
- **Loại: sửa màn để gợi ý mở cả khi chuột đã đứng sẵn trên nút.** Đó là thay đổi sản phẩm, có thể đáng làm, nhưng là
  việc của màn. Hàng này chỉ sửa bài kiểm (lời giám sát, 13/12). Điều người dùng gặp ghi ở mục ngoài phạm vi để chủ
  kho quyết.
- **Loại: nới hạn chờ gợi ý, hay thử lại.** Không chữa gốc: gợi ý không bao giờ mở, chờ bao lâu cũng vậy.

## Kết quả đo bản sửa (lượt máy 13/12, 04:33–04:36Z, cổng 3733)

| Điều kiện | Bản của main | Bản sửa |
|---|---|---|
| CPU chậm 4 lần, 1024 + 1440, 8 lần | đỏ 8/8 | xanh 8/8 |
| CPU chậm 6 lần, 1024 + 1440, 8 lần | đỏ 8/8 | xanh 8/8 |
| Bình thường | xanh | xanh |
| Cả nhóm IA-3 trên máy tính | 18/18 | 18/18 |

Lượt ấy dùng bản sửa chèn tạm vào `tests/` rồi hoàn lại. E3 của hồ sơ đo lại cùng điều trên bản chép trong
`.acceptance-runs/`, ở lượt chấm.

## Điều người dùng gặp (ngoài phạm vi)

Rê vào nút gập trước khi trang gắn xong thì không thấy gợi ý, cho tới khi rê ra rồi rê lại. Khoảng ấy là 0,3–0,6 s trên
máy dev này, ước 1–3,5 s trên máy chậm 4–6 lần. Đây là việc của màn. Chủ kho quyết có mở hàng riêng không.

## Đặc tả UX

Không có: hàng không chạm giao diện (sổ ghi `bỏ đặc-tả-UX`).
