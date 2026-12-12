# Tham khảo cho loại màn Hồ sơ căn — thiết kế

Ngày: 2026-12-12 · hồ sơ `_acceptance/tham-khao-ho-so-can/` · PR #304 (xếp chồng lên #303)

## Việc

Lần thử đầu của tham khảo bằng hình (design-assembly 0.142.0, spec 0036 của plugin) trên loại màn `ho-so-can`. Việc đã
làm xong trước khi mở hồ sơ, trong cùng phiên đã nâng công cụ; hồ sơ này đưa nó qua cổng để gộp được, như lưới
trước-gộp đòi cho mọi PR chạm tệp ngoài nhóm miễn.

Bốn phần:

1. **Bản ghi tham khảo** `design/references/ho-so-can.json` (ngôn ngữ `vi`) và trang đọc `design/references/ho-so-can.md`
   do lệnh `references.mjs --write` viết. Câu hỏi: «Đầu chủ mở một căn cạnh Bảng hàng thì phải thấy gì trước, và đọc hết
   hồ sơ một căn dài ra sao?». Nguồn: sản phẩm (2: Batdongsan.com.vn, Nhà Tốt), nghiên cứu (2: Baymard Institute,
   Nielsen Norman Group), bộ linh kiện (2 khối `@reui`), thư viện màn (3: Twenty, HubSpot, Pipedrive). Ảnh công khai nằm ở
   `design/references/ho-so-can/`.
2. **Hai câu hỏi có ảnh** trên hàng chờ (`design/waiting/reference-ho-so-can-*.json`):
   - `so-chinh-canh-gia` (cách nhìn, trang của loại màn nói khác): diện tích và số phòng ngủ ngay dưới giá;
   - `phan-gap-duoc` (hành vi, trang chưa nói): mỗi phần của hồ sơ gập được bằng tên phần, mở hết khi mới mở.
     Mỗi câu mang ảnh màn hiện tại và màn đổi ở 360 và 1440, nền sáng, trong thư mục git dùng chung giữa các worktree
     (`<git-common-dir>/design-assembly/shots/reference-ho-so-can-<điểm>/`).
3. **Trang bấm thử: đã tách khỏi PR này.** Bản đầu dựng trang thử `/proto/ho-so-can?thu=<điểm>` để chụp ảnh màn đổi.
   Ngày 12/12 chủ kho chọn «Tách trang thử ra»: mã của trang thử trong `src/` rời nhánh, hai câu hỏi chỉ trỏ tới ảnh, và
   trang thử đi cùng việc sửa màn thật trong một vòng nghiệm thu riêng, khi chủ kho chọn đổi. Điểm `phan-gap-duoc` ghi
   `about: look`, vì công cụ 0.142.0 đòi điểm hành vi nêu trang thử khi nó có ảnh màn đổi.
4. **Bốn câu chọn plug** do `plugs --reask reference` xếp lên hàng chờ, và hàng `plug-reference` của sổ quyết định do
   chính lệnh ấy gỡ để hỏi lại.

## Cách đo

Mọi phép đo chỉ đọc, sống ở `_acceptance/tham-khao-ho-so-can/rang/`:

- `do.mjs refs`: chạy `references.mjs --kind ho-so-can --json` của plugin đã cài trên cây; ghim số nguồn từng loại,
  «wide», ba mẫu chung với chỗ đứng so với trang, hai ý riêng, hai câu đang chờ.
- `do.mjs questions`: đọc hai câu bằng `tools/design-assembly/waiting.mjs` (công cụ 0.142.0): không lỗi, đủ ảnh bốn tệp,
  khuyến nghị đổi, không trỏ trang thử, mang lời «giữ» của chủ kho; bốn ảnh màn đổi nằm trong cây ở `design/shots/`.
- `do.mjs privacy`: ảnh giữ lại chỉ của nguồn công khai, thư viện màn hay khối bộ linh kiện; mục sau đăng nhập không có
  ảnh; bản ghi và trang đọc không có số điện thoại hay địa chỉ thư.
- `do.mjs owner`: đúng ba câu mang lời «giữ» của chủ kho ngày 13/12, giữ trong đúng một tệp `design/answers/`; ba câu plug
  còn lại không mang lời; sổ quyết định chỉ mất hàng `plug-reference`.
- `do.mjs changes`: nhánh chỉ đổi tệp của ma trận, không tệp nào dưới `src/`, `tests/`, `tools/`, `mk/`, `ontology/`, `db/`.
- `two-way.mjs`: mỗi phép đo một ca xanh trên bản sao lành và ca đỏ trên bản sao bị phá, thông điệp ghim.
- E10 (nhìn bằng mắt): tám ảnh của hai câu — `keep-*` cạnh hồ sơ đang chạy cùng cỡ, `change-*` cạnh câu khuyến nghị.

## Không làm

- Không trả lời câu nào thay chủ kho: ba lời ghi ở đây là lời chủ kho gõ ngày 13/12, qua `decide`. Không mang thay đổi nào
  vào hồ sơ thật.
- Không đổi trang của loại màn `design/patterns/ho-so-can.md`: chủ kho chọn đổi cả hai điểm, việc ấy đi cùng vòng sửa màn
  thật.
- Không sửa plugin design-assembly (bốn chỗ hở đã ghi cho phiên giao việc).
- Không dựng đặc tả UX hay phiên design-pass: thứ người duyệt nhìn là chính ảnh của hai câu hỏi, và chủ
  kho chọn trên tờ quyết định.

## Rủi ro

- Khi chủ kho trả lời, `decide` chép ảnh nhóm được chọn vào `design/shots/<câu>/` và xoá mọi ảnh của câu khỏi thư mục dùng
  chung, kể cả ảnh màn hiện tại; `references.mjs` vẫn đòi ảnh ấy nên từ chối bản ghi (chỗ hở 6 của plugin). `do.mjs refs`
  nhận đúng lý do ấy và đếm từ bản ghi.
