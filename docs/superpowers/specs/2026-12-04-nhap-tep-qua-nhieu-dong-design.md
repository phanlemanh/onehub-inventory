# Nạp tệp quá nhiều dòng — thiết kế (hàng 11b)

Hồ sơ: `_acceptance/nhap-tep-qua-nhieu-dong/`. Hàng lộ trình 11b, mở từ mục Ngoài-17 của hàng 3h (chủ kho chọn «mở hợp
đồng mới» ngày 29/11/2026, `_acceptance/tin-rao-giu-gia-tri-rieng/decisions.jsonl` d-20261129T074333Z-72). Cổng Đáng:
chủ kho chọn «làm» ngày 04/12/2026.

## Vấn đề

Màn Nạp tệp đọc tệp ngay trong trình duyệt (`readTable` của `src/modules/imports/read-file.ts`) rồi mới đếm dòng: giới
hạn 5.000 dòng chỉ được kiểm sau khi cả tệp đã thành bảng. Hàm dựng bảng tính bề rộng bằng
`Math.max(header.length, ...rows.map(…))`; khi tệp có khoảng 125.000 dòng trở lên, trình duyệt ném `RangeError`
(«Maximum call stack size exceeded») trước khi tới chỗ đếm. Màn không bắt lỗi ấy (`onFile` trong
`src/modules/imports/ui/import-wizard.tsx` đặt `busy` rồi `await readTable`, không có `finally`), nên ô chọn tệp đứng
mãi ở «Đang đọc tệp…» với bảng chờ, không câu nào nói gì; tải lại trang mới thoát.

Đo trên mã hôm nay (Node, cùng hàm): tệp .csv 5.000.000 dòng ngắn (10 MB) ném sau 3,3 giây; tệp .xlsx 200.000 dòng
(1,2 MB) ném sau 0,9 giây; tệp .xlsx 1.600.000 dòng (gần 10 MB) ném sau 10,5 giây.

## Cách làm

1. **Đếm trước khi đọc hết** (ngưỡng đã ký ở Cổng Đáng: «được đếm dòng trước khi đọc hết»).
   - `.csv`: bộ tách dòng (`readCsv` của `src/modules/imports/csv.ts`) nhận một trần; quá 5.000 dòng dữ liệu (không tính
     dòng tiêu đề và dòng trống) thì dừng, phần còn lại của tệp không được tách.
   - `.xlsx`: trước khi giao tệp cho bộ đọc đầy đủ (`read-excel-file`), máy mở gói zip bằng bộ giải nén mà bộ đọc ấy đã
     dùng (`fflate`, đã nằm trong bản dựng), tìm trang tính dữ liệu theo đúng luật hôm nay (trang đầu tiên, theo thứ tự
     của `workbook.xml`, có dòng nào mang giá trị) và đếm dòng mang giá trị khi giải nén từng khúc. Vượt 50.000 dòng thì
     ngừng giải nén và trả «quá nhiều dòng» ngay. Từ 50.000 trở xuống thì bộ đọc đầy đủ đọc và đếm chính xác như hôm nay:
     bước đếm sớm không thấy chữ của ô (ô chỉ có dấu cách vẫn tính là có giá trị), nên nó chỉ đủ chắc để từ chối khi vượt
     xa giới hạn — một tệp dưới giới hạn không bao giờ bị từ chối nhầm.
2. **Bỏ chỗ ném lỗi**: hàm dựng bảng tính bề rộng bằng vòng lặp, không dồn mọi dòng vào một lời gọi — tệp dưới giới hạn
   đọc ra đúng bảng như hôm nay.
3. **Màn không bao giờ kẹt bận**: `onFile` đặt lại `busy` trong mọi nhánh. Lỗi đọc không lường trước (bất kỳ lỗi nào bộ
   đọc ném) hiện câu «Không đọc được tệp này. Mở bằng Excel, lưu lại rồi chọn lại.» đã có, ở chỗ báo lỗi tệp đã có, kèm
   «Chọn tệp khác».
4. Chữ báo quá nhiều dòng giữ câu đã có: «Tệp có hơn 5.000 dòng. Tách tệp rồi nạp từng phần.» — câu đã nói giới hạn và
   việc kế.

Không đổi chỗ đặt màn, đường dẫn, bố cục bước, ô «Choose File» của trình duyệt (hàng VP13) hay chữ của các nút. Không
thêm câu lỗi mới: câu lỗi là danh sách đóng do người soát (`design/language.md`).

Câu báo khi bộ đọc gặp lỗi không lường trước là câu hỏi cho chủ kho ở Cổng Phạm vi (Hỏi-1): khuyên dùng lại câu
«Không đọc được tệp này…» đã soát; lối khác là thêm một câu riêng.

<!-- <<<UX-SPEC-TEMPLATE -->

## Đặc tả UX

