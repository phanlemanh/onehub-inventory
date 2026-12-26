---
schema_version: 1
feature: Gom tham khảo cho loại màn Hồ sơ căn từ bốn loại nguồn, đưa hai câu hỏi có ảnh màn hiện tại và màn đổi lên tờ quyết định, và ghi lời chủ kho chọn đổi cả hai; sản phẩm không đổi
slug: tham-khao-ho-so-can
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [docs]
screens: []
status: implemented
approved_by: Phan Le Manh
approved_at: 2026-12-13
design_doc: docs/superpowers/specs/2026-12-12-tham-khao-ho-so-can-design.md
---

# Acceptance Contract: tham-khao-ho-so-can

## Context

Nhánh `claude/reference-ho-so-can-61f382` (PR #304), xếp chồng lên `chore/design-assembly-upgrade-0-142-0` (PR #303, công
cụ design-assembly 0.142.0). Việc đã làm trước khi mở hồ sơ, theo lệnh `/design-assembly:references` của plugin 0.142.0:
bản ghi `design/references/ho-so-can.json` (ngôn ngữ `vi`) và trang đọc `design/references/ho-so-can.md`, sáu ảnh nguồn
công khai ở `design/references/ho-so-can/`, hai câu hỏi có ảnh trên hàng chờ (`so-chinh-canh-gia`, `phan-gap-duoc`), bốn
câu chọn plug do `plugs --reask reference` xếp, và hàng `plug-reference` của sổ quyết định do chính lệnh ấy gỡ để hỏi lại.
Lưới trước-gộp đỏ ở #304 vì PR chạm tệp ngoài nhóm miễn mà không có hồ sơ; hồ sơ này là hồ sơ ấy.

Ngày 12/12, sau Cổng Phạm vi lần đầu, chủ kho chọn «Tách trang thử ra»: trang bấm thử `/proto/ho-so-can?thu=<điểm>` và mã
của nó trong `src/` rời PR này; hai câu hỏi trỏ tới ảnh, không trỏ trang thử. Trang thử đi cùng việc sửa màn thật, trong
một vòng nghiệm thu riêng, khi chủ kho chọn đổi. Hồ sơ vì thế mở lại Cổng Phạm vi với bộ tiêu chí hẹp hơn.

Source input: việc giao từ phiên «design-assembly: tham khảo tổng hợp nhiều nguồn» ngày 2026-12-12 (gom tham khảo cho
`ho-so-can` từ ít nhất ba loại nguồn, ảnh như hiện tại và như đổi ở 360 và 1440, trình chủ kho chọn bằng mắt), lời chủ kho
«Mở hồ sơ cho #304», lời chủ kho «Tách trang thử ra» do phiên «Design assembly audit» chuyển, và câu trả lời chủ kho gõ ở
phiên này ngày 13/12 («Hỏi-1: giữ hỏi lại; plug-reference giữ; reference-ho-so-can-so-chinh-canh-gia giữ;
reference-ho-so-can-phan-gap-duoc giữ») cùng lời chọn «Vào #304, duyệt lại»; design doc ở `design_doc`.

Ngày 13/12 chủ kho trả lời trên tờ quyết, và chọn ghi lời ấy ngay trong PR này. `decide` ghi ba câu (plug của ổ tham khảo
và hai câu tham khảo, cả ba «giữ» khuyến nghị), một tệp `design/answers/2026-12-13-1.json`, và chép bốn ảnh màn đổi vào
`design/shots/`; nó xoá mọi ảnh của hai câu khỏi thư mục git dùng chung, kể cả ảnh màn hiện tại. Hồ sơ vì thế mở lại Cổng
Phạm vi lần ba.

## Criteria

