---
schema_version: 1
feature: Gom tham khảo cho loại màn Hồ sơ căn từ bốn loại nguồn và đưa hai câu hỏi có ảnh, trang bấm thử lên tờ quyết định để chủ kho chọn bằng mắt; sản phẩm không đổi tới khi chủ kho trả lời
slug: tham-khao-ho-so-can
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui, docs]
screens: [proto, inventory]
status: approved
approved_by: Phan Le Manh
approved_at: 2026-12-12
design_doc: docs/superpowers/specs/2026-12-12-tham-khao-ho-so-can-design.md
---

# Acceptance Contract: tham-khao-ho-so-can

## Context

Nhánh `claude/reference-ho-so-can-61f382` (PR #304), xếp chồng lên `chore/design-assembly-upgrade-0-142-0` (PR #303, công
cụ design-assembly 0.142.0). Việc đã làm trước khi mở hồ sơ, theo lệnh `/design-assembly:references` của plugin 0.142.0:
bản ghi `design/references/ho-so-can.json` (ngôn ngữ `vi`) và trang đọc `design/references/ho-so-can.md`, sáu ảnh nguồn
công khai ở `design/references/ho-so-can/`, hai câu hỏi có ảnh trên hàng chờ (`so-chinh-canh-gia`, `phan-gap-duoc`), trang
bấm thử `/proto/ho-so-can?thu=<điểm>`, bốn câu chọn plug do `plugs --reask reference` xếp, và hàng `plug-reference` của sổ
quyết định do chính lệnh ấy gỡ để hỏi lại. Lưới trước-gộp đỏ ở #304 vì PR chạm tệp ngoài nhóm miễn mà không có hồ sơ;
hồ sơ này là hồ sơ ấy.

Source input: việc giao từ phiên «design-assembly: tham khảo tổng hợp nhiều nguồn» ngày 2026-12-12 (gom tham khảo cho
`ho-so-can` từ ít nhất ba loại nguồn, ảnh như hiện tại và như đổi ở 360 và 1440, trang thử cho điểm hành vi, trình chủ kho
chọn bằng mắt) và lời chủ kho «Mở hồ sơ cho #304»; design doc ở `design_doc`.

## Criteria

- AC-1: Given nhánh ở HEAD, When chạy `make check`, Then lệnh thoát 0.
- AC-2: Given HEAD và plugin design-assembly 0.142.0 đã cài, When chạy `references.mjs --kind ho-so-can --json`, Then lệnh
  đọc được bản ghi (thoát 1: còn câu chờ chủ kho, không phải 2), ghi ngôn ngữ `vi`, đếm sản phẩm 2 · nghiên cứu 2 · bộ
  linh kiện 2 · thư viện màn 3 · người dùng 0 và gọi gom là rộng; ba mẫu chung: `anh-va-gia-dau-ho-so` khớp trang dòng 25,
  `so-chinh-canh-gia` trái trang dòng 38, `phan-gap-duoc` trang chưa nói; hai ý một nguồn để riêng; hai câu
  `reference-ho-so-can-so-chinh-canh-gia` và `reference-ho-so-can-phan-gap-duoc` đang chờ. Phép đo đỏ khi bản ghi bỏ hai mục
  nghiên cứu (gom thành hẹp) và khi một câu trích không còn ở dòng của nó, mỗi lần gọi tên.
- AC-3: Given hai câu hỏi tham khảo trên hàng chờ, When đọc bằng `tools/design-assembly/waiting.mjs` ở HEAD, Then cả hai
  không lỗi, mỗi câu kê ảnh nguồn, `keep-360.png` `keep-1440.png` `change-360.png` `change-1440.png`, khuyến nghị
  `change`, trang thử `/proto/ho-so-can?thu=<điểm>` với tệp `record-showcase.tsx`, và mỗi ảnh màn có trong thư mục git dùng
  chung `<git-common-dir>/design-assembly/shots/reference-ho-so-can-<điểm>/` (hay thư mục biến `DA_SHOTS` trỏ tới); mỗi
  ảnh `keep-*` là màn không có thử và mỗi ảnh `change-*` là trang `?thu=<điểm>` đúng điểm, ở đúng cỡ tên tệp nói. Phép đo đỏ khi một câu mất ảnh màn hiện tại
  và khi một ảnh màn vắng khỏi thư mục, mỗi lần gọi tên câu và tệp.
- AC-4: Given bản ghi, trang đọc và thư mục ảnh tham khảo, When soát, Then mỗi ảnh giữ lại thuộc một mục sản phẩm công
  khai, một màn thư viện hay một khối bộ linh kiện, nằm dưới `design/references/ho-so-can/` và được đúng một mục gọi tên;
  không mục `own-account` nào có ảnh; bản ghi và trang đọc không có số điện thoại hay địa chỉ thư. Phép đo đỏ khi một mục
  `own-account` có ảnh, khi trang đọc có một số điện thoại, khi thư mục có ảnh không mục nào gọi, mỗi lần gọi tên.
- AC-5: Given nhánh, When so với chỗ nó rời nhánh của #303, Then sáu câu mới của hàng chờ không mang khoá trả lời
  (`answer`, `said`, `by`, `on`), không tệp nào thêm dưới `design/answers/`, và thay đổi duy nhất của
  `design/decisions.yaml` là gỡ hàng `plug-reference` (theo Hỏi-1: chủ kho giữ việc hỏi lại; nếu chủ kho chọn khôi
  phục, tiêu chí đổi thành «sổ không đổi, năm câu mới»). Phép đo đỏ khi một câu mang `answer`, khi có tệp trả lời mới, khi sổ
  đổi một hàng khác, mỗi lần gọi tên.
