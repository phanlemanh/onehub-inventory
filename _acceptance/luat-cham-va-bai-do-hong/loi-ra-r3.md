# Lối ra sau lượt chấm 3 — luat-cham-va-bai-do-hong

Lượt 3 chấm trên commit 6340eb62 (nhánh chứa main 701f309a), chấm lại toàn bộ, 36 phút. Lượt 3 là lượt cuối theo trần
3 lượt. AC-3 đỏ lần thứ hai cùng một họ lỗi, nên máy không tự chấm tiếp.

## 1. Kết quả

- **Xanh:** 9/9 phép máy. Ba bộ kiểm của kho (kiểm tra chung, dựng bản, kiểm trình duyệt) cũng xanh.
- **Trả về** vì 3 lỗi trong hợp đồng:
  1. **AC-3 (hai lỗi, cùng một gốc):** bảng lớp được viết và được so trên main ngày 29/11 (d14549be). Phép E3 không so cây
     hiện tại với bảng. Main hiện tại có thêm:
     - 36 tệp mang dáng «thiếu tên dãy thì rơi sang dãy khác» (C5): 26 tệp `rang/chay.sh` của các hồ sơ khác,
       `db/scripts/bai-do.sh`, `db/scripts/doc-lai-tep.ts` và 8 bài kiểm mới;
     - 212 phép «thước điểm rẽ nhánh / đọc kho đang sống» (C1, C2) ở 28 hồ sơ.

     Trong 8 bài kiểm mới có hai bài cơ sở dữ liệu (`tests/db/cach-ly-hai-luot.db.test.ts`,
     `tests/db/migrate-so-thieu.db.test.ts`) mang đúng dáng sự cố của hàng (chạy migrate.sh trên dãy khác). Hai bài này
     cũng làm vế «mọi chỗ gọi đã đặt DB_LANE» của AC-6 không còn đúng trên main hiện tại.
  2. **AC-5 (ii):** số ô so màu được tính từ chính danh sách đem so. Vì vậy nhánh đỏ «đo thiếu ô» không bao giờ chạy. Sửa
     nhỏ: ghi sẵn con số 32 mà anh đã xác nhận «không nới».
- **E7j (hội đồng chưa kết luận):** hội đồng chỉ còn vướng câu «thời hạn 30 s lên 60 s có phải nới không». Anh đã trả lời
  câu này ở thẻ trước là «không nới». Lời ấy được ghi vào ô người quyết lúc ký; máy không tự ghi.
- **8 mục ngoài hợp đồng:** 7 mục máy đề xuất ghi Known limits, 1 mục không sửa (dòng AGENTS.md đi chung gói). Mục nặng
  nhất: bài «mọi lệnh cơ sở dữ liệu tự đặt dãy» nhận cả lệnh có mặc định `${DB_LANE:-…}` trong `_acceptance/config.yaml`.
  Tệp ấy nằm ngoài ranh giới của dãy (và trong danh sách cấm chạm), nên mục này đi sang hàng mới.

## 2. Gốc lỗi — cùng họ lần hai

Lượt 2 và lượt 3 đều đỏ ở AC-3 vì cùng một lý do: AC-3 đo «cả lớp trên main lúc làm», mà main đi tiếp nhanh hơn một
hàng sửa kịp. Từ 29/11 tới nay, các dãy khác thêm 36 tệp C5 và 212 phép C1/C2. Gỡ hết trong dãy V phải chạm 26 hồ sơ đã
ký, `db/scripts`, `mk/db.mk` và `_acceptance/config.yaml` — tất cả ngoài ranh giới — rồi ghim lại khoảng 28 hồ sơ. Trong
lúc ấy main lại thêm. Sửa gốc thật là một chốt máy chặn dáng mới vào kho, cộng một lần quét lại. Đó đúng là việc của hàng
mới «Quét lại cả lớp bài đo trên main hiện tại» mà anh đã cho mở.

## 3. Lượt 4 khác lượt 3 ở đâu