- AC-1: Given nhánh ở HEAD, When chạy `make check`, Then lệnh thoát 0.
- AC-2: Given HEAD và plugin design-assembly 0.142.0 đã cài, When đọc bản ghi tham khảo, Then bản ghi ghi ngôn ngữ `vi`,
  đếm sản phẩm 2 · nghiên cứu 2 · bộ linh kiện 2 · thư viện màn 3 · người dùng 0 và gom là rộng; ba mẫu chung:
  `anh-va-gia-dau-ho-so` khớp trang dòng 25, `so-chinh-canh-gia` trái trang dòng 38, `phan-gap-duoc` trang chưa nói; hai ý
  một nguồn để riêng; hai câu `reference-ho-so-can-so-chinh-canh-gia` và `reference-ho-so-can-phan-gap-duoc` đã có lời.
  `references.mjs --kind ho-so-can --json` đọc bản ghi (thoát 1), hoặc — chừng nào chỗ hở 6 của plugin còn — từ chối nó
  (thoát 2) chỉ vì ảnh `keep-*` của một câu đã có lời vắng khỏi thư mục dùng chung; khi ấy phép đo đếm từ chính bản ghi và
  trang của loại màn. Phép đo đỏ khi bản ghi bỏ hai mục nghiên cứu (gom thành hẹp), khi một câu trích không còn ở dòng
  của nó, và khi một câu mất lời, mỗi lần gọi tên.
- AC-3: Given hai câu hỏi tham khảo trên hàng chờ, When đọc bằng `tools/design-assembly/waiting.mjs` ở HEAD, Then cả hai
  không lỗi, mỗi câu kê ảnh nguồn, `keep-360.png` `keep-1440.png` `change-360.png` `change-1440.png`, khuyến nghị
  `change`, không trỏ trang bấm thử nào, mang lời `keep` của chủ kho, và hai ảnh `change-360.png` `change-1440.png` của
  mỗi câu nằm trong cây ở `design/shots/reference-ho-so-can-<điểm>/`; mỗi ảnh cho thấy đúng thay đổi câu khuyến nghị, ở
  đúng cỡ tên tệp nói. Phép đo đỏ khi một câu mất ảnh màn hiện tại, khi một câu mất lời và khi một ảnh màn đổi vắng khỏi
  cây, mỗi lần gọi tên câu và tệp.
- AC-4: Given bản ghi, trang đọc và thư mục ảnh tham khảo, When soát, Then mỗi ảnh giữ lại thuộc một mục sản phẩm công
  khai, một màn thư viện hay một khối bộ linh kiện, nằm dưới `design/references/ho-so-can/` và được đúng một mục gọi tên;
  không mục `own-account` nào có ảnh; bản ghi và trang đọc không có số điện thoại hay địa chỉ thư. Phép đo đỏ khi một mục
  `own-account` có ảnh, khi trang đọc có một số điện thoại, khi thư mục có ảnh không mục nào gọi, mỗi lần gọi tên.
- AC-5: Given nhánh, When so với chỗ nó rời nhánh của #303, Then trong sáu câu mới của hàng chờ đúng ba câu
  (`plug-reference`, `reference-ho-so-can-so-chinh-canh-gia`, `reference-ho-so-can-phan-gap-duoc`) mang lời `keep` của
  Phan Le Manh ngày 2026-12-13, ba câu plug còn lại không mang khoá trả lời nào (`answer`, `said`, `by`, `on`); nhánh thêm
  đúng một tệp dưới `design/answers/`, `2026-12-13-1.json`, giữ đúng ba lời ấy; và thay đổi duy nhất của
  `design/decisions.yaml` là gỡ hàng `plug-reference` (theo Hỏi-1: chủ kho giữ việc hỏi lại). Phép đo đỏ khi một câu
  khác mang `answer`, khi có thêm tệp trả lời, khi tệp trả lời mang tên người khác, khi sổ đổi một hàng khác, mỗi lần gọi
  tên.
