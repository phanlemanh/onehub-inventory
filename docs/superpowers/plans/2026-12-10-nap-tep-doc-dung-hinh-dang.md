# Kế hoạch S3 — NT-A `nap-tep-doc-dung-hinh-dang`

Hồ sơ: `_acceptance/nap-tep-doc-dung-hinh-dang/` · Cổng Phạm vi: chủ kho duyệt 10/12 (`1b83ae71`), nhận cả bốn khuyến nghị.
Nhánh `feat/nap-tep-doc-dung-hinh-dang`, đã nhận main `f95ee7c0` (make test 4498 xanh).

## Hiện trạng

Phần lớn mã đã viết thử trước cổng (commit `c25f1af8`, `63708077`) và khớp đúng lối chủ kho chọn (Hỏi-2 lối A,
Hỏi-4 không thành tin). Kế hoạch này không viết lại phần ấy; nó làm nốt phần chỉ được làm sau khi ký, sinh vật
chứng «đỏ trước khi sửa» mà E1, E5 hứa, và xếp thứ tự tệp dùng chung với NT-B.

## Việc, theo thứ tự

| #   | Người dùng thấy gì khác                                                                                                                                                                                                                                                | Đụng đâu                                                                                                                                                                                     | Phục vụ                                    |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| 1   | Không đổi gì trên màn: bài kiểm cũ của hàng chặn tệp quá nhiều dòng nói đúng luật mới (Hỏi-3) và đọc cả tệp thử nhiều trang                                                                                                                                            | `tests/nhap-tep-qua-nhieu-dong.test.ts` ca (15) — **đã làm**: đã khai vào vùng, lời mới đọc cả thư mục con, phép so cũ chạy trên ít nhất hai tệp có tiêu đề ở dòng đầu; đối chứng đỏ đã chạy | AC-4 (tệp cũ không đổi), AC-8 (tệp đáp án) |
| 2   | Không đổi gì: tệp thử nhiều trang về chung thư mục với tệp thử cũ, vì ca (15) nay đọc được nó                                                                                                                                                                          | `tests/fixtures/nhap-excel/hinh-dang/` giữ nguyên chỗ — **đã làm** cùng việc 1                                                                                                               | AC-8                                       |
| 3   | Chủ kho đọc được nhật ký «đỏ trước khi sửa» của phần đọc tệp và trình duyệt                                                                                                                                                                                            | `_acceptance/.../evidence/do-truoc-khi-sua.txt`, `e2e-do-truoc-khi-sua.txt` (chạy bài mới trên mã `c45f8ae9`)                                                                                | E1, E5                                     |
| 4   | Không đổi gì: hồ sơ chứng minh màn ghi khung năm bước là khối đã có trong kho (ImportWizard, nhận vào kho 17/11 ở hàng 11), không phải khối ReUI mới — nên không cần dòng mới ở sổ nhận khối; **đã làm**, lưới chứng minh màn chạy thử ở trạng thái `implemented` xanh | `_acceptance/.../chung-minh-man.md` mục Khối                                                                                                                                                 | AC-1, AC-5                                 |
| 5   | Lưới cuối: `make check`, `make e2e` phần Nạp tệp, bài cơ sở dữ liệu của hàng                                                                                                                                                                                           | máy nặng qua `s4`                                                                                                                                                                            | mọi AC                                     |
| 6   | Hồ sơ lên `implemented`, rồi S4 chấm dưới `s4`                                                                                                                                                                                                                         | `contract.md`                                                                                                                                                                                | —                                          |

## Thứ tự tệp nóng dùng chung với NT-B

NT-A gộp TRƯỚC, NT-B nối sau trên main đã có NT-A. Bốn tệp nóng và phần NT-A chạm:

1. `src/modules/imports/table.ts` — thêm `tableOfShape`, `readShape` và đường đọc theo dòng tiêu đề; NT-B (ghép cột) đọc
   `table.headers` như cũ, không cần biết trang hay dòng tiêu đề.
2. `src/modules/imports/mark.ts` — thêm luật ô lỗi (`formula-error`) và đếm dòng mã căn lỗi; NT-B thêm luật ghép
   theo chuẩn ở phần khác của tệp, không đổi chữ ký hàm NT-A thêm.
3. `src/modules/imports/ui/copy.ts` — NT-A thêm khối chữ «Đọc từ tệp» và chữ ô lỗi ở cuối tệp, theo một khối liền;
   NT-B thêm khối của mình sau đó, không xen giữa.
4. `src/modules/imports/ui/import-wizard.tsx` — NT-A chỉ đổi bước 1 (đặt `ReadFromFile`, trạng thái `book`/`shape`)
   và dòng ô lỗi ở bước 4, 5; bước 2 (Ghép cột) để nguyên cho NT-B.

Sau khi NT-A gộp, máy báo NT-B (phiên Mac Studio) lấy main một lần trước khi sửa bốn tệp ấy.

## Không làm

- Không viết lại phần đọc tệp hay khối «Đọc từ tệp» đã viết thử.
- Không lấy main lẻ tẻ: lấy thêm một lần khi #267 và #266 đã vào main, trước khi mở PR và chấm (G-1012-18).
- Không chạm `tests/fixtures/nhap-excel/xlsx-sinh.ts` (của #267).
