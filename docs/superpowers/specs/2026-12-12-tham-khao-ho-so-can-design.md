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
     (`<git-common-dir>/design-assembly/shots/reference-ho-so-can-<điểm>/`), và một trang bấm thử.
3. **Trang bấm thử** trên màn mẫu phát triển `/proto/ho-so-can?thu=<điểm>`: hằng `TRIALS` trong
   `src/app/(app)/proto/[slug]/record-showcase.tsx` đặt `trial` vào ngữ cảnh khe của hồ sơ (`RecordStandIns`);
   `listing-record-full.tsx` đọc `trial.keyFacts` (dòng «diện tích · loại căn» dưới giá, ẩn khi sửa) và `trial.foldable`
   (tên phần thành nút gập). Trang `/proto` trả 404 ở bản build production, và hồ sơ thật không đặt `trial`, nên sản phẩm
   không đổi tới khi chủ kho trả lời.
4. **Bốn câu chọn plug** do `plugs --reask reference` xếp lên hàng chờ, và hàng `plug-reference` của sổ quyết định do
   chính lệnh ấy gỡ để hỏi lại.

## Cách đo

Mọi phép đo chỉ đọc, sống ở `_acceptance/tham-khao-ho-so-can/rang/`:

- `do.mjs refs`: chạy `references.mjs --kind ho-so-can --json` của plugin đã cài trên cây; ghim số nguồn từng loại,
  «wide», ba mẫu chung với chỗ đứng so với trang, hai ý riêng, hai câu đang chờ.
- `do.mjs questions`: đọc hai câu bằng `tools/design-assembly/waiting.mjs` (công cụ 0.142.0): không lỗi, đủ ảnh bốn tệp,
  khuyến nghị đổi, trang bấm thử đúng đường; mỗi ảnh có trong thư mục dùng chung.
- `do.mjs privacy`: ảnh giữ lại chỉ của nguồn công khai, thư viện màn hay khối bộ linh kiện; mục sau đăng nhập không có
  ảnh; bản ghi và trang đọc không có số điện thoại hay địa chỉ thư.
- `do.mjs owner`: không câu trả lời nào của chủ kho được viết; sổ quyết định chỉ mất hàng `plug-reference`.
- `do.mjs changes`: nhánh chỉ đổi tệp của ma trận, không tệp nào dưới `tools/`, `mk/`, `ontology/`.
- `two-way.mjs`: mỗi phép đo một ca xanh trên bản sao lành và ca đỏ trên bản sao bị phá, thông điệp ghim.
- `tests/e2e/thu-tham-khao-ho-so-can.spec.ts` (mới): bốn cỡ màn của Playwright; mỗi phép soát là một hàm chạy trên
  trang, ca phá chạy cùng hàm trên trang không có thử và ghim thông điệp (nếp của `ho-so-can-khuon.spec.ts`).

## Không làm

- Không trả lời câu nào thay chủ kho; không mang thay đổi nào vào hồ sơ thật.
- Không đổi trang của loại màn `design/patterns/ho-so-can.md`: việc ấy theo câu trả lời.
- Không sửa plugin design-assembly (bốn chỗ hở đã ghi cho phiên giao việc).
- Không dựng đặc tả UX hay phiên design-pass: thứ người duyệt nhìn là chính ảnh và trang bấm thử của hai câu hỏi, và chủ
  kho chọn trên tờ quyết định.

## Rủi ro

- Ảnh màn nằm ngoài cây git: CI không thấy chúng, nên `do.mjs questions` chỉ chứng chúng ở máy chấm. Khi chủ kho trả lời,
  `decide` chép ảnh vào `design/shots/<câu>/` trong cây.
- Nút gập của trang thử là `Button` ghost của bộ linh kiện, nó làm xám nút mang `aria-expanded`, nên trạng thái nằm ở
  `data-state` và mũi tên; bản thật (nếu chủ kho giữ) dựng trên `Collapsible` của bộ linh kiện, có báo trạng thái cho
  trình đọc màn.
