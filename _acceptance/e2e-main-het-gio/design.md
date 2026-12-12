# Thiết kế: e2e-main-het-gio — bài đi nút hết giờ trên job e2e của main

Hàng `e2e-main-het-gio` (dãy C, đợt `studio`), PR #217, nhánh `fix/e2e-main-time-budget`. Mặt chạm: chỉ bài kiểm
(`tests/e2e/nut-cho-do.ts`, `tests/e2e/may-giu-nut.spec.ts`) và một dòng nhật ký wiki. Không đổi mã sản phẩm.

## Vấn đề

Job `e2e` chạy trên main (chỉ khi đẩy lên main, không chạy trên PR). Nó đỏ vì các lượt đi nút của lane không phiên
(`may-giu-nut.spec.ts`, mỗi lượt là một màn × vai × khổ) chạm hạn 30 giây của tệp.

Đo trên hai lượt job của main. Có 80 lượt đi, mỗi lượt có hai số đo. Số giây lấy từ nhật ký job:

| Lượt job | Đầu main | Lượt đi nút đỏ |
|---|---|---|
| 48737010193 | `1c411a0d` | contacts×TeamLead [414] 33,0 s · [1024] 34,4 s · [1440] 34,2 s · inventory×ListAgent [1440] 33,5 s |
| 48825648935 | `af1b22f8` | contacts×TeamLead [414] 32,6 s · [1440] 33,7 s |

Hai nguyên nhân, cả hai đã sửa trong hai commit của nhánh (`42b5d3b6`, `4f52e23e`):

1. **Chờ hết 3 giây cho mỗi nút mở trong ngăn hồ sơ.**
   - Ngăn hồ sơ tự nó là một `role="dialog"`, và đứng mở suốt lượt đi các nút mở của nó.
   - `dongLop` cũ chờ lớp *đầu tiên* đang hiện biến mất. Lớp ấy là ngăn hồ sơ, nên mỗi lần đóng chờ hết 3 giây rồi bỏ.
   - Bản sửa: đếm số lớp `before` trước khi bấm, rồi chỉ chờ lớp thứ `before` — lớp do chính nút ấy mở.
2. **Lượt đi Bảng hàng và Liên hệ ở khổ máy tính dài hơn 20 giây.**
   - Đó là ngưỡng mà tệp đã dùng để cấp 60 giây (chú thích của `NUT_BI_CHE`: «the walks that took over 20 s»).
   - Bản sửa: tập `NUT_MO_MOI_DONG` = mỗi màn đọc `?role=` × mỗi vai của sổ × 1024, 1440, dựng từ sổ, không viết tay.
   - Lượt của tập này và lượt của `NUT_BI_CHE` được 60 giây; điều bài khẳng định không đổi, không thử lại.

## Điều phát hiện khi đọc lại trên main `a4d0ce1b`

- Main (hàng 13a) thêm `contacts` vào `ROLE_SCREENS`. Sau khi gộp main vào nhánh, tập 60 giây ở khổ máy tính cũng phủ
  Liên hệ ở mọi vai, nhưng chú thích của tập vẫn chỉ nói «the walks of the sample grid».
- contacts×TeamLead [414] đỏ ở cả hai lượt job, mà không tập nào của nhánh phủ nó. contacts×ListAgent [414] (25,2 s) và
  contacts×BuyerAgent [414] (27,0 s) xanh nhưng đã quá ngưỡng 20 giây của tệp.

Bảng mọi lượt đi quá 20 giây ở ít nhất một lượt job (số lớn nhất của hai lượt), và hạn sau thay đổi:

| Lượt đi | Lớn nhất | Hạn trên main | Hạn sau hàng này |
|---|---|---|---|
| contacts × TeamLead · 360 | 39,8 s | 60 | 60 |
| contacts × TeamLead · 1024 / 1440 | 34,4 / 34,2 s | 30 | 60 |
| contacts × BuyerAgent · 360 | 33,7 s | 60 | 60 |
| inventory × ListAgent · 1440 | 33,5 s | 30 | 60 |
| contacts × TeamLead · 414 | 33,0 s | 30 | 60 (Hỏi-1) |
| contacts × ListAgent · 360 | 32,6 s | 60 | 60 |
| inventory × mọi vai · 1024 / 1440 (7 lượt còn lại) | 24,7–29,5 s | 30 | 60 |
| contacts × BuyerAgent · 414 | 27,0 s | 30 | 60 (Hỏi-1) |
| contacts × ListAgent, BuyerAgent · 1024 / 1440 | 23,6–26,3 s | 30 | 60 |
| sent × khach · 360 | 25,3 s | 60 | 60 |
| contacts × ListAgent · 414 | 25,2 s | 30 | 60 (Hỏi-1) |

Lượt đi không quá 20 giây ở lượt job nào nhưng được 60 giây vì tập dựng từ sổ: contacts × CompanyAdmin · 1024 / 1440
(16,5–17,8 s) (Hỏi-2).

