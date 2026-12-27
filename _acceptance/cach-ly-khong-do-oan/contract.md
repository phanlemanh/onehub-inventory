---
schema_version: 1
feature: "Bộ kiểm cách ly giữa các sàn không đỏ oan: tra tên ca không qua ống, và áp migration một lần rồi sao ra các bản phá"
slug: cach-ly-khong-do-oan
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ci]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-24
design_doc: _acceptance/cach-ly-khong-do-oan/design.md
---

# Acceptance Contract: cach-ly-khong-do-oan

## Context

Bộ kiểm cách ly (`db/scripts/cach-ly.sh`) là bài canh luật SP-1: sàn này không đọc, không ghi được dữ liệu của sàn kia. Nó đang đỏ vì hai
lý do không dính tới cách ly. Một: nó tra tên ca qua một cái ống, thỉnh thoảng báo ca có trong danh sách là lạ (3 trong 60 lượt trên
main). Hai: nó hết giờ, vì mỗi lượt áp lại mọi migration cho từng cơ sở nháp; ca đối chứng đã chạy 309,9 giây trên trần 300.

**Được gì:** trên M6-01, bản thử chạy một lượt còn 43 giây thay vì 202. Một hàng mới thêm một migration và một tệp phá thì mỗi lượt hôm nay dài
thêm khoảng 6 giây; sau khi sửa còn dưới 1 giây (ước từ số đo của dãy U: áp một migration khoảng 0,05 giây cho mỗi cơ sở, 53 cơ sở còn 2; một tệp
phá khoảng 3,7 giây còn 0,7).

Hàng này sửa cả hai mà không nới hạn, không bớt ca, không sửa khẳng định. Sản phẩm và cơ sở dữ liệu thật không đổi.

Source input: chủ kho cho mở hàng nhỏ này sau NT-D («bài kiểm cách ly: mở hàng nhỏ, làm sau NT-D»); NT-D đã vào main. Chẩn đoán và số đo
của dãy U, 24/12/2026.

Chữ dùng ở dưới: **bộ chạy** là `db/scripts/cach-ly.sh`; **bộ chạy gốc** là tệp ấy ở điểm rẽ khỏi main; **mẫu** là cơ sở áp migration một
lần để sao ra các bản phá; **bản phá** là cơ sở nháp bị phá đúng một chỗ bảo vệ.

## Acceptance Criteria

- **AC-1** — Given danh sách ca dài hơn bộ đệm của ống (64 KiB) và ca nào cũng in `ok` đúng một lần, When bộ chạy đối chiếu, Then không có
  dòng HỎNG nào và mã 0; bộ chạy còn ống trên cùng đầu vào báo ca đầu là «ca không có trong danh sách».
- **AC-2** — Given cùng danh sách, When có thêm một ca lạ và một tên chỉ là một phần của tên có thật, Then đúng hai tên ấy bị nêu, mã 1.
- **AC-3** — Given cùng một cây mã, cùng nhãn và cùng Postgres, When chạy trọn bộ chạy gốc (chỉ thay phép tra tên ca của AC-1, vì cái ống làm
  chính nó đỏ oan) rồi bộ chạy mới, Then cả hai thoát 0, đầu ra trùng nhau từng dòng và đúng thứ tự, và số ca, số tệp phá, số dòng ghim của bộ
  chạy mới không ít hơn bộ chạy gốc. Bớt một tệp phá thì phép so đỏ và nêu tên tệp ấy.
- **AC-4** — Given N tệp migration, When chạy trọn một lượt, Then số lần áp một tệp migration đúng bằng 2 × N, và không đổi khi thêm một
  tệp phá.
- **AC-5** — Given mẫu khác cơ sở áp migration thật của chính lượt ấy ở một chỗ, When chạy, Then lượt dừng trước bản phá đầu tiên, mã khác 0,
  có dòng HỎNG nêu tên vật bị lệch, và không in dòng «ca đạt». Phép so phủ mười ba loại vật: lược đồ, bảng và dạng xem (chủ, quyền, bật và ép luật
  theo dòng, tuỳ chọn), cột (kể cả quyền cột và giá trị mặc định), chính sách (lệnh, vai, chặn hay mở, điều kiện), hàm (chủ, quyền, đặc quyền,
  cấu hình, thân), ràng buộc, trigger, chỉ mục, kiểu, quyền mặc định, phần mở rộng, sổ migration, và nội dung các dòng do migration nạp (trừ cột
  giờ và mã sinh ngẫu nhiên). 24 kiểu lệch viết trước đều bị nêu tên, loại nào cũng có ít nhất một kiểu. Hai cơ sở giống nhau thì không có dòng
  nào.
- **AC-6** — Given một thứ nằm ngoài cơ sở nên bản sao không mang theo hoặc phép so không thấy — quyền hay cấu hình ở cấp cơ sở dữ liệu do một
  migration đặt, hoặc một tệp phá đổi vai của cả cụm và để lại — When chạy, Then lượt đỏ và nêu đúng tên quyền, cấu hình hay vai ấy. Với hai thứ
  đầu, không bản phá nào được chạy.
- **AC-7** — Given một migration lỗi, When chạy, Then lượt đỏ, không có mẫu nào được tạo, mọi ca phá đều báo «không dựng được bản phá»,
  và bộ chạy không quay về cách áp lại từng cơ sở.
