---
schema_version: 1
feature: Dựng hệ thiết kế Inventory theo Figma OneHub — khai bốn bề rộng màn, xếp mọi chỗ Figma khác kho lên phiếu quyết định, rồi đổi màu, độ đậm chữ, bo góc của kho đúng theo câu trả lời của chủ kho; kho giữ tương phản, thang chữ và linh kiện
slug: dung-he-theo-figma
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui, config, docs]
screens: []
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-02
design_doc: docs/superpowers/specs/2026-12-02-dung-he-theo-figma-design.md
---

# Acceptance Contract: dung-he-theo-figma

## Context

PR phanlemanh/onehub-inventory#161, nhánh `claude/design-figma-brand`, cắt từ `main` ở `5f7fc488`. Ba commit đã có:
`design/screen-sizes.json` (bốn bề rộng), và 13 câu hỏi trên phiếu `/design-assembly:decide` trong `design/waiting/`
(repo-declares, ba câu bộ cắm, logo-logo, figma-export-in-repo, default-claude-design, hai câu nguồn ngoài do bring-in
0.110.0 xếp, figma-neutral-roles, figma-status-tones, figma-chart-colors, figma-font-weights). Vòng thêm câu thứ 14,
`figma-contrast-holds`: ba chỗ màu Figma dưới ngưỡng tương phản.

Chủ kho chốt 02/12: Figma là chuẩn cho màu, kiểu chữ, bo góc; kho là chuẩn cho tương phản, thang chữ, linh kiện. Căn cứ
trong kho: `.claude/skills/inventory-ui/SKILL.md`, mục Authority.

Source input: lời giao của phiên Figma ngày 02/12 và bàn giao `pr161-vong-nghiem-thu-ban-giao.md`; design doc ở
`design_doc`.

## Criteria

- AC-1: Given `design/screen-sizes.json` và `playwright.config.ts` ở HEAD, When đọc hai tệp, Then danh sách bề rộng của
  tệp màn bằng đúng danh sách bề rộng các dự án Playwright, cùng thứ tự (360, 414, 1024, 1440); khi một bản chép đổi một bề
  rộng của tệp màn thì phép đo đỏ và gọi tên bề rộng lệch.
- AC-2: Given tệp Figma `🦄 OMRE - OneHub Design System.fig` trên máy chấm và kho ở HEAD, When chạy bring-in 0.110.0 ở chế
  độ chỉ xem và so tay theo ma trận viết trước, Then mỗi chỗ Figma khác kho ở màu, độ đậm chữ, bo góc, thang chữ có đúng
  một câu trên phiếu (đã trả lời hay còn chờ), hoặc có tên trong mục «Ngoài phạm vi»; khi một bản chép xoá một tệp câu
  hỏi thì phép đo đỏ và gọi tên chỗ lệch mất câu.
- AC-3: Given các câu `figma-neutral-roles`, `figma-status-tones`, `figma-chart-colors`, `figma-font-weights`, và hai câu
  nguồn ngoài bo góc và thang chữ ở HEAD, When đọc lời trả lời của từng câu và `design/tokens.json`, Then câu nào lời là
  lấy theo Figma thì mọi vai câu ấy kể (danh sách vai theo câu ghim ở ma trận viết trước; vai họ màu chính như
  `--sidebar-primary`, `--sidebar-ring` không thuộc câu xám) giữ đúng giá trị Figma của ma trận ở cả sáng lẫn tối, trừ
  chỗ AC-6 giữ (cả bộ thứ hai của câu `figma-contrast-holds-2`) và chỗ Figma không có giá trị ở chế độ ấy (viền, ô nhập chế độ tối: giữ giá trị kho); câu nào bị bác hoặc còn chờ thì
  các vai ấy giữ đúng giá trị của `main` ở `5f7fc488`; khi một bản chép đổi một vai ra khỏi giá trị câu trả lời đòi thì phép
  đo đỏ và gọi tên vai, chế độ và câu.
- AC-4: Given HEAD, When chạy cổng design-assembly của kho, Then mọi cặp màu kho khai đạt ngưỡng tương phản ở cả hai chế độ
  và cổng thoát 0; một cặp dưới ngưỡng thì cổng KHÔNG thoát 0 — khi một bản chép đặt màu chính chế độ tối bằng
  `#0246ff` của Figma (3.03:1) thì cổng đỏ và gọi tên cặp ấy.
- AC-5: Given HEAD, When chạy bài màu trạng thái, Then sáu trạng thái của căn vẫn có sáu màu khác nhau ở cả hai chế độ, và
  «Đang giao dịch» không mang xanh thương hiệu (bài `tests/mau-trang-thai.test.ts` và `tests/e2e/chuan-hoa-mau.spec.ts`
  xanh).
