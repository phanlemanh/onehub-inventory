# Kế hoạch thi công — so-do-dot-bo-sheet (hàng 20, T2)

Hợp đồng đã ký lại 17/12 (link gửi và đã mở: «chưa ghi trong máy — chờ ZL-8»). Không migration.

## Tệp

| Tệp | Việc |
| --- | --- |
| `tools/so-do/so-do.mjs` | Lệnh: đọc đối số và biến môi trường, tính kỳ theo giờ Việt Nam, mở một giao dịch chỉ đọc bằng quyền chủ, chạy ba câu đếm gom theo `company_id`, in chữ hoặc JSON. Xuất các hàm thuần (kỳ, tỉ lệ, dựng khối, đích nối) để bài đơn vị gọi. |
| `tools/so-do/so-do.test.ts` | Bài đơn vị: kỳ mặc định và kỳ gõ sai (AC-5), tỉ lệ mẫu số 0 (AC-6), dòng không số (AC-6), lời cách dùng và lời không nối được không mang chuỗi nối (AC-7). |
| `mk/so-do.mk` | `make so-do` — `DB=<tên>` (cùng `DB_PORT`) hoặc `MIGRATE_DATABASE_URL`; `TU=`, `DEN=`, `JSON=1`. |
| `tests/db/so-do-dot-bo-sheet.db.test.ts` | Bài trên Postgres của dãy: hai sàn dựng bằng đường ghi thật (lưu căn có xác nhận, ghi cuộc gọi chủ nhà) qua `withCompany`; đáp án ghi tay; mỗi khối `describe` mang tên AC mà `rang/chay.sh` gọi. |
| `_acceptance/so-do-dot-bo-sheet/rang/chay.sh` | Bộ chạy E1–E7: E1–E6 gọi một ca của bài cơ sở dữ liệu theo tên, E7 chạy `make so-do` thật. |

## Câu đếm (một lần mỗi câu, `group by company_id`)

1. Căn: `listings` có `standard_status = 'Active'` và `removed_at is null`; tử số thêm `last_confirmed_at` trong
   `[DEN+1 ngày − 14 ngày, DEN+1 ngày)` giờ Việt Nam.
2. Thành viên: `company_members.created_at < DEN+1 ngày`.
3. Người có việc: hợp `listing_events (actor_user_id, occurred_at)` với `owner_calls (caller_user_id, called_at)`,
   chỉ người là thành viên của chính sàn ấy, trong tuần hai; đếm người có `count(distinct ngày VN) >= 3`.

Giờ Việt Nam: `(ts at time zone 'Asia/Ho_Chi_Minh')::date`; biên kỳ đổi thành `timestamptz` ở Node để câu dùng chỉ mục.

## Thứ tự

1. Hàm thuần + bài đơn vị (đỏ trước rồi xanh).
2. Câu đếm + bài cơ sở dữ liệu trên Postgres 5593.
3. `mk/so-do.mk`, `rang/chay.sh`; `make test`, `make check`, `make log`.
4. S4 dưới lượt `s4`.