- **AC-8** — Given một lượt thoát khác 0 trong hai tệp bài cách ly, When bài báo lỗi, Then lời báo có nguyên các dòng HỎNG của lượt ấy.
- **AC-9** — Given hai tệp bài cách ly trước và sau khi sửa, When so, Then không hạn giờ nào tăng, không ca nào mất, không khẳng định nào
  mất hay đổi giá trị; chỉ lời báo kèm theo được đổi.
- **AC-10** — Given Studio dưới tải bốn luồng, đúng tải đã làm ca đối chứng chạy 309,9 giây: một luồng chạy hai tệp bài cách ly, ba luồng kia
  chạy các tệp khác của `tests/db`, lặp lại tới khi luồng cách ly xong, When đọc giờ từng ca, Then mọi ca cách ly xanh; ca dài nhất của
  `cach-ly.db.test.ts` không quá 150 giây (nửa hạn 300), ca hai lượt cùng lúc không quá 240 giây (nửa hạn 480); và trong lúc ấy 200 lần sao một
  cơ sở mẫu, mỗi lần ngay sau khi một phiên trên mẫu vừa đóng, không lần nào bị Postgres từ chối. Một luồng tải dừng trước luồng cách ly thì
  phép đo tự đỏ, vì nó đã đo lúc máy yên.

## Coverage

Không quét bằng skill (sổ: «bỏ coverage-scan»); không gian kê thẳng, bốn trục:

| Trục | Giá trị | AC |
|---|---|---|
| Vì sao đỏ oan | cái ống · hết giờ | AC-1, AC-2 · AC-4, AC-10 |
| Mẫu so với bản áp thật | giống · lệch trong cơ sở (13 loại vật, 24 kiểu) · lệch ở cấp cơ sở dữ liệu hay vai của cụm · không dựng được · bị từ chối sao lúc máy tải | AC-3, AC-5 · AC-5 · AC-6 · AC-7 · AC-10 |
| Bài canh có yếu đi không | ca · tệp phá · dòng ghim · đầu ra · hạn · khẳng định | AC-3 · AC-3 · AC-3 · AC-3 · AC-9 · AC-9 |
| Lượt đỏ có đọc được không | đỏ vì ca · đỏ vì mẫu lệch · đỏ vì cấp cơ sở hay vai · đỏ vì migration | AC-8 · AC-5 · AC-6 · AC-7 |

## Out of scope

- OOS-1: nới hạn, bớt ca, lọc ca, hay sửa khẳng định của bài cách ly.
- OOS-2: `db/scripts/migrate.sh`, là lệnh đưa bản lên máy thật.
- OOS-3: áp cùng cách sao cho các bài cơ sở dữ liệu khác (`scratchDb`). Có thể lợi hơn hàng này nhưng chạm mọi bài, nên là hàng riêng.
- OOS-4: luật quyền, migration, ca cách ly và tệp phá: không thêm, không sửa cái nào.
- OOS-5: các chỗ khác trong kho dùng cùng dạng ống. Đã liệt kê, chưa sửa.

## Notes

- T3 vì `db/**` nằm trong `risk_tiers.t3_paths`: có Cổng Kế hoạch, và người gộp.
- Mã chỉ viết trên cây đã có #399 và DT-11, vì cả hai đang đổi `cach-ly.sh`; số ca và số tệp phá đọc từ cây lúc ấy, không ghim số ở đây.
- Số đo của dãy U trên M6-01, main `3806429ea`: một lượt 202 giây còn 43, hai lượt cùng lúc 211 còn 45, 80 ca, 3.367 dòng đầu ra không khác
  dòng nào. Bản thử ấy chưa có các bước canh ở AC-5, AC-6 và chưa dời chỗ dựng cơ sở phiên đăng nhập. Số trên CI và trên Studio chưa đo.
- AC-10 không đạt thì báo số và hỏi chủ kho, không nới hạn.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-25:
  - Ngoài-1: Tệp lệnh của sáu phép đo (E1, E2, E4 tới E7) không đếm ca đã chạy; sau này đổi tên ca mà quên tệp lệnh thì phép đo vẫn báo đạt. Ở vòng 3 đủ ca đã chạy.
  - Ngoài-2: Cùng chỗ hở với Ngoài-1: bộ lọc tên không khớp ca nào thì vẫn thoát 0.
  - Ngoài-3: Cùng chỗ hở với Ngoài-1: phép đo chỉ biết không có ca đỏ, không biết ca nào đã chạy.
  - Ngoài-4: Ghi chú đầu tệp phép đo từng nói mỗi phép có cơ sở dữ liệu riêng; thật ra E4 tới E7 dùng chung một cái.
  - Ngoài-5: Phép đo dưới tải (E10) có thể báo đạt dù một bài gặp lỗi lúc dọn dẹp hay bị bỏ qua; lượt đã ghi có 27 trên 27 ca đạt.
  - Ngoài-6: Phép canh việc nới giờ (E9) không nhận ra hạn viết bằng phép tính; hôm nay không hạn nào bị nới.
  - Ngoài-7: Phép canh việc tắt bài (E9) không nhận ra bài bị tắt có điều kiện; ở vòng 3 các bài kiểu ấy đều đã chạy.
  - Ngoài-8: Khi bước dựng cơ sở để so bị lỗi, lượt vẫn đỏ nhưng lời báo chỉ sang chỗ khác, không nêu nguyên nhân thật.
  - Ngoài-9: Thêm một loại vật vào phép so bản sao mà quên khai trong danh sách thì bài kiểm không báo; hôm nay mọi loại đều đã thử.
  - Ngoài-10: Phép đo dưới tải (E10) không đòi hai bài chính phải thật sự chạy và đạt; lượt đã ghi có đủ cả hai.
