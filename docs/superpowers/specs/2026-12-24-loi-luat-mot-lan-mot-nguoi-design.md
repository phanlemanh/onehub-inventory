# Lời luật «Người luôn là người bấm gửi»: mỗi lần bấm tới đúng một người

Ngày 2026-12-24 · hồ sơ `_acceptance/loi-luat-mot-lan-mot-nguoi/` · hạng T3 (tệp luật sản phẩm nằm trong `t3_paths`).

## Thay đổi

`PRODUCT-INVARIANTS.md`, khối SP-3, hai dòng:

- «Vì sao» thêm vào cuối: «Mỗi lần bấm gửi một tin hay một lời mời kết bạn tới đúng một người; sản phẩm không gửi hàng loạt.»
- «Dấu hiệu» thêm vào cuối: `|\.(sendMessage|sendFriendRequest|forwardMessage)\(`

Chủ kho duyệt câu này ở Cổng Phạm vi của Hộp thư Zalo, câu Hỏi-6, 24/12/2026 11:07:41 (nhật ký phiên): «Duyệt trang mới». Commit chỉ chạm tệp luật và trích
lời ấy. Bài kiểm sẵn có của tệp luật thêm bốn dòng mẫu, ở một commit khác.

## Lựa chọn

- **Một câu cho hai hàng.** ZL-2 gửi tin, ZL-4 mời kết bạn. Một câu gồm cả hai thì tệp luật chỉ sửa một lần.
- **Dấu hiệu bắt chỗ gọi thư viện, có dấu chấm đứng trước.** Hàm của sản phẩm trùng tên mà không có dấu chấm thì không bị bắt oan. Dấu hiệu cố ý
  bắt đúng dòng gửi của ZL-2, để vòng nào chạm nó cũng có người duyệt ở Cổng Bằng chứng.
- **Đo «không bắt oan» trên bản chính trước vòng**, ghim bằng mã bản. Đo trên cây hiện tại thì phép đo sẽ đỏ ngay khi ZL-2 vào, dù mọi thứ
  đúng ý.
- **Hồ sơ riêng, không đi trong PR của ZL-2.** Kho đòi thay đổi tệp luật mang hồ sơ của chính nó, và trang đã duyệt nói đây là lần gộp riêng.
- **Để yên hai hồ sơ cũ về SP-3.** Mỗi hồ sơ chứng cho bản luật của lần duyệt ấy.

## Kế hoạch

1. Tệp luật, commit riêng. Kiểm: `do.mjs luat`, `do.mjs commit`. Phục vụ E1, E3.
2. Bài kiểm của tệp luật thêm mẫu; ba phép đo và bài hai chiều. Phục vụ E2, E4, E5.
3. `make log`; `make check` trong lượt máy; chấm. Phục vụ E6.

## Không làm

Không mã sản phẩm. Không sửa `AGENTS.md`, SP-1, SP-4 hay hai hồ sơ cũ.
