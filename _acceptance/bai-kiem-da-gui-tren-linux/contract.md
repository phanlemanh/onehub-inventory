---
schema_version: 1
feature: Bài kiểm trình duyệt của «Đã gửi» chạy đúng cả trên Linux của CI — không bớt điều đang kiểm
slug: bai-kiem-da-gui-tren-linux
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ci]
status: machine-cleared
approved_by: Phan Le Manh
approved_at: 2027-01-02
---

# Acceptance Contract: bai-kiem-da-gui-tren-linux

## Context

Phần `e2e` của CI chỉ chạy khi có gì đó vào nhánh chính. Bài kiểm của «Đã gửi» (`tests/e2e/gui-can-zalo-bon-kho.spec.ts`, hàng ZL-8) vì
thế lên Linux lần đầu ở lượt 53164361042, bản 271dc09cc, và đỏ hai chỗ:

1. **Bề rộng cột.** Bài giữ một bảng số đo trên Mac. Chromium rút gọn của Linux, bản CI dùng, vẽ một chữ số rộng 11 điểm ở khổ 1440,
   còn Mac là 10,2. Cột tính theo số chữ số, nên sáu cột rộng thêm 67 điểm và cột «Khách» hẹp đi 67 điểm. Sản phẩm không sai.
2. **Soi tương phản (axe).** Bốn bài ở 1024 và 1440 bị cắt ở hạn 300 giây. Mỗi bài đọc lần lượt cả 37 trạng thái; suy từ tốc độ của
   lượt ấy thì cần khoảng 510 giây.

Cùng lượt ấy, bài đọc lời của mọi trạng thái mất 3,5 phút trên hạn 4 phút. Ngày 31/12 máy GitHub từng chậm gấp 1,49 lần.

| Chỗ | Cũ | Mới |
|---|---|---|
| Bề rộng cột của bảng «Đã gửi» | một bảng số, của Mac | số của Mac giữ nguyên, thêm bảng số của Linux; hệ không có số thì bài đỏ |
| Sai số cho phép của bề rộng | 1 điểm | 1 điểm |
| Soi tương phản, sáng và tối | mỗi màu một bài, 300 giây | mỗi màu sáu bài, mỗi bài 300 giây; tổng mỗi màu từ 300 lên 1.800 giây |
| Đọc lời của mọi trạng thái | hạn 240 giây | hạn 480 giây |

Source input: lời giao của giám sát đợt ngày 2/1/2027.

## Criteria

- AC-1: Given bảng «Đã gửi» ở bốn khổ màn, When đo bề rộng cột trên Mac và trên Chromium rút gọn của Linux, Then bài cũ đỏ trên Linux
  ở cả bốn khổ, với đúng số của cột «Khách» mà CI đã in; bài mới xanh ở cả hai nơi, sai số vẫn 1 điểm. Một cột của sản phẩm rộng
  thêm 2 điểm (thử ở khổ 414) thì bài mới đỏ và gọi tên cột ấy, trên cả hai hệ. Hệ không có bảng số thì bài đỏ, không bỏ qua.
- AC-2: Given sáu phần soi tương phản, When kê các trạng thái mà chúng giữ, Then đủ mọi trạng thái của màn, không sót và không lặp.
  Trên Chromium rút gọn của Linux, ở 1024 và 1440, cả sáng lẫn tối, mọi phần xanh và còn dư giờ cho máy CI chậm (mức của phép
  đo ở Notes). Chữ của tin đã gửi bị làm nhạt trong sản phẩm (thử trên Mac, khổ 1440, màu sáng) thì đúng những phần có chữ ấy đỏ vì độ
  tương phản, không vì hết giờ.
- AC-3: Given thay đổi của hàng này, When so hai commit đã ghim, Then ngoài hồ sơ và nhật ký chỉ một tệp bài kiểm đổi, đúng từng dòng
  như bản kê viết sẵn (`rang/doi.txt`). Không câu kiểm nào bị bỏ, thêm đúng một câu, và chỉ một dòng hạn giờ đổi: 240 thành 480 giây. Tệp
  ấy ở HEAD không mất dòng nào và không có dòng nới nào thêm sau đó. Một câu chữ của sản phẩm bị đổi thì bài đọc lời đỏ và
  gọi tên trạng thái cùng câu ấy, không vì hết giờ.

## Coverage

Kê tay (dòng `descope` trong sổ), một trục là chỗ đã đổi của tệp: bảng số của hệ và sai số → AC-1; sáu phần → AC-2; hạn 480 giây và mọi
dòng còn lại → AC-3. Ba lỗi cài vào sản phẩm phủ ba điều bài này canh: bề rộng (AC-1), màu (AC-2), lời (AC-3).

Cả tệp ở bốn khổ trên Mac: `make e2e` của kho chạy trong lượt chấm.

## Out of scope

