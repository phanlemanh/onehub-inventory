# Vòng 1: `make e2e` đỏ một ca, đọc từ vết của Playwright

Bản chấm: `a13fa5a82`, trên Mini M6-01, 28/12/2026 từ 18:17 tới 19:13. 2.985 bài đạt, 1 đỏ, 3.234 bỏ qua.

- **Ca đỏ:** `tests/e2e/mot-khoi-mot-kieu.spec.ts:581`, khổ 1440.
- **Câu đỏ:** `the two presses came too far apart` · `Expected: < 600` · `Received: 828` (phép so ở dòng 431).
- **Phép ấy canh gì:** nhịp bấm của chính bài. Hai lần bấm cách nhau quá 600 ms thì lần đo không có giá trị. Bài đã tự thử lại một lần, cả hai lần đều quá mức.
- **Vì sao quá mức:** bài lấy giờ sau khi lệnh bấm thứ hai trả về, nên tính cả lúc trang vẽ lại. Trong vết, riêng lệnh bấm thứ hai ở lần thử lại mất 434 ms. Máy lúc 19:09 ở tải 13 tới 15.
- **Sản phẩm trong hai lần ấy:** phép `a press at once at another place is lost` đạt cả hai lần, tức nút gọi có mở. Vì hai lần bấm cách quá xa nên không tính đó là đã đo.
- **Chưa đo ở vòng này:** nửa sau của bài, bấm lại đúng chỗ cũ, chưa chạy tới ở khổ 1440.
- **Hàng này có chạm không:** không. Ngoài hồ sơ và nhật ký wiki, nhánh chỉ đổi `ci.yml` và `tests/ci-yml-patch.test.ts`.

## Lần mở đầu bị dừng

Vòng 1 được mở lần đầu lúc 18:02 và dừng lúc 18:07, không có phán quyết. `make check` đỏ với `TS2307` ở `.next/types/validator.ts` vì máy chấm
còn tệp dựng của một hàng khác. Đó là lỗi chuẩn bị máy, không phải lỗi của mã. Dựng lại `.next` ở máy ấy rồi mở lại lúc 18:09;
kết quả ghi trong báo cáo là của lần mở lại.
