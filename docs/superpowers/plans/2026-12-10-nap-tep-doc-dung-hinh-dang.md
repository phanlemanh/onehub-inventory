# Kế hoạch S3 — NT-A `nap-tep-doc-dung-hinh-dang`

Hồ sơ: `_acceptance/nap-tep-doc-dung-hinh-dang/` · Cổng Phạm vi: chủ kho duyệt 10/12 (`1b83ae71`), nhận cả bốn
khuyến nghị. Nhánh `feat/nap-tep-doc-dung-hinh-dang`, đã nhận main `f95ee7c0` (make test 4498 bài xanh).

## Hiện trạng

Phần lớn mã đã viết thử trước cổng (commit `c25f1af8`, `63708077`) và khớp đúng lối chủ kho chọn (Hỏi-2 lối A, Hỏi-4
không thành tin). Kế hoạch này không viết lại phần ấy; nó làm nốt phần chỉ được làm sau khi ký, chạy đối chứng, xếp thứ
tự tệp dùng chung với NT-B, và đưa hàng qua CI rồi mới chấm.

## Việc, theo thứ tự

| #   | Người dùng thấy gì khác | Việc                                                                                                                                                                                                                                                                                                                                                         | Phục vụ    |
| --- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------- |
| 1   | Không đổi gì trên màn   | **Đã làm.** Bài kiểm cũ của hàng chặn tệp quá nhiều dòng đổi lời đúng như Hỏi-3: đọc cả thư mục con (tệp thử nhiều trang ở lại thư mục con `hinh-dang/`), đếm sớm so với số dòng có chữ của chính trang ấy, phép so cũ vẫn chạy trên ít nhất hai tệp có tiêu đề ở dòng đầu; đã cho nó đỏ khi số lệch                                                         | AC-4, AC-8 |
| 2   | Không đổi gì            | **Đã làm.** Đối chứng — bài mới chạy trên mã cũ thì đỏ: phần đọc tệp 17/19 ca đỏ (`evidence/do-truoc-khi-sua.txt`), bài trình duyệt đỏ ở cả 1024 và 1440 (`evidence/e2e-do-truoc-khi-sua.txt`)                                                                                                                                                               | E1, E5     |
| 3   | Không đổi gì            | **Đã làm.** Hồ sơ chứng minh màn ghi khung năm bước là khối đã có trong kho (ImportWizard, nhận 17/11 ở hàng 11), không phải khối ReUI mới; lưới chứng minh màn chạy thử ở trạng thái `implemented` xanh                                                                                                                                                     | AC-1, AC-5 |
| 4   | Không đổi gì            | Sổ sách: một dòng `make log`; trang wiki «Lần nhập» thêm ba luật (chọn sẵn trang nhiều căn nhất, tìm dòng tiêu đề trong mười dòng có chữ đầu, ô lỗi công thức thành ô trống có dấu và giữ chữ gốc) và một dòng lịch sử; không có khái niệm mới trong ontology — chữ màn mới nằm ở `src/modules/imports/ui/copy.ts`, không thêm thực thể, thuộc tính hay nhãn | —          |
| 5   | Không đổi gì            | Lưới cuối dưới lượt máy nặng: `make check`, `make e2e` phần Nạp tệp, bài cơ sở dữ liệu của hàng                                                                                                                                                                                                                                                              | mọi AC     |
| 6   | Không đổi gì            | Chờ #266 và #267 vào main, lấy main **một lần**, `make test` trọn bộ                                                                                                                                                                                                                                                                                         | —          |
| 7   | Không đổi gì            | Đẩy nhánh, mở PR dạng **sẵn sàng** (không nháp)                                                                                                                                                                                                                                                                                                              | —          |
| 8   | Không đổi gì            | Chờ CI xanh đủ ô trên đúng đầu nhánh ấy, gồm `e2e-db-phan` và `cach-ly-bai-db`                                                                                                                                                                                                                                                                               | —          |
| 9   | Không đổi gì            | Hồ sơ lên `implemented`, chấm S4 dưới lượt máy nặng trên chính đầu nhánh đó; rồi Cổng Bằng chứng qua G                                                                                                                                                                                                                                                       | —          |

## Hồ sơ đã ký có phải ghim lại không

Lưới trước-gộp chạy 10/12 trên `cee93708` (37 giây, không cần lượt máy nặng): **không hồ sơ đã ký nào bị báo hoá cũ**.
Ba hồ sơ của Nạp tệp (`nhap-excel`, `nhap-tep-qua-nhieu-dong`, `nhap-tep-khi-may-chu-loi`) lưới chấm OK. Dòng vi phạm duy
nhất là chính hàng này còn ở `approved` — hết khi lên `implemented` ở việc 9. Ước phút máy cho ghim lại: **0**. Nếu
main mang thêm thay đổi ở việc 6 làm lưới đổi ý, máy chạy lưới lại trước khi đẩy và ghim trong cùng PR sau khi S4 xanh.

## Thứ tự tệp nóng dùng chung với NT-B

NT-A gộp TRƯỚC. NT-B là hàng kế của chính dãy P trên máy này, mở ở phiên mới sau khi NT-A gộp, nối trên main đã có NT-A.
Bốn tệp nóng và phần NT-A chạm:

1. `src/modules/imports/table.ts` — thêm đường đọc theo trang và dòng tiêu đề; NT-B (ghép cột) đọc `table.headers` như
   cũ, không cần biết trang hay dòng tiêu đề.
2. `src/modules/imports/mark.ts` — thêm luật ô lỗi và đếm dòng mã căn lỗi; NT-B thêm luật của mình ở phần khác của tệp,
   không đổi chữ ký hàm NT-A thêm.
3. `src/modules/imports/ui/copy.ts` — NT-A thêm khối chữ «Đọc từ tệp» và chữ ô lỗi thành một khối liền; NT-B thêm khối
   của mình sau đó, không xen giữa.
4. `src/modules/imports/ui/import-wizard.tsx` — NT-A chỉ đổi bước 1 (khối «Đọc từ tệp») và dòng ô lỗi ở bước 4, 5;
   bước 2 (Ghép cột) để nguyên cho NT-B.

## Ước lượng

- Từ lúc chủ kho duyệt kế hoạch tới lúc PR sẵn để chấm: khoảng **một tiếng rưỡi** việc máy, cộng thời gian chờ ở việc 6.
- Máy nặng: lưới cuối khoảng 25 phút, chấm S4 khoảng 60 phút, ghim lại 0 phút.
- Điều duy nhất có thể làm trễ: chờ #266 (đang chấm lượt 2) và #267 vào main.

## Không làm

- Không viết lại phần đọc tệp hay khối «Đọc từ tệp» đã viết thử.
- Không lấy main lẻ tẻ: đúng một lần ở việc 6 (G-1012-18).
- Không chạm `tests/fixtures/nhap-excel/xlsx-sinh.ts` (của #267).
