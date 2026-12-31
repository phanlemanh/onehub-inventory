-- 089_mot_lan_bam_mot_cuoc_goi.sql · Một lần bấm «Lưu» là một cuộc gọi (hồ sơ mot-lan-luu-mot-dong): `owner_calls` giữ thêm
-- khoá của lần bấm đã ghi nó, để bấm lại sau khi mất câu trả lời vẫn chỉ có một cuộc. Khoá là băm SHA-256 của mã lần bấm
-- cùng người, căn và nội dung (src/modules/listings/owner-call-once.ts); mã trần không lưu. Dòng cũ và yêu cầu không mang mã
-- để trống. Duy nhất trong một sàn, nên sàn này không biết gì về khoá của sàn kia (SP-1). Quyền và luật theo dòng của 034
-- giữ nguyên: vai ứng dụng đọc và thêm, không sửa. Chỉ chạm `owner_calls`.
-- `left_version`: phiên bản của căn sau cuộc gọi, để biết căn đổi là do cuộc của chính người này chứ không phải người khác.
-- Để trống ở cuộc chỉ ghi lại, và ở dòng cũ.
--
-- Đổi bảng phải chờ mọi giao dịch đang dùng `owner_calls`, và ai tới sau thì xếp hàng sau nó. Chờ quá 5 giây thì thôi, không
-- đổi gì, chạy lại sau; không để người đang làm việc đứng chờ theo.
set local lock_timeout = '5s';
alter table owner_calls
  add column request_key text
    constraint owner_calls_request_key_check check (request_key ~ '^[0-9a-f]{64}$'),
  add column left_version integer
    constraint owner_calls_left_version_check check (left_version > 0);
create unique index owner_calls_one_press on owner_calls (company_id, request_key)
  where request_key is not null;
