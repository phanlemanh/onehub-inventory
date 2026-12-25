# Thiết kế: thong-bao-khong-che-menu — bài Review Focus 5 không còn bấm vào thông báo

Dãy K (Studio), đợt `studio`, nhánh `fix/thong-bao-khong-che-menu` từ main `847db93ac`. Nguồn: thẻ Cổng Bằng chứng của
DT-2, mục Ngoài-9, chủ kho ký «mở hợp đồng mới». G duyệt hàng (K-3). Chẩn đoán: K-2112-13. Nháp một trang nằm trong
thư mục ghi chú của G (`K-dt2-ngoai9-nhap-hop-dong.md`).

## Vấn đề

`tests/e2e-db/san-sang-ban.spec.ts:166` (Review Focus 5), khổ 1440, bước «Xoá ảnh» bấm lặp tới hết 90 giây. Ở cây
DT-2 `500f6222a` bài đỏ 3/5 trên Mini M6 (chứng của C). Main và cây 18d xanh. Trên Studio cùng commit, mình chạy 30 lượt
đều xanh: chạy thường, CPU ×6, trễ máy chủ 2,5 s.

## Nguyên nhân (đã đo, K-2112-13)

| Điều đo | Số |
|---|---|
| Thông báo lỗi, khi hồ sơ có chân 69 px | y = 734–807, x = 1060–1416 |
| Thông báo lỗi, khi không có chân | y = 803–876 |
| Nút «…» của ảnh 2, giữa các lượt | y = 456 … 744 |
| Mục «Xoá ảnh» so với nút | thấp hơn 121 px khi menu mở xuống; menu lật lên khi gần đáy |

- **Thông báo được nâng.** Bản 3g (`src/components/candidate/record-footer.ts`) đẩy thông báo lên trên chân hồ sơ.
- **DT-2 mở rộng chân.** DT-2 AC-1 cho chân hiện ở mọi trạng thái với người giữ căn, nên thông báo bị nâng cả ở ca RF5
  (tin «Incomplete»).
- **Bài kiểm.** Vị trí ô ảnh đổi theo từng lượt. Khi «Xoá ảnh» rơi vào dải của thông báo, Playwright đưa con trỏ lên thông
  báo. Sonner 2.0.8 dừng đếm giờ khi con trỏ nằm trên thông báo (`node_modules/sonner/dist/index.mjs:667`), nên thông báo
  không bao giờ tắt.
- **Sản phẩm, mức nhẹ.** Người thật ở khổ 1440 cũng bị che như vậy cho tới khi dời chuột chừng 4 giây. Không chạm dữ
  liệu, quyền hay dữ liệu cá nhân.

## Cách sửa (lối A, máy khuyên)

1. Thêm một hàm vào `tests/e2e-db/anh-can-the-gioi.ts`: dời con trỏ về góc trên trái, rồi chờ mọi thông báo biến mất
   (`toHaveCount(0)`). Đây là đúng cách một người làm khi bị che. Tiền lệ gần giống: chủ kho «Cho sửa» một bài đo khác
   bằng cách chờ thông báo tắt hẳn (sổ `luat-cham-va-bai-do-hong`, dòng `d-20261211T224614Z-38`). Tiền lệ ấy không quyết
   bài này, nên lối A là Hỏi-2 trên thẻ.
2. Review Focus 5 gọi hàm ấy ngay trước bước ghi ảnh. Mọi khẳng định giữ nguyên: lời từ chối lần hai vẫn hiện, ảnh vẫn
   còn hai.
