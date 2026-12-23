# Thiết kế: do-hoan-tac-lon-het-may-rui

## Chuyện gì đang xảy ra

Hoàn tác một lần nhập chạy hai câu nặng, trong `undoImport` (`src/modules/imports/store.ts`):

| Câu | Chậm khi nào | Vì sao |
|---|---|---|
| Xoá các tin của lần nhập | thống kê trống, chỉ ở cơ sở dữ liệu mới tinh | mười khoá ngoại được kiểm cho từng tin; thiếu thống kê thì Postgres kiểm theo chỉ mục `company_id`, lướt mọi dòng của sàn |
| Gỡ các căn chờ không còn tin | sàn đã có tin trên căn chờ | `not exists` tìm `listing_pending_units` theo `pending_unit_id`; chỉ mục duy nhất trên cột ấy chỉ phủ dòng đang mở (`where open`, migration 015) nên không dùng được |

Câu thứ nhất làm bài đo nhảy giữa hai mức. Câu thứ hai là lỗi thật: chi phí bằng số căn hoàn tác nhân số tin có sẵn.

| Tin sàn đang có trên căn chờ | Căn của lần nhập bị hoàn tác | Hôm nay, thống kê vừa làm mới (giây) | Hôm nay, thống kê trống | Có chỉ mục, vừa làm mới | Có chỉ mục, trống |
|---|---|---|---|---|---|
| 400 | 400 | 0,52 | 0,86 | 0,04 | 0,09 |
| 400 | 1.600 | 2,0 | 3,5 | 0,10 | 0,45 |
| 400 | 5.000 | 6,3 | 9,9 | 0,24 | 0,51 |
| 2.000 | 5.000 | 30,4 | 44,2 | 0,26 | 0,56 |
| 5.000 | 5.000 | 79,1 | 107,3 | 0,24 | 0,62 |

Một lần đo mỗi ô, trên máy Studio lúc máy khác cũng đang chạy; số thô kèm số dòng đọc ở `so-do/luoi-071.txt`.

## Sửa gì

1. **`db/migrations/071_chi_muc_can_cho_cua_tin.sql`** — một câu:
   `create index if not exists listing_pending_units_unit_idx on listing_pending_units (pending_unit_id);`
   Không thêm `company_id` vào chỉ mục: mỗi căn chờ thuộc đúng một sàn, nên một căn chỉ dẫn tới tin của sàn ấy, và luật theo
   dòng vẫn lọc sàn như cũ.
2. **`tests/db/hoan-tac-lan-nhap-lon.db.test.ts`**
   - chỉ thêm dòng, giữ tên ca và hai thông điệp mà bàn chấm của hồ sơ đã ký ghim;
   - ca đo giờ: `analyze` dưới vai chủ, kiểm là đã làm mới, ngay trước mốc giờ của mỗi lượt; SIZES, RUNS, LIMIT_S, MAX_RATIO giữ nguyên;
   - cùng ca ấy: đếm câu lệnh của mỗi lần hoàn tác, chín lượt phải bằng nhau. Mã gỡ từng căn một gửi thêm một câu cho mỗi căn;
   - ca mới: sàn có 400 rồi 2.000 tin trên căn chờ, hoàn tác 200 căn, đếm dòng đọc ở `listing_pending_units` từ kế hoạch của chính câu sản
     phẩm, dưới vai API, trong giao dịch của lần hoàn tác; đo cả lúc thống kê trống và vừa làm mới. Tắt tự làm mới thống kê
     trong cơ sở nháp để hai trạng thái đứng yên.

## Cách khác đã bỏ

- **Viết lại câu gỡ căn** (đọc tin một lần rồi so): phải sửa `store.ts`, tệp hàng khác đang sửa, và câu vẫn không có đường tìm.
- **Nới trần 6 hoặc thêm lượt đo:** giấu lỗi, trái lời giao.
- **Làm mới thống kê trong lệnh hoàn tác của sản phẩm:** vai của ứng dụng không sở hữu bảng nên không làm được.

## Rủi ro

- Tạo chỉ mục khoá ghi `listing_pending_units` trong lúc tạo. Trình áp migration chạy trong giao dịch nên không dùng được cách tạo
  không khoá.
- Bài đo của hồ sơ đã ký `nap-tep-ai-siet-bai-canh` dùng chung tệp này; bàn chấm của nó chép nguyên tệp và gọi theo tên
  ca. E7 của hồ sơ này chạy lại phép đo ấy.
