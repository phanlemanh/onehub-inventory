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
  Tệp ấy nằm ngoài ranh giới của dãy, nên mục này đi sang hàng mới.

## 2. Gốc lỗi — cùng họ lần hai

Lượt 2 và lượt 3 đều đỏ ở AC-3 vì cùng một lý do: AC-3 đo «cả lớp trên main lúc làm», mà main đi tiếp nhanh hơn một
hàng sửa kịp. Từ 29/11 tới nay, các dãy khác thêm 36 tệp C5 và 212 phép C1/C2. Gỡ hết trong dãy V phải chạm 26 hồ sơ đã
ký, `db/scripts`, `mk/db.mk` và `_acceptance/config.yaml` — tất cả ngoài ranh giới — rồi ghim lại khoảng 28 hồ sơ. Trong
lúc ấy main lại thêm. Sửa gốc thật là một chốt máy chặn dáng mới vào kho, cộng một lần quét lại. Đó đúng là việc của hàng
mới «Quét lại cả lớp bài đo trên main hiện tại» mà anh đã cho mở.

## 3. Ba lối — cả lối 1 và lối 2 đều cần lượt 4, vượt trần 3

| Lối | Làm gì | Anh tốn gì |
|---|---|---|
| **1 — máy khuyên** | AC-3 và AC-6 đo trên main 29/11 (d14549be, commit bảng lớp ghi). Mọi chỗ main thêm sau ngày ấy chuyển sang hàng mới, có tên trong Known limits. Sửa AC-5 (ii). Hai bài cơ sở dữ liệu mang dáng sự cố: sửa luôn nếu G nới ranh giới thêm 2 tệp, không thì đưa lên đầu hàng mới. | Ký lại Cổng Phạm vi, một lượt 4 (~36 phút), rồi làn ghim 5 hồ sơ. |
| 2 — thẻ của kit khuyên «chấm thêm một lượt» | Sửa hết 36 tệp và 212 phép ở 28 hồ sơ, không thu phạm vi. | Không vừa một lượt. Phải nới ranh giới rất rộng và ghim lại khoảng 28 hồ sơ, trong khi main tiếp tục thêm. |
| 3 | Dừng vòng, giữ nhánh và hồ sơ. | Trang luật chấm và dòng AGENTS.md chưa vào kho. |

**Vì sao máy khuyên khác thẻ của kit:** kit đọc «mỗi lượt hỏng một chỗ khác» và cho rằng vòng đang tiến. Hai lượt cuối đều
hỏng ở AC-3, cùng một gốc; một lượt nữa mà không thu phạm vi sẽ lại đỏ ở đúng chỗ ấy.

## Dòng trả lời

Máy khuyên: lối 1 · nới ranh giới 2 tệp.

```text
Lối ra: ___   (1 · 2 · 3)
Hai bài CSDL mang dáng sự cố: ___   (sửa ở hàng này, G nới ranh giới 2 tệp · đưa lên đầu hàng mới)
```
