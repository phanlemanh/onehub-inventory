# Thiết kế: bộ bài sinh từ sổ màn chạy song song (CM-2)

## Nghẽn ở đâu

`make e2e` có 5.436 bài. Playwright chia việc theo tệp: cả một tệp bài, ở một khổ màn, là một chuỗi chạy trên một tiến trình.
Bộ bài sinh từ sổ màn nằm trọn trong một tệp, nên ở khổ 1440 nó là một chuỗi 285 bài (bản thường và bản «hãm CPU»). Khổ 1440 xếp
cuối, nên các tiến trình khác xong từ khoảng phút 17 rồi ngồi chờ chuỗi này.

| Lượt đã chạy | Tiến trình | `make e2e` thật | Chuỗi 1440 | Mô phỏng nay | Mô phỏng tách theo màn | Ước thật sau khi tách |
|---|---|---|---|---|---|---|
| Mini M6, 23/12 | 6 | 30,8 phút | 10,8 | 28,0 | 19,6 | 22,4 |
| Studio, 23/12 | 7 | 33,4 | 13,2 | 29,5 | 19,0 | 22,9 |
| Studio, 22/12 | 7 | 33,1 | 13,2 | 29,1 | 18,7 | 22,7 |
| Studio đang tải, ba lượt 22/12 | 7 | 37,0 · 39,5 · 40,5 | 14,0–15,4 | 32,3–35,6 | 21,3–23,6 | 26–28,5 |

Ước thật = mô phỏng tách cộng phần dư của chính lượt ấy (thật trừ mô phỏng nay). Ước này lạc quan: nó coi từng bài không chậm đi khi mọi
tiến trình cùng bận. Buổi thử thật ngày 14/12 cắt được 23 %; áp vào số nay thì Studio là 25,7 phút. **Vậy mức 24 phút trên Studio là
chưa chắc: ước từ 22,7 tới 25,7.**

## Cách làm

Ba dòng trong `tools/e2e_templates/suite.ts`, chỉ cho lượt không đăng nhập:

1. Cả tệp bài đặt `mode: "parallel"`.
2. Hai loại khối nhiều bài («man X», «vung hieu-chuan») đặt thêm `mode: "default"` cạnh hạn giờ đang có. Khối «giao man can dang nhap» chỉ có
   một bài nên tự nó đã là một nhóm.

Playwright 1.65 khi ấy coi mỗi khối là một nhóm. Bài của một màn vẫn chạy lần lượt trên một tiến trình, bước dò loại lưới (`beforeAll`)
vẫn chạy một lần cho cả nhóm. Bản thường và bản «hãm CPU» của một màn là hai nhóm.

Đã thử ở mức liệt kê trên main 548172936: vẫn 1.948 bài, cùng tập bài; trong tệp này mỗi khổ từ 1 chuỗi thành 33 nhóm, nhóm lớn nhất
32 bài. Lượt có đăng nhập (`tests/e2e-db`, 945 bài) không đổi nhóm nào.

## Các lối khác

| Lối | Vì sao không chọn |
|---|---|
| Tách thành bốn tệp bài theo nhóm màn (bản vá thử 14/12). Lối này sống: đã chạy thật trên máy phụ, 1585 giây còn 1222, không bài đỏ | Hỏi-1, chủ kho chọn. Máy khuyên không: có danh sách nhóm phải giữ tay, màn mới dễ bị quên; đổi tên tệp bài thì phải sửa dữ liệu mẫu của CI và phép đo của năm hồ sơ khác |
| Cho từng bài chạy song song | Bước dò loại lưới chạy lại cho gần như mỗi bài; mô phỏng chỉ nhanh thêm khoảng nửa phút |
| Tăng số tiến trình | Tranh lõi với bài «hãm CPU» và với lượt chấm khác; đổi cấu hình chung |
| Đưa khổ 1440 lên đầu | Chuỗi vẫn dài 13,2 phút; mọi bài khác phải xếp sau nó |

Đến lúc trình thẻ, lối được khuyên mới thử ở mức liệt kê, chưa chạy trình duyệt thật.

## Các bước và chỗ dừng

1. Một lượt trọn bộ trên mini. Có bài đỏ, hoặc quá 24 phút: không xin khe Studio, báo chủ kho.
2. Bốn lượt bấm giờ trên Studio, khoảng hai giờ khe riêng.
3. Lượt chấm.

Nếu bước 2 có lượt quá 24 phút thì chủ kho chọn một trong ba: nhận số đo được (vẫn nhanh hơn nay khoảng 7–10 phút), cắt nhỏ hơn mức từng màn (thêm
khoảng nửa phút), hoặc bỏ hàng.

## Rủi ro

- **Bản «hãm CPU» chạy lúc máy bận nhất.** Hôm nay nó chạy khi các tiến trình khác đã rảnh. Các bài này đo giao diện ở máy chậm bốn
  lần, nên có thể đỏ khi máy bận. Nếu đỏ thì dừng và báo; không nới hạn giờ, không giảm mức hãm, không thêm thử lại.
- **Playwright đổi cách chia nhóm** ở bản sau: bài gác đọc nhóm từ chính Playwright nên sẽ đỏ.

## Bài gác

`tests/bo-man-song-song.test.ts` cho Playwright liệt kê bộ bài ở tiến trình con, kèm một bộ đọc ghi lại nhóm của từng bài, rồi so với danh
sách màn đọc từ sổ. Nó đặt sẵn `E2E_PORT`, nên không giữ cổng nào của lượt khác (lớp lỗi đã sửa ở `don-bai-chap-chon`). Bộ đọc
tính nhóm theo đúng luật của Playwright; E2 chạy trình duyệt thật để chứng luật ấy đọc đúng.

## Đo thời gian

Lượt chấm chạy bộ trình duyệt cùng lúc với `make check`, nên giờ trong lượt chấm không phải giờ của máy yên. Thời gian vì vậy đo trước
lượt chấm, trên Studio, trong một khe riêng: một lượt cách cũ rồi ba lượt cách mới liền nhau, cùng một commit. Lượt cách cũ dùng
`suite.ts` của main trong một bản sao cây. Trọn nhật ký của bốn lượt nằm trong hồ sơ; lượt chấm đọc lại từ nhật ký, không tin số ghi tay.

Để không ai, kể cả máy, chọn được lượt đẹp: trước mỗi lượt có một commit ghi dòng mở lượt vào `so-do/so-luot.jsonl`, sau lượt có một commit ghi kết quả. Sổ này
chỉ được thêm. Lượt nào mở mà không có kết quả, hoặc dòng nào từng bị sửa hay xoá trong lịch sử git, thì phép đo đỏ. Các lượt chạy trong một cây
riêng đứng yên ở commit được đo, nên commit của sổ không đổi mã đang đo.

«Máy yên»: khe chấm của Studio do hàng này giữ; trước mỗi lượt không có tiến trình `playwright`, `vitest` hay `next` nào khác và tải
một phút không quá 7 (nửa số nhân).