## Phương án

- **Giữ hai sửa của nhánh** (chờ đúng lớp; tập 60 giây dựng từ sổ). Không đổi điều bài khẳng định, không thêm thử lại,
  không `test.slow`.
- **Hỏi-1 (khuyến nghị: làm trong #217).** Thêm contacts × ListAgent, BuyerAgent, TeamLead · 414 vào danh sách 60 giây,
  theo đúng ngưỡng 20 giây tệp đã dùng; sửa ở `may-giu-nut.spec.ts`, trong vùng hàng, không chạm tệp ngoài vùng.
  - Lối khác: tách thành hàng riêng.
  - Giá của lối khác: sau khi #217 gộp, job e2e của main còn đỏ ở contacts×TeamLead [414], và thêm một vòng PR.
- **Hỏi-2 (khuyến nghị: giữ tập dựng từ sổ, viết lại chú thích).** Tập khổ máy tính giữ dạng `ROLE_SCREENS × ROLES ×
  {1024, 1440}`, chú thích ghi Liên hệ và số đo của nó.
  - Giá: hai lượt contacts × CompanyAdmin ở khổ máy tính được 60 giây dù chưa cần; nếu chúng treo thì 60 giây mới đỏ
    thay vì 30.
  - Lối khác: chỉ `inventory`, rồi kê tay contacts×TeamLead [1024] và [1440].
  - Giá của lối khác: danh sách viết tay lệch khi sổ thêm vai hay màn đọc `?role=`.
- **Hỏi-3 (khuyến nghị: nhận mẫu hai lượt job).**
  - Danh sách dựa trên hai lượt job của main. Lượt chậm nhất còn hạn 30 giây sau hàng này là today × khach · 1440 với
    17,3 s, biên 12,7 s. Biên ấy gần gấp đôi khoảng chậm 1,3–1,4 lần đã thấy trên máy job.
  - Lối khác: chờ thêm lượt job, hay cấp 60 s cho mọi lượt trên 15 s. Giá: chậm gộp, hay nới hạn cho lượt chưa cần.
- **Hỏi-4 (khuyến nghị: không ghim lại trong #217).**
  - Hồ sơ `may-giu-nut` và `trong-chan-khung-chu-trinh-duyet` đã cũ từ trước thay đổi này. Ghim lại phải chạm vùng ngoài
    hàng (luật 31), và đòi chạy cả eval có phiên của chúng.
  - Lối khác: xin giám sát mở vùng và ghim lại trong #217. Giá: thêm một lượt làn ghim nặng.
- Số đo của hai lượt job nằm ở `so-do/luot-job-main.txt` (160 số đo), để E2 đối chiếu được sau khi nhật ký của job hết
  hạn.
- Dòng nhật ký wiki ghi điều đã sửa và điều để lại (chuan-hoa-mau AC-2 cho hàng V-2).

## Không làm

- Hai ca AC-2 của `chuan-hoa-mau.spec.ts` ở 1440: hàng V-2 (commit `4f52e23e`).
- Ca AC-6 của `cot-thu-hai-chi-noi-chon.spec.ts` ở 1024/1440: đỏ ở lượt 48737010193 do `toBeVisible`, không phải hết
  giờ; lượt 48825648935 xanh.
- Làm nhanh chính lượt đi (đọc gợi ý của nút chỉ có biểu tượng), hay tìm vì sao máy chạy job chậm hơn.
- Ghim lại hồ sơ `may-giu-nut` và `trong-chan-khung-chu-trinh-duyet`: `pr-san-sang --chi-xet` đã báo hai hồ sơ cũ trước
  thay đổi này (vùng đã trôi từ ngày ký), và lưới trước-gộp không đòi.
- Cho job `e2e` chạy trên PR.

## Đo

- Cấu trúc của `dongLop` (E1); tập 60 giây đọc từ chính mã của tệp spec khi nạp với một bản `@playwright/test` giả (E2);
  diff chỉ gồm dòng được phép (E3). Mỗi phép đo có chiều đỏ trên bản ở gốc nhánh (`git merge-base HEAD origin/main`).
- Lane không phiên chạy ở bốn khổ, không thử lại (E4), và in thời gian từng lượt đi cạnh hạn của nó.
- Lane có phiên `tests/e2e-db/may-giu-nut.spec.ts` dùng chung `nut-cho-do.ts`, nên chạy lại trên Postgres dùng-một-lần (E5).
- Giới hạn: E1 đo cấu trúc, không đo số giây tiết kiệm được; số giây chỉ được in ở E4, không thành điều kiện đạt.
- Toàn bộ `make e2e` chạy riêng trước lượt chấm (luật 35 của đợt) và đi vào gói Cổng Bằng chứng.

## Đặc tả UX

Không có: hàng chỉ chạm bài kiểm (sổ: «bỏ đặc-tả-UX»).
