---
type: decision
title: Mac mini M6 là máy mở rộng của Mac Studio; chạm giới hạn thì sửa cách làm
links:
  [
    docs/van-hanh/mac-mini.md,
    wiki/decisions/0073-mac-mini-grading-machine.md,
    wiki/decisions/0067-hai-may-hai-dot.md,
  ]
sources:
  [
    "user, 2026-12-14 («M6 luôn ổn định tôi muốn M6 là máy mở rộng của Studio … Hãy làm quá tải rồi tối ưu.»)",
    "user, 2026-12-14 («Theo khuyến nghị», sau bảng mười câu điền sẵn của phiên đối chiếu cụm máy)",
    "buổi đo trên Mac mini, 2026-12-14, commit bd076843 (nhật ký và bảng số nằm ngoài kho, ở thư mục chạy của đợt)",
    "sổ sự kiện của đợt studio, 2026-12-11 tới 2026-12-14",
  ]
---

# 0081 Mac mini M6 là máy mở rộng của Mac Studio; chạm giới hạn thì sửa cách làm

## Status

Accepted, 2026-12-14. Bổ sung [quyết định 0073](0073-mac-mini-grading-machine.md): vai của mini rộng hơn «máy chấm thứ
ba», và cách chia việc giữa hai máy theo bản dưới đây.

## Context

Từ 11/12 mini chạy lượt ghim lại và đường nền qua khe máy phụ của kit điều phối; trong ba ngày sổ sự kiện ghi 34 lượt khe
phụ xong và 5 lượt hỏng. Tài liệu và ghi chú của đợt vẫn viết rằng mini «chỉ 16 GB» nên không nhận thêm vai. Chủ kho bác
cách nói ấy ngày 14/12: mini luôn ổn định, đủ cho hầu hết việc; khi một việc chạm giới hạn thì đó là cách làm chưa tối ưu,
và đó là việc máy phải giải. Lời giao: làm quá tải rồi tối ưu.

Buổi đo ngày 14/12 trên mini (12 nhân, 16 GB), một commit, khe phụ trống trong lúc đo:

| Phép đo                                               | Số                                                                          |
| ----------------------------------------------------- | --------------------------------------------------------------------------- |
| Một bộ `make e2e` chạy một mình                       | 26,4 phút, 2320 bài đạt, tải trung bình 8,7, áp lực bộ nhớ mức thường       |
| Bốn bộ `make e2e` chạy chồng, rồi `make check`        | 95 phút, không bộ nào xong, 23–37 bài đỏ mỗi bộ; swap gần 10 GB; máy tự hồi |
| Cùng khối việc ấy chạy nối đuôi                       | khoảng 105 phút, xanh                                                       |
| `make check` từng chân                                | vitest 132 s · lint 21 s · typecheck 3 s · còn lại 9 s                      |
| Tải máy trong bộ e2e chạy một mình                    | phút 0–16: 9–15 · phút 18–26: 2–3,6                                         |
| Chia đôi bộ e2e theo số bài (`--shard=1/2` và `2/2`)  | 7,8 phút và 21,9 phút                                                       |
| Vitest dùng lại tiến trình (`--no-isolate`)           | 128 s so với 123 s, thêm 22 bài đỏ                                          |
| Bộ e2e trên bản build (`next build` rồi `next start`) | máy chủ tự dừng: bản production không chạy khi thiếu cấu hình thật          |

Đọc số: nhân hết trước bộ nhớ; chạy chồng không thêm sản lượng; một phần ba đồng hồ của bộ e2e là máy chờ một tệp bài
chạy nối đuôi (`tools/e2e_templates/suite.ts` ở cỡ màn 1440, 577 giây).

## Decision

- **Mini là máy mở rộng của Mac Studio.** Mac Studio là máy chủ của đợt: giữ GitHub, phiên giám sát, dãy viết mã, lượt
  chấm S4 có tác tử và mọi eval `ui-check`. Mini chỉ tính toán: `make check`, trọn bộ `make e2e`, lượt ghim lại, đường
  nền, phép đo.
- **Chạm giới hạn thì sửa cách làm.** Không ghi «16 GB» hay «máy yếu» làm kết luận. Thứ tự: làm quá tải, đo, tối ưu, và
  ghi số đo.
- **Mini chạy một việc nặng một lúc.** Số đo trên cho thấy chạy chồng không lợi. Lượt ghim lại và đường nền do bộ phát
  lịch giao qua khe máy phụ; việc nặng khác do dãy tự chạy sau khi giám sát báo mini rảnh.
- **Chưa mở chế độ «bản build cho bài thử».** Bản production không chạy khi thiếu cấu hình thật và không bật dữ liệu mẫu;
  giữ nguyên. Xét lại sau khi sửa cái đuôi nối tiếp của bộ e2e.
- **Mini không đăng nhập `gh`** và không giữ khoá GitHub; nó chỉ đọc kho công khai bằng `git fetch origin`.
- **Gói dùng chung cho các cụm máy là phần `may_phu` của kit**, không dựng gói riêng. Khoá hẹp cho khe phụ và địa chỉ
  tĩnh cho cáp Thunderbolt làm sau: khoá khi kit có lệnh cổng, địa chỉ khi chủ kho ngồi ở mini.
- **MacBook Pro giữ đợt riêng** tới hết mốc 21/12 ([quyết định 0067](0067-hai-may-hai-dot.md)), rồi xét lại. Việc nặng
  của dự án khác trên Mac Studio: đo một ngày rồi mới quyết.

## Consequences

- Sổ tay [Mac mini](../../docs/van-hanh/mac-mini.md) ghi cách chia việc mới, khe máy phụ và số đo tải.
- Việc kế là sửa cái đuôi nối tiếp của bộ e2e rồi đo lại; chờ đợi khoảng 17–18 phút thay cho 26,4. Chưa đo.
- Đổi `tsc` hay ESLint sang bản viết lại bằng ngôn ngữ biên dịch không đáng làm lúc này: hai chân ấy cộng lại 24 giây.
- Kit nhận một hạt giống từ buổi đo: ghi giây của từng lệnh và đường cong tải trong sổ của làn, cùng ba khe còn lại của
  khe máy phụ (kho delivery-loop, PR 146).
- Tách lượt chấm S4 thành phần máy trên mini và phần tác tử trên Mac Studio là việc của kit, sau mốc 21/12.