- AC-6: Given nhánh, When kê tệp đổi từ chỗ nó rời nhánh của #303 (hay `origin/main` khi #303 đã gộp), Then mọi tệp thuộc
  ma trận: bản ghi, trang đọc và ảnh tham khảo, sáu câu hàng chờ, `design/decisions.yaml`, tệp trả lời và bốn ảnh màn đổi
  dưới `design/shots/`, dòng nhật ký wiki, hồ sơ, design doc và plan; không tệp nào dưới `src/`, `tests/`, `tools/`, `mk/`, `ontology/`, `db/` — mã sản phẩm y như trước. Phép đo
  đỏ khi nhánh đổi một tệp ngoài ma trận, gọi tên tệp ấy.

## Coverage

Hai trục viết tay: phần việc đã làm × người đọc nó. Không quét hình thái: dòng sổ `descope` «bỏ coverage-scan».

| Phần việc | Người hay máy đọc | Tiêu chí |
| --- | --- | --- |
| Bản ghi và trang đọc tham khảo | lệnh `references.mjs` của plugin | AC-2, AC-4 |
| Ảnh nguồn | chủ kho trên tờ quyết định; người soát dữ liệu cá nhân | AC-4 |
| Hai câu hỏi có ảnh | `waiting.mjs` của kho (cổng, `decide`) | AC-1, AC-3 |
| Ảnh màn đổi chủ kho đã chọn | người làm vòng sửa màn thật sau này | AC-3 |
| Lời chủ kho trên tờ quyết | cổng (`decision-sheet`), vòng sửa màn thật | AC-1, AC-5 |
| Bốn câu chọn plug và hàng `plug-reference` gỡ | cổng (`decision-sheet`), `decide` | AC-1, AC-5 |
| Phạm vi tệp của nhánh, mã sản phẩm không đổi | lưới trước-gộp; mọi vai trên Bảng hàng | AC-6 |

## Vai × Màn

Hợp đồng không khai màn sản phẩm (`screens: []`): nhánh không đổi tệp nào dưới `src/` (AC-6), nên mọi vai thấy mọi màn y
như trước.

## Out of scope

- Ba câu chọn plug còn lại (`plug-foundations`, `plug-content`, `plug-accessibility-report`): đã có lời ở PR #298, khi
  gộp lấy theo #298.
- Trang bấm thử và việc đưa dòng số chính hay phần gập vào hồ sơ thật, cùng việc mang hai lời vào trang của loại màn
  `design/patterns/ho-so-can.md`: một vòng nghiệm thu riêng — chủ kho đã chọn đổi cả hai.
- Nâng công cụ design-assembly: PR #303.
- Sửa plugin design-assembly (sáu chỗ hở đã ghi cho phiên giao việc).

## Notes

- Ảnh màn hiện tại (`keep-*`) không còn ở đâu: chúng chỉ nằm trong thư mục git dùng chung, và `decide` xoá mọi ảnh của
  câu đã có lời khỏi thư mục ấy, chỉ chép ảnh nhóm chủ kho chọn (`change-*`) vào cây. `references.mjs` vẫn đòi ảnh `keep-*`
  của một điểm thành câu hỏi, nên từ chối bản ghi trên mọi máy (chỗ hở 6, đã báo phiên giao việc); AC-2 nói rõ cách đo
  trong lúc ấy. Hồ sơ căn đang chạy không đổi (AC-6), nên ai cần lại ảnh hiện tại thì chụp lại màn thật.
- Bốn ảnh `change-*` nay ở trong cây, CI thấy chúng. Chúng được chụp từ trang bấm thử trước khi tách; trang ấy không còn
  trong PR, nên E10 so ảnh với câu khuyến nghị thay vì với một trang chạy được.
- Điểm `phan-gap-duoc` ghi `about: look`: công cụ 0.142.0 đòi một điểm hành vi có trang thử khi nó có ảnh màn đổi
  (dòng sổ nói rõ).
- AC-2 đọc plugin đã cài ở `~/.claude/plugins/cache/design-assembly/design-assembly/0.142.0`; biến `DA_PLUGIN` trỏ chỗ
  khác khi chấm trên máy khác.
- PR này chỉ đọc được sau khi #303 gộp: hai câu dùng khoá mà chỉ công cụ 0.142.0 đọc.
