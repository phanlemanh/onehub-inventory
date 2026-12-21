-- 056_cuoc_goi_moi_trang_thai.sql · Cuộc gọi chủ nhà ở mọi trạng thái của lần chào (hàng DT-2, hồ sơ
-- ghi-cuoc-goi-moi-trang-thai; quyết định 0087). Bảng `owner_calls` nhận thêm tám kết quả: Đã nói chuyện, Chủ tạm ngừng,
-- Đã đủ thông tin, Cọc bể bán lại, Chủ bán lại, Vẫn ngừng, Chủ đổi ý, Chủ muốn bán lại. Chỉ nới danh sách kết quả: luật
-- thêm vẫn buộc đúng người, vai Đầu chủ và người giữ lần chào (migration 034). Kết quả nào hợp với trạng thái nào là luật
-- nghiệp vụ, sống một chỗ ở src/modules/listings/owner-call.ts và cửa máy chủ kiểm cùng giao dịch; bảng không kiểm
-- trạng thái. Chạy lại lần hai không đổi gì: bỏ ràng buộc cũ nếu có rồi đặt lại đúng tập mười bốn kết quả.
alter table owner_calls drop constraint if exists owner_calls_outcome_check;
alter table owner_calls add constraint owner_calls_outcome_check
  check (outcome in ('PriceLowered', 'PriceKept', 'Deposited', 'SoldHere', 'SoldElsewhere', 'NoAnswer',
                     'Talked', 'OwnerPaused', 'DetailsCompleted', 'DepositFell', 'OwnerResumed', 'StillPaused',
                     'OwnerChangedMind', 'WantsToRelist'));