3. Spec mới `tests/e2e-db/thong-bao-che-menu.spec.ts` (1440) dựng đúng ca bị che, có hai chiều trên cùng một chỗ:
   - **Ép vị trí.** Bài đo khoảng cách giữa nút và mục, cuộn hồ sơ để tâm mục nằm giữa thông báo, rồi kiểm lại bằng
     `elementFromPoint`. Nếu không đặt được thì đỏ với câu «điều kiện chưa đạt: mục menu không nằm dưới thông báo».
   - **Chiều đỏ.** Bấm chuột (`page.mouse.click`) vào đúng tâm mục đã đo. Bài đếm ngay trong trang: mục nhận 0 sự
     kiện, thông báo nhận cú bấm. Không có yêu cầu ghi, không có lời từ chối mới, ảnh còn hai, vị trí cuộn và nút «…»
     giữ nguyên. Menu đóng, vì đó là một cú bấm ra ngoài menu (Base UI: `MenuRoot` `outsidePress` trả `true`). Đây là
     bằng chứng giới hạn sản phẩm còn đó. Không
     dùng cú bấm của locator, vì cú bấm ấy tự cuộn mục và thử lại nên có thể né được thông báo (gap-probe P1).
   - **Chiều xanh.** Sau hàm ở bước 1, menu mở lại từ cùng nút «…» ở cùng vị trí cuộn. Tâm mục nằm trong khung cũ của
     thông báo, và không còn gì che. Cú bấm thật vào «Xoá ảnh» xong trong 5 s. Lời từ chối lần hai hiện, ảnh còn hai.
   - **Đọc vị trí khi menu đã đứng yên.** Menu trượt vào khi mở, nên mọi lần đọc vị trí chờ hai lần đọc liền nhau giống
     nhau. Trước khi mở menu, bài cuộn nút «…» lên cao (y = 300). Nếu không, menu bật lên trên và vòng cuộn đẩy nút ra
     ngoài khung nhìn.
4. Phép soi chênh lệch (chép từ `on-dinh-bai-chap-chon`): chỉ ba tệp bài kiểm và thư mục hồ sơ đổi, không bỏ dòng
   `expect` nào, không thêm `retries`, `test.slow`, `setTimeout` của test hay `skip`, `only`.

## Lối B (Hỏi-1 cho chủ kho)

Menu mở sau một thông báo luôn bấm được: lớp menu nằm trên thông báo, hoặc thông báo nhường chỗ khi có menu mở.

- **Ràng buộc.** Phải sửa ngoài `src/components/ui`, vì vendor không sửa (skill inventory-ui).
- **Chỗ đổi.** Lớp phủ của cả app: menu, hộp thoại, thông báo.
- **Giá.** Một quyết định thiết kế toàn app, phép đo ở bốn khổ, khoảng một lượt chấm.
- **Máy khuyên không làm ở vòng này.** Ảnh hưởng nhẹ, và thông báo của cả app đều cư xử như vậy.

## Rủi ro

- Ép vị trí dựa vào việc hồ sơ cuộn được. Nếu hồ sơ quá ngắn để cuộn, bài đỏ có tên ở bước điều kiện chứ không xanh
  giả.
- Chờ thông báo tắt thêm khoảng 4 giây cho mỗi lượt RF5.

## Máy và cây chấm

AC-4 chấm trên Mini M6 (máy từng đỏ 3/5), ở cây có chân hồ sơ của DT-2: có thư mục `_acceptance/ghi-cuoc-goi-moi-trang-thai/`. Bản đầu đòi chứa `500f6222a`, nhưng nhánh DT-2 đã dựng lại (đầu nhánh 20282ddd1 không chứa commit ấy). Nhánh gộp main sau khi DT-2
và #385 vào; cây chưa có DT-2 thì E4 thoát 2, không xanh rỗng. Bài cũ chạy kèm làm đối chứng thông tin, vì ở Studio nó
xanh 30/30.

## Cặp phá ép vị trí (Mini M6, cây DT-2 `500f6222a`, 21/12 03:24Z)

Nút «…» của ảnh 2 được cuộn tới y = 620, nên «Xoá ảnh» mở ở y = 741 (cao 28). Mỗi cây chạy 3 lượt, `--retries=0`. Tải
máy 1,6–3,5.

