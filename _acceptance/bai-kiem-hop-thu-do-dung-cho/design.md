# Ba bài kiểm trình duyệt đo đúng chỗ

Chỉ sửa bài kiểm. Mốc so sánh là `main` ở `9f1141ce3`.

## Ba chỗ sai và cách sửa

| Bài | Sai ở đâu | Sửa |
|---|---|---|
| `goi-y-tra-loi-may.ts`, giờ hiện tin | Đo từ lúc định bấm, cả khi hàng chưa có trên trang | Chờ máy nhận ra hết chủ nhà; đo trong trang từ sự kiện bấm, theo từng khung hình; lúc chờ trước cú bấm có trần riêng 1 giây |
| `hom-nay-quyen.spec.ts`, `settled()` | Chỉ đợi tới lúc không có yêu cầu mới; hồ sơ còn đang đọc cũng được coi là xong | Đợi câu trả lời cuối của mọi địa chỉ đã hỏi và hết nhãn chờ; đòi có ảnh ở từng màn |
| `goi-y-tra-loi-dut.ts`, `goi-y-tra-loi-hom-nay.ts` | Bấm đúng lúc dòng «Đã ghi» tự hiện; cú bấm bị bỏ theo thiết kế | Đo hai lần: giữ lần đọc lại ở cổng trung gian của bài rồi bấm; và chờ dòng ấy hiện rồi mới bấm |

## Vì sao trần 1 giây trước cú bấm

Playwright thử bấm lại sau 0, 20, 120, 220, 720 và 1.220 ms, nên máy bận có thể mất một nhịp nửa giây. Khi mọi chủ nhà đã được nhận
ra, cú bấm muộn nhất của 60 lần đo rơi sau 54 ms, và của 30 lần đo sau đó là 31 ms (M6-01, 30/12). Trần đặt trên nhịp 720 ms và dưới nhịp 1.220 ms.

## Lối đã loại

- **Nới ngưỡng 200 ms hay tăng giờ chờ:** che đúng thứ bài phải canh.
- **Bấm «Ghi lại» lần nữa khi không có trả lời:** một cú bấm mất phải lộ ra; bấm lại thì bài không còn canh được điều ấy.
- **Đưa các bản sửa vào hồ sơ ZL-6:** hồ sơ đã ký và đã cũ; ghim lại tốn khoảng bốn giờ máy mà không chứng thêm điều gì của ba bài.

## Cách phá

`rang/pha.mjs` chép cây ra thư mục tạm, đổi một chỗ, chạy bài thật rồi đọc báo cáo. Một lần phá chỉ được tính khi mọi bài đã chạy đều
đỏ và lỗi đầu tiên mở bằng đúng câu đã ghim. Với bài cũ, tệp được lấy nguyên từ `9f1141ce3`.
