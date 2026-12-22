# Lời luật «Người luôn là người bấm gửi» cho Zalo của sàn

Ngày 2026-12-22 · hồ sơ `_acceptance/loi-luat-zalo-cua-san/` · hạng T3 (tệp luật sản phẩm nằm trong `t3_paths`).

## Vì sao có vòng này

Hàng ZL-1 cho Quản trị sàn nối một số Zalo của sàn. Luật SP-3 hôm nay chỉ cho mỗi người nối Zalo của chính mình, nên hàng ấy đi
trước luật. Lời luật phải đổi và vào main trước. Nó đi PR riêng vì `AGENTS.md`, mục «Autonomy tiers», buộc thay đổi hướng dẫn cho
máy đi một PR không kèm gì khác.

## Thay đổi

1. **Tệp luật** `PRODUCT-INVARIANTS.md`, khối SP-3, hai dòng:

   |         | Cũ                                                                                            | Mới                                                                                                                                                 |
   | ------- | --------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
   | Phạm vi | `src/**`                                                                                      | `src/**`, `services/zalo/**`                                                                                                                        |
   | Vì sao  | … Người dùng được nối tài khoản Zalo của chính mình để nhắn và trả lời ngay trong sản phẩm. … | … Người dùng được nối tài khoản Zalo của chính mình, và Quản trị sàn được nối Zalo của sàn, để người của sàn nhắn và trả lời ngay trong sản phẩm. … |

   Câu đầu («Tin ra ngoài luôn do một người bấm gửi.») và câu cuối («Sản phẩm không tự trả lời và không đăng vào nhóm.») giữ
   nguyên. Tên luật, mức, chủ luật, «Giữ bằng» và «Dấu hiệu» giữ nguyên. Commit chỉ chạm tệp này và trích lời chủ kho.

2. **Hướng dẫn cho máy** `AGENTS.md`, bất biến 2, cùng nghĩa:

   > A member may connect their own Zalo account, and a company admin may connect the company's Zalo account, so members can chat
   > from inside the product.

3. **Trang quyết định** `wiki/decisions/0096-loi-luat-zalo-cua-san.md` và một dòng nhật ký.

## Lựa chọn

- **Chữ «Zalo của sàn»** lấy đúng nhãn sản phẩm đang dùng, không đặt tên mới.
- **Mở phạm vi soi sang `services/zalo/**`:** mã giữ kết nối Zalo nằm ở đó. Để ngoài thì mã gửi tin sau này lọt khỏi dấu hiệu của
  luật. Dấu hiệu hôm nay không khớp dòng nào ở đó, nên không có báo nhầm. Thư mục chưa có trên main; nó tới cùng PR #399.
- **Để yên hồ sơ `sp-3-viet-lai`:** đã chạy thử với kit 3.10.0 trên bản sao: chỉ đổi luật thì hồ sơ cũ vẫn qua lưới. Khai
  `superseded_by` vào nó thì phải ghim lại, mà E6 của nó đỏ sẵn trên main. Bảng «Phép đo cũ → tiêu chí mới» ở hợp đồng chỉ chỗ đo
  hiện hành.
- **Phép đo không đếm số lần sửa tệp luật và không khoá danh sách tệp:** hai kiểu ấy làm hồ sơ cũ tự đỏ khi kho đi tiếp.

## Không làm

Không mã sản phẩm, không bài kiểm sản phẩm, không lộ trình. Không sửa trang 0066 và các chỗ trích lời cũ. Không quyết gì về gửi tin,
gửi hàng loạt hay hộp thư.

## Rủi ro

Lời rộng hơn ý chủ kho thì phiên sau dựng theo lời ấy; sửa lại là một vòng nữa. Vì vậy chủ kho duyệt đúng từng chữ ở cổng.
