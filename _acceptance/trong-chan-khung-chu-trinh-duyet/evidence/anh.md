# Ảnh trước và sau của VP13

Chủ kho bỏ khai màn với điều kiện Cổng Bằng chứng vẫn có ảnh trước/sau của bốn màn ở bốn khổ (05/12).

- `truoc/`: nhánh chính ở commit `bd7221689789c6ad367b49733bf252d3dc434cef`, khổ 360, 414, 1024, 1440, nền sáng.
- `sau/`: nhánh `claude/trong-chan-khung-chu-trinh-duyet` ở commit `501351d82d12f37b2ce26a1dc84c70f9a5b11f75`, cùng bốn khổ, sáng và
  tối (hậu tố `-toi`).
- Cả hai bộ chụp bằng cùng một kịch bản Playwright, chạy trên Postgres của dãy `vp13`. Mỗi lần chạy là một sàn mới có
  một Quản trị sàn và một Đầu chủ, không có dữ liệu mẫu. Kịch bản là bản nháp, không đưa vào kho.
- Tên ảnh theo màn:
  - `hom-nay`: Hôm nay.
  - `nhan-rieng-trong`, `thue-phi`, `thue-phi-them-khoan`: Tuỳ chỉnh của sàn.
  - `thanh-vien`, `hop-moi`: Thành viên. `hop-moi` là hộp mời sau khi bấm gửi lúc chưa gõ gì.
  - `nap-tep`: Nạp tệp, chụp bằng tài khoản Đầu chủ.
  - `khong-tim-thay`: một địa chỉ không có màn nào.
- `sau/them-khoan-*-luu-*` lấy từ bài `tests/e2e-db/vp13.spec.ts` chạy với `VP13_ANH=1`, cùng hai ảnh
  `khong-tim-thay-360` và `khong-tim-thay-1440`.