- AC-6: Given câu `figma-contrast-holds`, `src/styles/dark.css`, `src/app/globals.css` và `design/decisions.yaml` ở HEAD, When
  chủ kho giữ câu ấy và máy đọc màu chính chế độ tối và vòng tiêu điểm chế độ sáng, Then hai giá trị bằng giá trị ở `5f7fc488` (màu
  chính tối pha 60% với trắng, vòng tiêu điểm sáng `#0246ff`), và — khi câu `figma-status-tones` được lấy theo Figma — màu lỗi chế độ tối cũng bằng giá trị ở
  `5f7fc488`; sổ có đúng một dòng cho mỗi chỗ giữ, nói giá trị Figma và tỉ lệ tương phản vì sao kho giữ; khi một bản chép
  bỏ một dòng sổ ấy thì phép đo đỏ và gọi tên chỗ giữ. Chủ kho trả lời khác thì mỗi chỗ giữ đúng màu chủ kho nêu, và
  phép đo tương phản của AC-4 vẫn phải xanh. Bộ thứ hai (câu `figma-contrast-holds-2`, do axe tìm ở vòng chấm 1): khi chủ
  kho giữ câu ấy thì thẻ tối, lớp nổi tối và chữ phụ ở cả hai chế độ bằng giá trị ở `5f7fc488`, mỗi chỗ một dòng sổ nêu
  màu Figma bị thay và tỉ lệ; khi chủ kho bác thì các vai ấy lấy Figma và bài axe của `make e2e` vẫn phải xanh.
- AC-7: Given bản chạy được của HEAD với dữ liệu mẫu, When mở màn Bảng hàng ở bề rộng 360 và 1440, chế độ sáng và tối,
  Then chữ, viền, nền của lưới, thanh bên và nhãn trạng thái đọc được, màu trên màn khớp lời trả lời đã ghi (ui-observed);
  và bài axe của `make e2e` không báo lỗi tương phản ở cả hai chế độ.
- AC-8: Given câu `logo-logo` ở HEAD, When đọc lời trả lời và `design/sources/`, Then lời «giữ» thì có một dòng logo ghim
  `public/brand/logo-mark.svg` và `public/brand/logo-horizontal.svg` theo đúng mã tệp hiện tại, và cổng design-assembly giữ
  phép kiểm ghim logo; lời khác hoặc còn chờ thì không có dòng logo; khi một bản chép đổi một byte của tệp logo đã ghim thì
  cổng đỏ và gọi tên tệp.
- AC-9: Given nhánh ở HEAD, When chạy `make check`, Then lệnh thoát 0.

## Vai × Màn

Hợp đồng không khai màn mới (`screens: []`): vòng này đổi giá trị màu, độ đậm chữ và bo góc dùng chung của mọi màn,
không dựng màn nào và không đổi ai vào màn nào. Bảng quyền giữ nguyên.

## Coverage

Bỏ quét không gian tiêu chí — xem dòng sổ «bỏ coverage-scan»: không gian đã được liệt kê đủ ở phiếu quyết định (mỗi chỗ
Figma khác kho là một câu, AC-2 đo điều đó), và các tiêu chí còn lại là các lưới sẵn có của kho.

## Out of scope

- Ghi `.claude/settings.json` theo câu `repo-declares`, và miễn móc pre-commit cho `design/outside/` theo câu
  `figma-export-in-repo`: chạm tệp hạng T3, sang PR riêng; vòng này chỉ ghi câu trả lời lên phiếu.
- Gửi hệ thiết kế sang Claude Design (`bring-out`, câu `default-claude-design`): cam kết ra ngoài kho.
- Bốn câu `color-roles-*`: lệnh decide không nhận chúng ở kho đã adopt (lỗ của công cụ).
- Vai Figma kho chưa có (gradient AI, nền chọn, biểu tượng, tông nâu/lục lam/hồng/tím, biểu đồ tuần tự và phân kỳ, mật độ,
  Pointer/Touch, Portal, Breakpoint): đi qua `intake`/`change` khi một màn cần.
- Dòng nguồn phông Inter: `font-source` 0.110.0 không ghim được phông tải qua `next/font/google`.
- Đổi cấu trúc màn, thêm linh kiện, đổi thang chữ khi chủ kho giữ thang của kho.
- Bo góc riêng của thẻ trong Figma (12px): kho tính bo góc mọi cỡ từ một `--radius` theo thang của shadcn; một vai bo góc
  riêng cho thẻ là đổi linh kiện.

## Notes

