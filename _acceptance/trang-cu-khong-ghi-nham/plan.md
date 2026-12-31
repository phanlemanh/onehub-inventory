---
approved_by: phanlemanh@gmail.com
approved_at: 2026-12-30T13:56:57Z
---

# Kế hoạch viết mã: trang mở từ trước không ghi nhầm sang sàn khác

KÍN. Chủ kho duyệt ngày 30/12 lúc 20:56, cùng lúc với phạm vi: «Đồng ý cả bốn».

**Ý chính.** Mỗi trang nhớ nó được vẽ cho ai, ở sàn nào, và gửi kèm dấu ấy trong mọi lời ghi. Máy chủ so với phiên hiện tại; khác thì từ chối trước khi chạm dữ liệu. Hộp thư đang làm đúng cách này.

**Không làm:** không đổi bảng dữ liệu, không thêm thư viện, không sửa `.github/workflows`, không sửa hồ sơ đã ký, không sửa từng màn.

| Bước | Việc | Tệp | Kiểm bằng |
|---|---|---|---|
| 1 | Viết bài kiểm trước: bảng 40 tuyến ghi, ca khác sàn, ca khác người cùng sàn, ca dấu khớp | `tests/db/` (mới) | Phải đỏ trên mã hôm nay |
| 2 | Đưa «dấu chủ trang» về chỗ dùng chung; Hộp thư vẫn dùng như cũ | `identity/tab-owner.ts` (mới), `identity/index.ts`, `messaging/tab-owner.ts` | Bài Hộp thư có sẵn, không sửa |
| 3 | Máy chủ so dấu ở ba cửa: cửa chung, thành viên, bàn giao | `identity/runtime.ts`, `server.ts`, `members-http.ts`, `handover-http.ts` | Bài ở bước 1 xanh |
| 4 | Hộp thư giữ phép so riêng; nối và ngắt Zalo dùng cửa mới | `messaging/server.ts` | Bài bước 1 và bài Hộp thư |
| 5 | Khung gắn dấu vào mọi lời ghi; bị từ chối thì hiện hộp báo | lớp mới cạnh `layout.tsx`, `layout.tsx`, câu chữ ở `frame-copy.ts` | Bài đơn vị |
| 6 | Tải ảnh gắn dấu riêng, vì đi đường khác | `listings/ui/photos/source.ts` | Bài đơn vị |
| 7 | Bài hai trang trên bản dựng thật có Postgres, bốn khổ: «Thêm khách», «Thêm căn» và ngắt Zalo khi phiên đã sang sàn khác, gõ sau khi đổi; đổi giá, sửa ô và thêm khách khi người cùng sàn đăng nhập; ca chặn tin đổi phiên, gõ trước và gõ sau | `tests/e2e-db/` (mới), cấu hình và kịch bản chạy trên bản dựng (mới) | Đọc cả màn lẫn bảng dữ liệu; ca nào đòi hộp báo mà không có lời ghi rời trang thì đỏ |
| 8 | Bài canh tuyến mới; các bản phá | `tests/` (mới) | Mỗi bản phá đỏ đúng câu |

Dự kiến 12 tệp mã sửa hoặc thêm, cộng các tệp bài kiểm. Mỗi bước một commit; cả hàng vào `main` bằng một lần gộp, nên hoàn tác được bằng một commit.

**Việc thêm ở bước 7:** bộ trình duyệt có Postgres hôm nay chỉ chạy `next dev`. Phải thêm một đường chạy trên bản dựng, theo mẫu `tools/deploy/thu-ban-dung.sh`. Bản dựng cấm hộp mã đăng nhập giả của bộ bài, nên bài tự đặt một mã vào cơ sở dữ liệu thử rồi đăng nhập qua màn thật; So khung đã chạy được cách này ở Mini M6. Đường này CI chưa chạy; muốn CI chạy phải là việc riêng.

**Nền.** Viết mã trên `main` + #477 + ZL-8a; chấm trên nền thêm #468 và #459. Với ZL-8, hàng nào vào `main` sau thì hàng ấy ghép: khai 2 tuyến mới của ZL-8 vào bảng, và cho `createSendUnitsHandlers` trong `messaging/server.ts` dùng cửa riêng của Hộp thư. Git có thể ghép sạch mà thiếu hai việc này.

**Chỗ dễ sai nhất.** Đổi sàn ngay trong cùng trang: dấu phải đổi cùng lúc với màn. Sai chỗ này thì người vừa đổi sàn không lưu được gì tới khi tải lại. Bước 7 có ca đổi sàn rồi lưu ngay ở chính trang đó, phải lưu được.

**Dừng và hỏi lại anh** nếu phải sửa một bài đã ký cho nhẹ đi, phải chạm bảng dữ liệu, hoặc phải đổi lời báo đã duyệt.