| Cây | Thông báo (y) | Phần tử trên cùng tại tâm mục, sau 150 ms và 750 ms | «Xoá ảnh» bấm lọt sau | Kết quả |
|---|---|---|---|---|
| A — như DT-2 (thông báo nâng 69 px) | 734–807 | thông báo (3/3) | 4,7–5,4 s | 3 passed |
| C — giữ chân, thông báo không nâng | 803–876 | mục menu (3/3) | 1,3–2,0 s | 3 passed |

- **Điều kiện che có thật và tất định.** Khi mục rơi vào dải 734–807, thông báo nằm trên nó. Không nâng thông báo thì
  hết che.
- **Bài cũ không đỏ vì cú bấm của locator chờ.** Cú bấm của locator thử lại cho tới khi thông báo tự tắt (khoảng 4 s,
  vì con trỏ chưa nằm trên thông báo). Bài cũ chỉ đỏ khi con trỏ đã nằm sẵn trên thông báo, vì sonner dừng đếm giờ.
- **Hệ quả cho bài mới.** Chiều đỏ của AC-2 phải là `page.mouse.click` vào tâm mục, không dùng cú bấm của locator.

## Đo thử ở S3 (Studio, s4 trống, mỗi lần một lượt, 21/12 04:50–05:10Z)

| Lượt | Kết quả | Điều học được |
|---|---|---|
| 1 | Chiều đỏ đạt, chiều xanh không thấy «Xoá ảnh» | Vế «menu còn mở» qua được chỉ vì menu còn đang chạy hiệu ứng đóng; Base UI đóng menu khi bấm ra ngoài |
| 2 | Chiều xanh mở menu ở chỗ khác | Cú bấm của locator vào «…» tự cuộn; mở lại bằng bàn phím, cuộn về chỗ cũ |
| 3 | Chiều xanh đọc lệch 8–10 px | Menu trượt vào khi mở; thêm bước chờ đứng yên; mở lại có thể lệch vài px nên so bằng khung thông báo cũ |
| 4 | Xanh: thông báo nhận 3 sự kiện, mục 0; chiều xanh bấm xong sau 127 ms | — |

## Lượt thử trước vòng chấm (Mini M6-01, mã `9bdee3f7a`, main `3806429ea`, 24/12 01:02–01:14)

Đây là lượt thử, không phải vòng chấm. Vòng chấm chạy trên Mini M6 như AC-4 ghi. E1, E2 chạy cùng lúc với E4; mỗi lượt
Playwright có cơ sở dữ liệu, cổng và thư mục dựng riêng.

| Phép | Mã thoát | Kết quả |
|---|---|---|
| E1 | 0 | Review Focus 5 xanh ở 1440 và 360 |
| E2 | 0 | ca bị che, hai chiều, xanh |
| E3 | 0 | 10/10 chiều đỏ đúng thông điệp |
| E4 | 0 | 20/20 ở 1440, 5/5 ở 360, 10/10 bài mới; bài cũ đỏ 4/20 |
| Năm tệp bài dùng `anh-can-the-gioi.ts`, bốn khổ | 0 | 37 đạt, 43 bỏ qua, 0 đỏ |

- **Đối chứng nói được gì.** Bài cũ, cùng cây và cùng máy, còn chập chờn: 4 trong 20 lượt đỏ, đều hết 90 giây như lỗi
  gốc.
- **Đối chứng không nói được gì.** Log của bốn lượt đỏ không ghi vì sao cú bấm không xong (0 dòng «intercepts pointer
  events»). Kết luận «thông báo che mục menu» dựa vào E2 và cặp phá ép vị trí ngày 21/12, không dựa vào đối chứng này.

## Lượt thử sau khi ghép main (Mac Studio, mã `403b5d88d`, main `6173efabe`, 24/12 07:31–07:56)

Đây là lượt thử, không phải vòng chấm. E1, E2, E3, build và `make check` thoát 0. E4 thoát 1: RF5 1440 20/20, RF5 360 5/5,
che-menu 9/10. Lượt đỏ báo «chiều đỏ không đỏ: mục menu không còn bị che (mục nhận 3 sự kiện)».