- Chấm (S4) chạy từ bản chép ngoài kho `~/dev/onehub-inventory-cham-161`, theo lệ G-0212-2 của đợt «nen», nếu chủ kho cho.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-02:
  - Ngoài-1: Trang quyết định cũ về quản trị tác tử vẫn ghi mức cao cho các bộ kiểm quan trọng, dù luật nay đã khác. Người đọc sau này có thể tin vào một luật không còn đúng.
  - Ngoài-5: Bản mới nhất chưa được chấm lại sau lần bị bác, nên chưa có bằng chứng mới rằng mọi thứ đạt. Chữ ký của chủ kho có trước bản sửa.
  - Ngoài-8: Khi một thay đổi xoá hoặc viết lại bài kiểm, luật bắt người gộp chỉ được giữ bằng lời, không có gì chặn. Người dùng cuối không thấy ảnh hưởng trực tiếp.
  - Ngoài-9: Một số kết quả mong đợi của hồ sơ chấm không được máy so sánh thật, nên nếu số ca kiểm bị bớt đi thì vẫn báo đạt. Người dùng không thấy khác biệt trên màn hình.
  - Ngoài-11: Màn hình đã dùng bo góc 8px đúng lời chủ kho, nhưng tài liệu hệ thiết kế xuất ra vẫn ghi 10px. Ai đọc tài liệu đó sẽ hiểu sai bo góc.
  - Ngoài-12: Mô tả trên PR còn nói sai số chỗ giữ và nói một mục còn mở trong khi đã sửa xong. Người duyệt có thể hiểu nhầm phần mình cần quyết.
  - Ngoài-13: Nếu sau này có người đổi màu thẻ tối hoặc chữ phụ, lỗi khó đọc chỉ bị phát hiện sau khi đã gộp vào bản chính. Người dùng có thể thấy chữ mờ trong một thời gian ngắn.
  - Ngoài-14: Sổ ghi tỉ lệ độ rõ chữ hơi khác số thực trên nền đang dùng, nhưng cả hai đều đủ rõ. Người dùng không thấy khác biệt.
  - Ngoài-18: Thẻ Cổng 2 gửi chủ kho thiếu các quyết định phạm vi đã duyệt ở Cổng 1 và chỉ báo có 12 dòng hỏng. Chủ kho có thể ký mà không thấy những điều mình đã duyệt, nên cần sửa hồ sơ trước khi ký.
  - Ngoài-19: Phép kiểm chỉ so chuỗi chữ nên nếu màu thẻ tối đổi sau này, nó không báo đỏ. Người dùng có thể gặp chữ khó đọc hơn mà không ai hay.
  - Ngoài-20: The record of the owner's approval to keep the second set of colours and amend two criteria may be skipped silently by tools that read the ledger. The decision itself is still stated in the chat and the waiting sheet.
  - Ngoài-21: The pull request text still says one question is waiting for the owner when it has been answered, so a reader may think more decisions are open than there are.
  - Ngoài-23: The line recording the owner's ruling on keeping the second set of colours is malformed, so tools that read the ledger may drop it without any warning and the approval looks missing.
  - Ngoài-24: Bản mới nhất chưa được chấm lại sau lần bị bác, nên chưa có bằng chứng rằng màu mới đọc được rõ ở cả hai chế độ sáng và tối.
  - Ngoài-25: Phần tóm tắt của thay đổi nói chưa đổi giá trị nào trong khi thực tế đã đổi màu, độ đậm chữ và bo góc, và thiếu một câu hỏi còn chờ chủ kho. Người ký có thể quyết định dựa trên bản tóm tắt sai.
  - Ngoài-26: Nhật ký ghi ba chỗ giữ màu vì tương phản trong khi thực tế là sáu chỗ. Người đọc sau này hiểu sai phạm vi thay đổi.
  - Ngoài-29: Tài liệu khởi đầu vẫn nói bản đồ sản phẩm và lộ trình nằm trong kho, trong khi giờ chúng được vẽ cục bộ. Người mới có thể tìm sai chỗ.
  - Ngoài-30: Phép kiểm cho ba chỗ giữ màu mới chỉ cần có một tỉ lệ nào đó trong sổ, nên một ghi chú sai số vẫn qua. Màu hiển thị cho người dùng không bị ảnh hưởng.
  - Ngoài-31: Một ghi chú tương phản có số sai vẫn qua phép kiểm của nhóm giữ màu mới. Người dùng không thấy khác biệt trên màn hình.
  - Ngoài-32: Danh sách chỗ giữ màu mới được gõ tay, nên nếu có thêm một chỗ thiếu tương phản thì phép đo vẫn xanh. Có thể có chữ khó đọc lọt qua mà không ai báo.
  - Ngoài-35: Mô tả PR nói chưa đổi giá trị nào và còn 13 câu chờ, trong khi thực tế màu và bo góc đã đổi và chủ kho đã trả lời. Người duyệt có thể hiểu sai phạm vi thay đổi.
  - Ngoài-36: Trang quyết định cũ về quản trị tác tử còn ghi mức cao cho các bộ kiểm quan trọng, nay đã sai. Người đọc sau này có thể tin vào luật không còn đúng.
  - Ngoài-37: Tài liệu hướng dẫn tác tử vẫn nói PR bậc thấp tự gộp, nhưng thực tế không có gì tự gộp. Tác tử có thể chờ một việc không bao giờ xảy ra.
  - Ngoài-39: Phép kiểm tự động của PR còn đỏ vì lượt chấm chưa viết báo cáo bằng chứng. Chưa thể coi PR là đã đạt.
  - Ngoài-41: Phép đo chỉ kiểm có tệp câu hỏi, không kiểm câu hỏi có thật sự nhắc đến vai màu. Một vai có thể lọt mà không ai hỏi chủ kho.
  - Ngoài-42: Hai màu nghịch đảo của hệ không nằm trong bảng so với Figma, nên nếu chúng lệch cũng không ai biết.
  - Ngoài-43: Phép đo màu trên màn chỉ đọc giá trị khai báo, không đọc màu thật mà nền và chữ hiển thị. Một chỗ dùng sai màu vẫn có thể qua.
