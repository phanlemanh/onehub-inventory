---
type: design
title: Hỏi quyền một lần mỗi câu cho luật đọc của sổ việc (E10 đỏ trên CI)
---

# Hỏi quyền một lần mỗi câu cho luật đọc của sổ việc

## Vì sao có hàng này

Bài đo E10 của DT-3 (`tests/db/nhac-coc-tam-ngung-gia.db.test.ts`, trung vị `readToday` cho 300 căn dưới 300 ms) đỏ trên
máy CI hai lần: 529 ms trên run của PR #390, 535 ms trên run của main 3aab92c6a. Trên Mini M6 nó qua ở 238 ms.

Chẩn đoán trên Mini M6 (nhật ký `chan-doan-e10.txt` trong hồ sơ này): `readToday` 236 ms, trong đó câu đọc việc đổi
trạng thái (`STATUS_EVENTS` của `src/modules/listings/today-read.ts`) chiếm 181 ms. Kế hoạch của câu ấy dùng đúng chỉ mục
(`BitmapAnd` của `listing_events_listing_idx` và `listing_events_company_idx`, 0,6 ms). 175 ms còn lại nằm ở dòng
`Filter: app.allowed('viewListings') = 'company'`: luật thu hẹp `listing_events_read_by_permission` (migration 030) gọi
`app.allowed` cho từng dòng trong 5.000 dòng, tốn 34.430 lần đọc bộ đệm.

## Cách sửa (tiền lệ 062)

`app.allowed(p_action)` chỉ nhận tên việc, không nhận gì từ dòng (mọi lời gọi trong `db/migrations/` đều là một hằng chữ).
Hỏi một lần hay hỏi từng dòng ra cùng câu trả lời. Bọc lời gọi trong một câu select con,
`(select app.allowed('viewListings'))`, thì PostgreSQL tính nó một lần ở đầu câu lệnh (InitPlan). Migration
`062_can_cho_hoi_quyen_mot_lan.sql` đã làm đúng điều này cho `company_pending_units`, và bài
`tests/db/can-cho-hoi-quyen-mot-lan.db.test.ts` chứng ai đọc được gì không đổi.

**Ai đọc được gì không đổi; chỉ đổi lúc tính quyền.** Người không có quyền, đã bị khoá hay gỡ, hay chưa chọn sàn vẫn nhận
câu trả lời rỗng và vẫn bị chặn. Luật theo sàn (`company_id = app.current_company_id()`) giữ nguyên.

## Phạm vi: câu cho chủ kho (Hỏi-1)

Hình dạng lỗi đã lặp lại: 062 sửa một bảng, giờ tới `listing_events`. Quét lớp (`lop-luat-hoi-quyen-tung-dong.md`): **50 luật
trên 22 bảng** còn gọi `app.allowed` trần — luật đọc, thêm, sửa và xoá; tất cả là RESTRICTIVE. Vì vậy 063 dùng
`alter policy … using (…) with check (…)` (giữ nguyên loại RESTRICTIVE, vai, lệnh), không `drop` rồi `create`: một luật tạo
lại mà quên `as restrictive` sẽ thành PERMISSIVE, được OR với luật theo sàn và mở dữ liệu giữa hai sàn. Bài so bảy cột của
`pg_policies` (AC-3) chặn đúng lỗi đó.

- **(a), máy khuyên:** một migration `063` bọc cả 50 luật, kèm bài quét `pg_policies` đỏ khi còn luật nào gọi trần.
  Căn cứ: luật chấm bài 0056, hình dạng lỗi lặp lại thì quét cả lớp.
- **(b):** chỉ sửa `listing_events_read_by_permission`; 49 luật còn lại ghi thành giới hạn đã biết.

Hợp đồng nháp viết theo (a). Chọn (b) thì AC-2 và AC-3 thu về một luật.

## Luật sản phẩm

SP-1 (cách ly theo sàn, chạy dưới vai không sở hữu bảng): hàng chạm luật RLS, nên bài «ai đọc gì» chạy hai chiều, trên luật
cũ và luật mới, với hai sàn, người ngoài, người bị khoá, người bị gỡ và phiên chưa chọn sàn. Kết quả phải bằng nhau từng dòng.

## Bài đo tốc độ

Ngưỡng 300 ms của E10 giữ nguyên. Lớp «ngưỡng thời gian tuyệt đối trên máy CI dùng chung» đã quét
(`quet-lop-nguong-thoi-gian.md`): 5 phép so trong 4 bài, chỉ E10 đỏ.

## Đặc tả UX

Không chạm giao diện.