Lượt 3 đã thu về 4 hồ sơ, nhưng AC-3 vẫn hứa «đúng cả lớp trên main lúc làm», mà main thì cứ đi tiếp. Lối 1 đổi
chính lời hứa ấy: **«đúng cả lớp như main ngày 29/11; mọi chỗ main thêm sau ngày ấy đã có tên trong một danh sách, và
có hàng nhận làm tiếp»**. Lời hứa mới không còn đổi theo main, nên lượt 4 không đỏ lại ở chỗ cũ.

## 4. Danh sách chuyển sang hàng mới — máy sinh

Tệp `chuyen-hang-moi.tsv` của hồ sơ này do máy quét main 701f309a sinh ra, trừ mọi chỗ bảng lớp đã có. Gồm 890 dòng:
36 tệp mang dáng «rơi sang dãy khác» (C5), và 212 phép kiểu so với nhánh đang chạy (C1, C2) ở 28 hồ sơ. Hàng
«Quét lại cả lớp bài đo trên main hiện tại» nhận nguyên tệp này làm đầu vào. Known limits của hợp đồng sẽ trỏ tệp,
không chép con số tay.

## 5. Hai bài cơ sở dữ liệu sửa ngay ở hàng này

G đã nới ranh giới dãy V thêm hai tệp: `tests/db/cach-ly-hai-luot.db.test.ts` và
`tests/db/migrate-so-thieu.db.test.ts`. Hai bài này mang đúng dáng sự cố «chạy migrate.sh trên cơ sở dữ liệu của dãy
khác», nên không để chờ hàng mới. Máy đã soát mọi hồ sơ đã ký: **không hồ sơ nào khai hai tệp này** trong phạm vi bài
đo, nên sửa chúng không làm hồ sơ nào phải ghim lại thêm. Tổng số hồ sơ phải ghim vẫn là **5**.

## 6. Ba lối — lối 1 và lối 2 đều cần lượt 4, vượt trần 3 lượt nên cần lời anh

| Lối | Làm gì | Anh tốn gì |
|---|---|---|
| **1 — máy và G khuyên** | Viết lại AC-3 và AC-6 như mục 3. Đưa danh sách ở mục 4 vào Known limits. Sửa AC-5 (ii) và hai bài cơ sở dữ liệu ở mục 5. | Ký lại Cổng Phạm vi, một lượt 4 (khoảng 36 phút), rồi một lượt ghim lại 5 hồ sơ. |
| 2 — thẻ của bộ công cụ chấm khuyên «chấm thêm một lượt» | Sửa hết 36 tệp và 212 phép ở 28 hồ sơ, không thu phạm vi. | Không vừa một lượt. Phải nới ranh giới rất rộng và ghim lại khoảng 28 hồ sơ, trong khi main tiếp tục thêm. |
| 3 | Dừng vòng, giữ nhánh và hồ sơ. | Trang luật chấm và dòng AGENTS.md chưa vào kho. |

**Vì sao máy khuyên khác thẻ của bộ công cụ chấm:** thẻ đọc «mỗi lượt hỏng một chỗ khác» và cho rằng vòng đang tiến.
Thật ra hai lượt cuối hỏng cùng một chỗ là AC-3, nên chấm thêm mà không thu phạm vi sẽ lại đỏ ở đó.

**Trước khi xin lượt 4** (luật «đỏ hai lần cùng họ thì chứng gốc trước»), máy làm hai việc và gửi G kết quả:
- một người đọc ngữ cảnh sạch đọc AC-3, AC-6 bản mới trên đúng commit sẽ chấm, và phải kết luận «không còn câu nào sai
  trên cây»;
- phép E3 phá thử: cấy một dáng mới không có trong bảng lẫn danh sách chuyển, và E3 phải đỏ.

## Dòng trả lời

Máy và G khuyên: lối 1. Câu «30 s lên 60 s có phải nới không» của hội đồng được ghi theo lời anh lúc ký Cổng Bằng
chứng.

```text
Lối ra: ___   (1 · 2 · 3)
```