- OOS-1 — Làm phần `e2e` chạy ở PR, để lần sau một bài mới không lên Linux lần đầu ở nhánh chính: đó là việc của CI, hàng khác.
- OOS-2 — Ghim lại hồ sơ ZL-8. Phép E10 của nó (buổi gửi thật trên Zalo) đang cũ vì PR 493 đã sửa `send-units.ts` sau buổi thử 30/12. Hàng
  này không sửa và không che điều ấy. Tệp bài kiểm của hàng này cũng nằm trong phạm vi mọi phép đo của ZL-8, nên lần ghim lại ấy phải đo
  lại cả chúng. Bảng bề rộng trong hợp đồng ZL-8 đã ký từ nay là số của Mac; hợp đồng ấy không đổi chữ nào.
- OOS-3 — Hai bài bàn phím của cùng tệp: xanh trên Linux ở lượt đỏ, không đổi dòng nào.

## Notes

- Mặt trái: bài đọc lời bị treo thật thì báo đỏ muộn hơn tối đa 240 giây, cả ở máy mình. Việc soi treo ở mọi phần thì mỗi khổ mất tới
  60 phút trước khi đỏ hết, trước đây là 10 phút; treo ở một trạng thái thì vẫn đỏ sau 300 giây như cũ. Mỗi khổ màn thêm mười lượt mở trang cho sáu
  phần soi, và thêm mười lần phép phá, nên cả tệp chạy lâu hơn một chút.
- Hai bảng số phải sửa cùng lúc khi ai đó đổi cột của màn. Ai chỉ sửa số của Mac thì CI đỏ sau khi vào nhánh chính.
- Nguyên nhân «hết giờ» của bài soi là suy ra từ thời gian: lượt CI ấy không giữ dấu vết. Chạy lại tám trạng thái bị nghi trên Chromium của
  Linux thì không cái nào treo.
- Bằng chứng cuối là lượt `e2e` đầu tiên của nhánh chính sau khi gộp. Trước khi gộp, hồ sơ chỉ đo được trên Chromium của Linux chạy trong
  hộp ở máy chấm, kiến trúc arm64; máy GitHub là x64 và chậm hơn khoảng 2,9 lần. Số bề rộng của hai kiến trúc khớp nhau ở lần đo lại.
- Mức giờ của việc soi: máy GitHub cần khoảng 2,9 lần giờ của máy Mac, và ngày chậm nhất thêm 1,49 lần. Vì vậy ở máy chấm mỗi phần được
  dùng nhiều nhất 69 giây. Bài đọc lời đã đo thẳng trên CI: 210 giây, ngày chậm nhất ước 313 trên hạn 480.
  Sáng 2/1 CI của nhánh chính (`49c68b745`, khổ 1440) lần đầu chạm hạn cũ 240 giây ở bài này: số thật hôm ấy là hơn 240, chưa biết hơn bao nhiêu.
- Hàng này không làm máy CI nhanh hơn. Chậm quá các hạn trên thì bài vẫn đỏ.
- Ngoài-1 (máy định tuyến 2027-01-02, đề xuất S4 known-limits): Sau này nếu màn «Đã gửi», dữ liệu mẫu hay tên nhãn thay đổi, hồ sơ này có thể vẫn được coi là còn mới và không ai được nhắc đo lại. — `_acceptance/bai-kiem-da-gui-tren-linux/evals.yaml`
- Ngoài-2 (máy định tuyến 2027-01-02, đề xuất S4 known-limits): Người đọc ghi chú của công cụ đo có thể tưởng mức giờ cho phép rộng hơn thực tế; kết quả đo không đổi. — `_acceptance/bai-kiem-da-gui-tren-linux/rang/thu.mjs`
- Ngoài-3 (máy định tuyến 2027-01-02, đề xuất S4 known-limits): Nếu sau này ai chèn một dòng làm bài kiểm bỏ qua một phần, phép canh của hồ sơ vẫn báo là không có gì bị nới, và lỗi của màn «Đã gửi» có thể lọt. — `_acceptance/bai-kiem-da-gui-tren-linux/rang/doi.mjs`
- Ngoài-4 (máy định tuyến 2027-01-02, đề xuất S4 known-limits): Phép đo của hồ sơ có thể báo đạt trong khi máy kiểm tự động vẫn báo đỏ vì cảnh báo khi dựng trang hoặc lỗi chung của lượt chạy. — `_acceptance/bai-kiem-da-gui-tren-linux/rang/thu.mjs`
- Ngoài-5 (máy định tuyến 2027-01-02, đề xuất S4 known-limits): Sau này đổi màu chữ, màu nền hay khung của màn «Đã gửi», kết quả đo độ tương phản và lời cũ vẫn có thể được dùng lại mà không đo lại. — `_acceptance/bai-kiem-da-gui-tren-linux/evals.yaml`
- Ngoài-6 (máy định tuyến 2027-01-02, đề xuất S4 known-limits): Khi một lượt đo hỏng hoặc bị ngắt giữa chừng, máy chấm có thể còn sót bản sao tạm và tiến trình chạy nền phải dọn tay. — `_acceptance/bai-kiem-da-gui-tren-linux/rang/thu.mjs`
- Ngoài-7 (máy định tuyến 2027-01-02, đề xuất S4 known-limits): Phép canh nói rằng bài kiểm không bị nới thêm, nhưng nó chỉ nhận ra vài kiểu nới; một kiểu khác thêm sau này sẽ không bị phát hiện. — `_acceptance/bai-kiem-da-gui-tren-linux/rang/doi.mjs`