### 1. Luồng

- Suôn sẻ: Đầu chủ mở Nạp tệp → chọn tệp dưới 5.000 dòng → ghép cột → giá trị và mã → Xem trước → Áp (điểm ra: Xong) —
  không đổi.
- Biên: tệp đúng 5.000 dòng dữ liệu đọc như thường; 5.001 dòng thì báo quá nhiều dòng.
- Lỗi & quay lại: chọn tệp quá nhiều dòng → màn thôi «Đang đọc tệp…», hiện câu báo + «Chọn tệp khác» ở bước Chọn tệp → chọn
  tệp khác → câu báo biến mất, tệp được đọc, đi tiếp như thường.

### 2. Kiểm kê màn

| Màn                     | MỘT việc của màn                                         | Vào từ / ra tới                  |
| ----------------------- | -------------------------------------------------------- | -------------------------------- |
| ImportScreen (nhap-tep) | Đưa tệp hàng đang dùng vào Bảng hàng qua năm bước rồi áp | Thanh bên / Bảng hàng sau «Xong» |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->

| Trạng thái                 | Màn      | Hiển thị gì                                                                                                        | Người làm gì tiếp            |
| -------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------ | ---------------------------- |
| ST-nhap-tep-qua-nhieu-dong | nhap-tep | Bước Chọn tệp: ô chọn tệp đọc «Kéo tệp vào đây…» (không «Đang đọc»), câu «Tệp có hơn 5.000 dòng…», «Chọn tệp khác» | Tách tệp, Chọn tệp khác      |
| ST-nhap-tep-doc-hong       | nhap-tep | Bước Chọn tệp: ô chọn tệp không bận, câu «Không đọc được tệp này…», «Chọn tệp khác»                                | Lưu lại bằng Excel, chọn lại |

<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Câu báo là `role="alert"` ở chỗ báo lỗi tệp đã có (`data-state="tep-loi"`), cạnh nút viền «Chọn tệp khác».
- Khi đã báo, không bảng chờ nào còn hiện và không lời gọi xem trước nào tới máy chủ.
- Dưới 768 px màn chỉ nói «dùng trên máy tính» — hai trạng thái không có ở điện thoại.

### 5. Xuất xứ component

| Component            | Nấc  | Vì sao (1 dòng)                                      |
| -------------------- | ---- | ---------------------------------------------------- |
| Chỗ báo lỗi tệp      | dùng | Đã có cho bảy lý do từ chối tệp, kèm «Chọn tệp khác» |
| Button (outline, sm) | dùng | Nút «Chọn tệp khác» đã có                            |
| DataRegion (loading) | dùng | Bảng chờ đã có; vòng này chỉ bảo đảm nó tắt đúng lúc |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: wizard
Căn cứ: màn đã là luồng nhiều bước (`design/patterns/luong-nhieu-buoc.md`); vòng này chỉ sửa trạng thái của bước Chọn
tệp, không đổi khuôn — không cần tra mẫu.

### 7. Thẻ việc

| Trường     | Giá trị                                     |
| ---------- | ------------------------------------------- |
| Ai dùng    | Đầu chủ                                     |
| Việc chính | Nạp tệp hàng đang dùng vào Bảng hàng rồi áp |
| Tần suất   | mỗi tuần                                    |
| Số bản ghi | hàng trăm tới vài nghìn                     |
| Thiết bị   | máy tính                                    |

<!-- UX-SPEC-TEMPLATE>>> -->

## Kiểm

- Bài đơn vị `tests/nhap-tep-qua-nhieu-dong.test.ts` trên trình đọc thật: tệp .csv và .xlsx sinh ngay trong bài (200.000
  dòng, và tệp gần 10 MB), ranh 5.000/5.001, dòng trống và dòng định dạng không giá trị không bị đếm; bộ đọc đầy đủ không
  được gọi cho tệp .xlsx quá giới hạn; bộ tách .csv dừng ở trần. Chiều đỏ: chính các ca quá giới hạn trên mã trước khi
  sửa ném `RangeError`.
- Bài màn (jsdom) `tests/nhap-tep-qua-nhieu-dong-man.test.tsx`: Đầu chủ chọn tệp quá nhiều dòng → câu báo, không bận,
  không lời gọi xem trước; bộ đọc ném lỗi lạ → câu «Không đọc được…», không bận; chọn tệp đúng sau đó → tới bước kế.
- Bài trình duyệt trên Postgres của dãy, thêm vào `tests/e2e-db/nhap-excel.spec.ts`: Đầu chủ thật chọn tệp .csv và .xlsx
  quá nhiều dòng ở 1024 và 1440, sáng và tối; câu báo hiện trong thời hạn, axe sạch; rồi chọn `gon.xlsx` đi tiếp; chụp
  ảnh cho bước chấm ảnh.