- AC-6: Given hồ sơ một căn mở trên Bảng hàng (`/inventory`) với từng vai trong bốn vai (Đầu chủ, Đầu khách, Trưởng
  nhóm, Quản trị sàn), trên màn mẫu `/proto/ho-so-can` không có `thu` và với một `thu` không có trong bảng thử, When nhìn
  ở bốn cỡ màn, Then không có dòng số chính dưới giá và tên mỗi phần là chữ, không phải nút gập — sản phẩm y như trước
  (bốn vai × bốn cỡ trên `/inventory`, hai trang mẫu × bốn cỡ).
- AC-7: Given `/proto/ho-so-can?thu=so-chinh-canh-gia`, When mở một căn, Then ngay dưới trạng thái và giá có một dòng
  «diện tích · loại căn» lấy từ căn ấy; bấm sửa hồ sơ thì dòng ấy ẩn.
- AC-8: Given `/proto/ho-so-can?thu=phan-gap-duoc`, When mở một căn, Then mọi phần mở sẵn; bấm tên một phần thì thân phần ấy
  ẩn và nút mang `data-state="closed"`, bấm lại thì thân hiện và `data-state="open"`; các phần khác không đổi.
- AC-9: Given nhánh, When kê tệp đổi từ chỗ nó rời nhánh của #303 (hay `origin/main` khi #303 đã gộp), Then mọi tệp thuộc
  ma trận: bản ghi, trang đọc và ảnh tham khảo, sáu câu hàng chờ, `design/decisions.yaml`, năm tệp mã của trang thử, dòng
  nhật ký wiki, bài thử mới, hồ sơ, design doc và plan; không tệp nào dưới `tools/`, `mk/`, `ontology/`, `db/`. Phép đo đỏ
  khi nhánh đổi một tệp ngoài ma trận, gọi tên tệp ấy.

## Coverage

Hai trục viết tay: phần việc đã làm × người đọc nó. Không quét hình thái: dòng sổ `descope` «bỏ coverage-scan».

| Phần việc | Người hay máy đọc | Tiêu chí |
| --- | --- | --- |
| Bản ghi và trang đọc tham khảo | lệnh `references.mjs` của plugin | AC-2, AC-4 |
| Ảnh nguồn | chủ kho trên tờ quyết định; người soát dữ liệu cá nhân | AC-4 |
| Hai câu hỏi có ảnh | `waiting.mjs` của kho (cổng, `decide`) | AC-1, AC-3 |
| Ảnh màn hiện tại và màn đổi | chủ kho ở Cổng Phạm vi và trên tờ quyết định | AC-3 |
| Bốn câu chọn plug và hàng `plug-reference` gỡ | cổng (`decision-sheet`), `decide` | AC-1, AC-5 |
| Trang thử số chính | chủ kho bấm; hồ sơ thật không đổi | AC-6, AC-7 |
| Trang thử phần gập | chủ kho bấm; hồ sơ thật không đổi | AC-6, AC-8 |
| Mã của trang thử trong `listings/ui` | hồ sơ thật trên Bảng hàng, mọi vai | AC-1, AC-6 |
| Phạm vi tệp của nhánh | lưới trước-gộp | AC-9 |

## Vai × Màn

Trang thử chỉ có ở màn mẫu phát triển (`proto`, trả 404 ở bản build production). Hồ sơ căn trên Bảng hàng không đổi cho vai
nào (AC-6); các vai giữ đúng nút và phần như trước.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
|---|---|---|---|---|
| inventory | được — hồ sơ như trước, không dòng số chính, tên phần là chữ | được — hồ sơ như trước, không dòng số chính, tên phần là chữ | được — hồ sơ như trước, không dòng số chính, tên phần là chữ | được — hồ sơ như trước, không dòng số chính, tên phần là chữ |
| proto | được — chỉ ở bản phát triển: `?thu=` mở dòng số chính hay phần gập | được — chỉ ở bản phát triển: như Đầu chủ | được — chỉ ở bản phát triển: như Đầu chủ | được — chỉ ở bản phát triển: như Đầu chủ |

## Out of scope

- Trả lời các câu chờ chủ kho trên tờ quyết định (`/design-assembly:decide`), hai câu tham khảo lẫn bốn câu chọn plug.
- Đưa dòng số chính hay phần gập vào hồ sơ thật, và sửa trang của loại màn `design/patterns/ho-so-can.md`: theo câu trả lời.
- Nâng công cụ design-assembly: PR #303.
- Sửa plugin design-assembly (bốn chỗ hở đã ghi cho phiên giao việc).

## Notes

- Ảnh màn nằm ngoài cây git, trong thư mục git dùng chung của kho `onehub-inventory` trên máy Mac Studio; CI không thấy
  chúng, nên AC-3 chấm trên chính máy ấy, hay ở máy khác với `DA_SHOTS` trỏ tới bản chép nguyên của thư mục. Bản sao
  khác của kho có thư mục dùng chung riêng, rỗng: E4 đỏ và gọi tên tệp, không ai chụp lại ảnh để làm xanh. Khi chủ kho
  trả lời, `decide` chép ảnh vào `design/shots/<câu>/`.
- AC-2 đọc plugin đã cài ở `~/.claude/plugins/cache/design-assembly/design-assembly/0.142.0`; biến `DA_PLUGIN` trỏ chỗ
  khác khi chấm trên máy khác.
- PR này chỉ đọc được sau khi #303 gộp: hai câu dùng khoá mà chỉ công cụ 0.142.0 đọc.