Nguyên nhân nằm ở bài, không ở máy: `still()` coi hai lần đọc liền nhau giống nhau là đã đứng yên, trong khi thông báo
còn đang trượt lên. Đo sáu lượt: lúc bài đo, mép trên của thông báo ở 734–784; lúc hết hiệu ứng luôn ở 734. Ở lượt đỏ
mép trên là 755, tâm mục menu là 826; trượt nốt 21 px thì mép dưới thông báo lên 807, mục menu hở ra trước cú bấm.

Sửa: `still()` chờ mọi hiệu ứng chạy xong bằng hàm chung `dungYen` (`tests/e2e/dung-yen.ts`) trước mỗi lần đọc. (Bản sửa
đầu, `75b6293ac`, tự viết lệnh chờ nên `make check` đỏ ở luật «hand-written animation waits»; E4 của nó xanh.) Sau sửa, che-menu 1440 chạy 30/30
xanh, cả 30 lượt đo thông báo ở 734. Mọi điều bài kiểm giữ nguyên.

## Vòng 1 (Mini M6, mã `df4c7fbee`, 24/12 09:56–10:43): REJECT, và phần đã sửa

Mọi phép thoát 0; người soát bác vì phép đo có lỗ. Ba chỗ gốc đã sửa, mỗi chỗ có chiều đỏ:

- E4 không đọc mã thoát của Playwright và để lại báo cáo cũ. Nay xoá báo cáo trước mỗi lượt, và Playwright thoát khác 0 thì
  nhóm ấy đỏ. Vòng 1 không dính lỗ này: thư mục chạy còn trống trước vòng.
- E3 chỉ thấy `expect(` liền một dòng. Nay soi cả câu, kể cả câu Prettier viết xuống dòng.
- Chuỗi `describe.configure` không có chiều đỏ riêng. Nay có. Đã thử gỡ lần lượt từng chuỗi trong bảy chuỗi cấm khỏi phép
  soi: ma trận đỏ cả bảy lần.

Trước vòng 2, một người soát chưa biết kết luận vòng 1 thử phá bốn phép đo trên bản sao và tìm thêm sáu chỗ, đã sửa cả sáu:
đổi tên bài kiểm cũ sang `wiki/log/` thì E3 vẫn xanh (nặng nhất); khẳng định bị đưa vào chú thích, bị bọc trong `if` hay
đứng sau `return` thêm vào; tệp rỗng hay đổi quyền ngoài danh sách; tên tệp có dấu bị đỏ oan; lớp đọc mã của E1 nhận cả
lời gọi trong chú thích và lời chờ nuốt lỗi; E4 không ghi tên máy chấm. E3 nay đọc hai tệp cũ thành cây cú pháp.

Đối chứng ở vòng 1: bài cũ đỏ 6/20. Một lượt có log ghi thẳng thẻ thông báo lỗi chặn cú bấm «Xoá ảnh», thử lại 168 lần tới
hết 90 giây: đó là bằng chứng trực tiếp của nguyên nhân. Năm lượt kia chỉ ghi hết giờ, không đọc là bằng chứng.

Trong tám mục ngoài hợp đồng, năm mục cùng dạng đã sửa luôn: chốt lệch hydration nay bật ở E1, E2, E4; bộ đếm có mẫu JSON
thật cả xanh lẫn đỏ; đối chứng thiếu lượt thì nói thiếu lượt; phép đọc log của E1 có chiều đỏ. Còn lại ba mục, để người
quyết: bài mới tự bỏ qua ở ba khổ ngoài 1440 mà vẫn đếm là đạt; phép soi không bắt được mọi cách nới bài (vd kéo dài `timeout` ở
cấu hình, đổi giá trị so sánh khai ngoài câu khẳng định); E4 nhận ra cây có
DT-2 bằng hồ sơ, không bằng mã.
