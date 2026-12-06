# Viết lại luật SP-3 «Người luôn là người bấm gửi»

Ngày 2026-12-06 · hồ sơ `_acceptance/sp-3-viet-lai/` · hạng T3 (tệp luật sản phẩm nằm trong `t3_paths`).

## Vì sao có vòng này

Chủ kho chọn hướng sản phẩm hộp thư Zalo: người dùng nối tài khoản Zalo của chính mình bằng quét mã, rồi nhắn và trả
lời ngay trong Inventory (vòng tư vấn KT-1, mẫu khảo sát là một sản phẩm đặt lịch KOC có hộp thư Zalo). Ông chốt rủi ro
của kênh không chính thức là việc ghi nhận, không cản phát triển, và mở cho một hay nhiều sàn là việc vận hành.

Luật SP-3 hôm nay cấm đúng việc ấy. Câu «Vì sao» ghi: «Không tích hợp gửi qua Zalo cá nhân, không đăng vào nhóm, không
tự trả lời; sản phẩm chỉ mở bảng chia sẻ của thiết bị.» Ông bảo, nguyên văn: «Bỏ luật SP-3 và viết lại», rồi «Chạy vòng
nghiệm thu».

Tôi hiểu «bỏ» là bỏ lời văn hiện nay, không xoá luật: bài kiểm của kho đòi đủ ba luật SP-1, SP-3, SP-4
(`tests/product-invariants.test.ts`), và tên luật «Người luôn là người bấm gửi» vẫn đúng với hộp thư mà một người bấm gửi
từng tin.

## Thay đổi

1. **Tệp luật** `PRODUCT-INVARIANTS.md`, khối SP-3, chỉ đổi dòng «Vì sao» thành:

   > Tin ra ngoài luôn do một người bấm gửi. Người dùng được nối tài khoản Zalo của chính mình để nhắn và trả lời ngay
   > trong sản phẩm. Sản phẩm không tự trả lời và không đăng vào nhóm.
   - Bỏ hai vế: «không tích hợp gửi qua Zalo cá nhân», «sản phẩm chỉ mở bảng chia sẻ của thiết bị».
   - Giữ hai vế ông chưa nói bỏ: không tự trả lời, không đăng vào nhóm. Trang tri thức nền của sản phẩm nói cùng ý: nhóm
     Zalo vẫn là kênh của người, máy không đăng hộ, không trả lời hộ (`docs/tri-thuc/wiki/nen/san-pham.md`).
   - Gửi hàng loạt: lời cũ không nói, lời mới cũng không nói. Hàng hộp thư sẽ quyết khi dựng.
   - Giữ nguyên tên luật, «Mức», «Chủ luật», «Giữ bằng», «Dấu hiệu», «Phạm vi». Dòng «Dấu hiệu» không cấm: nó buộc mọi
     dòng mã mới chạm cửa gửi Zalo phải có người duyệt ở Cổng Bằng chứng. Hộp thư sẽ chạm nó, và đó đúng là chỗ cần mắt
     người. Giữ dòng ấy cũng giữ được hai bài kiểm đang đọc nó (`tests/product-invariants.test.ts`,
     `tests/hoi-dau-chu-bao-sai-luat.test.ts`) mà không sửa bài kiểm nào.
   - Phần còn lại của tệp (lời đầu, SP-1, SP-4) giữ nguyên từng chữ.
   - Thay đổi tệp luật đi trong một commit riêng chỉ chạm tệp ấy, lời commit trích nguyên văn lời chủ kho (đầu tệp ghi
     «sửa bằng commit riêng»). Ai bấm commit ấy là Hỏi-2 ở Cổng Phạm vi.

2. **Hướng dẫn máy** `AGENTS.md`, bất biến số 2, đổi thành:

   > 2. **A person always presses send.** A member may connect their own Zalo account and chat from inside the product.
   >    No posting to groups, no automatic replies.

   Bất biến 1 và 3 giữ nguyên.

3. **Trang quyết định** `wiki/decisions/0066-viet-lai-sp-3.md` (số 0066 còn trống trên mọi nhánh): Status ghi lời chủ kho
   nguyên văn và ngày; Context nêu hướng hộp thư và lời cũ; Decision nêu lời mới và những gì giữ; Consequences ghi một
   dòng rủi ro kênh không chính thức đã ghi nhận, việc chưa có mã hay hàng lộ trình nào cho hộp thư, và mục «Chữ của
   SP-3» ở «Còn mở» của quyết định 0065 (đang chờ gộp ở PR riêng) thôi chặn nút «Mở Zalo».

4. **Nhật ký wiki**: một dòng qua `make log`.

## Không làm

- Không dựng hộp thư, không thêm mã trong `src/`, không đổi bài kiểm, mô hình nghiệp vụ hay lộ trình.
- Không sửa lời chú «(SP-3)» cạnh các nút chia sẻ, mục hành vi trong `design/behaviors.md`, các hàng lộ trình và hồ sơ cũ
  trích lời cũ. Chúng vẫn đúng: nút chia sẻ không gửi gì, người bấm gửi trong ứng dụng của mình.
- Không ghi sáu rào cho hộp thư mà tôi khuyên ở vòng tư vấn: chủ kho chưa quyết chúng; hàng hộp thư sẽ trình chúng.
- Không sửa quyết định 0065 (đang ở nhánh khác).

## Quét không gian tiêu chí

Chân sản phẩm: tệp luật, `AGENTS.md`, tri thức nền, lộ trình và hồ sơ cũ `[SUY-TỪ-REPO]`. Chân ngành: khuôn
`product-invariants-template.md` của Acceptance Gate Kit (luật mang dấu hiệu máy dò, chủ luật, mức), và sản phẩm cận kề
có hộp thư Zalo nối bằng quét mã mà chủ kho chỉ, gửi hàng loạt có rải giờ `[NGÀNH: cận kề]`.

Trục A, nơi lời luật sống: tệp luật · `AGENTS.md` · trang quyết định · nhật ký wiki · tri thức nền · lộ trình và hồ sơ cũ
trích lời cũ · lời chú trong mã và bài kiểm. Thước CE: `grep` toàn kho cụm «Zalo cá nhân», «personal Zalo», «bảng chia sẻ
của thiết bị», «SP-3».

Trục B, vế của luật: người bấm gửi · nối Zalo của chính mình · không tự trả lời · không đăng nhóm · gửi hàng loạt · dấu
hiệu máy dò. Thước CE: lời chủ kho 06/12 và lời cũ của SP-3.

Core: đổi «Vì sao» (A1 × B1–B4), giữ dấu hiệu (A1 × B6), đổi bất biến 2 (A2), trang quyết định và nhật ký (A3, A4), giữ
nguyên phần còn lại của hai tệp, không tệp nào khác đổi, hai bài kiểm cũ vẫn xanh.

Later: gửi hàng loạt (B5) — hàng hộp thư; sáu rào — hàng hộp thư.

Never: sửa lộ trình và hồ sơ cũ trích lời cũ — lời chủ kho cấm đổi lộ trình, hồ sơ đã ký là lịch sử; sửa lời chú trong
mã — vẫn đúng, và cấm đổi `src/`.

## Rủi ro của chính thay đổi

- Lời mới bị đọc rộng hơn ý ông (vd một lần bấm gửi cho trăm người). Đối trọng: Hỏi-1 cho ông thấy chỗ ấy trước khi ký.
- Máy sửa tệp «chỉ chủ kho sửa». Đối trọng: Hỏi-2, commit riêng, lời trích nguyên văn, chữ ký của ông ở cả ba cổng.
