# Dựng hệ thiết kế Inventory theo Figma OneHub — thiết kế (02/12/2026)

Hồ sơ: `_acceptance/dung-he-theo-figma/`. PR phanlemanh/onehub-inventory#161, nhánh `claude/design-figma-brand`.
Hạng T2: vòng chỉ đổi `design/**`, `src/app/globals.css`, `src/styles/*`, hồ sơ và một dòng nhật ký wiki.

## Mục tiêu

Chủ kho chốt ngày 02/12: tệp Figma «OMRE – OneHub Design System» là chuẩn cho **màu, kiểu chữ, bo góc**; kho là chuẩn
cho **tương phản, thang chữ, linh kiện**. Căn cứ đã ghi trong kho trước vòng: `.claude/skills/inventory-ui/SKILL.md`,
mục Authority — «Brand (logo, colours, type, tone): OneHub DS.» và «A deviation needs a line in `design/decisions.yaml`».

Vòng làm ba việc:

1. Khai bốn bề rộng màn của kho cho design-assembly (`design/screen-sizes.json`, đã có trên nhánh).
2. Xếp mọi chỗ Figma khác kho thành câu hỏi trên phiếu `/design-assembly:decide` (14 câu: 13 đã có trên nhánh, thêm
   `figma-contrast-holds` lúc soạn vòng), để chủ
   kho trả lời một lượt cùng Cổng Phạm vi.
3. Sau khi chủ kho trả lời: sửa stylesheet đúng theo từng câu trả lời, ghi lại tệp token và bản xuất hệ thiết kế, ghi
   dòng sổ thiết kế cho chỗ kho giữ vì tương phản, và dòng logo nếu chủ kho giữ logo.

Vòng không đổi cấu trúc màn nào, không thêm linh kiện, không thêm vai màu mới.

## Ánh xạ Figma → kho

Kho theo ReUI: `--X-foreground` là màu chữ của tông trên nền nhạt. Figma theo shadcn gốc: `color.X-foreground` là chữ
trên nền đặc, màu chữ của tông là `color.tone.X.text`. Ánh xạ:

| Kho                                                                        | Figma, sáng                           | Figma, tối                     |
| -------------------------------------------------------------------------- | ------------------------------------- | ------------------------------ |
| `--X` (nền, viền, chữ thường…)                                             | `color.X`                             | `color.X` chế độ tối           |
| `--success`, `--warning`, `--destructive`                                  | `color.X` (#10a46c, #ff7a00, #df2622) | `color.X` chế độ tối           |
| `--success-foreground`, `--warning-foreground`, `--destructive-foreground` | `color.tone.X.text`                   | `color.tone.X.text` chế độ tối |
| `--chart-1…5`                                                              | `color.chart-1…5`                     | `color.chart-1…5` chế độ tối   |

Vai nào Figma không có giá trị ở một chế độ (viền và ô nhập chế độ tối) thì giữ giá trị kho ở chế độ ấy.

`color.tone.X.solid` của Figma (#0e8456, #b85700, #a61e1a) là nền đặc mang chữ trắng; kho không có vai ấy, nên không
dùng — câu `figma-status-tones` hỏi đúng các giá trị `color.X`.

Lối khác — lấy `color.X-foreground` của Figma cho `--X-foreground` — làm chữ tông thành chữ trắng trên nền nhạt ở mọi
nhãn trạng thái: chết.

Giá trị cụ thể của từng vai, hai chế độ, nằm trong ma trận viết trước `_acceptance/dung-he-theo-figma/rang/matrix.mjs`,
rút bằng bộ đọc Figma của design-assembly 0.110.0 từ tệp `.fig` (không chép tay), và các phép đo đọc ma trận ấy.

## Theo câu trả lời trên phiếu

| Câu                                                | Nếu chủ kho lấy theo khuyến nghị                                                                                        | Nếu chủ kho bác                                            |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `figma-neutral-roles`                              | họ xám lạnh và màu phụ xanh nhạt của Figma cho chữ, viền, ô nhập, nền phụ, thẻ, lớp nổi, thanh bên                      | giữ xám trung tính                                         |
| `figma-status-tones`                               | ba tông lỗi, thành công, cảnh báo theo Figma, trừ màu lỗi chế độ tối (giữ vì tương phản); «Đang giao dịch» giữ tím hồng | giữ ba tông hiện tại                                       |
| `figma-chart-colors`                               | năm màu biểu đồ Figma, có bản tối                                                                                       | giữ năm màu OneHub                                         |
| `figma-font-weights`                               | chữ thường 450, đậm vừa 550                                                                                             | giữ 400 và 600                                             |
| `figma-contrast-holds`                             | kho giữ ba chỗ vì tương phản, mỗi chỗ một dòng sổ                                                                       | mỗi chỗ lấy màu chủ kho nêu, cổng tương phản vẫn phải xanh |
| `outside-…-corner-radius`                          | phiếu khuyên giữ 0.625rem; máy khuyên lấy 8px (xem dưới)                                                                | —                                                          |
| `outside-…-type-scale`                             | giữ thang chữ của kho                                                                                                   | lấy thang major-second                                     |
| `logo-logo`                                        | ghi dòng logo ghim hai tệp                                                                                              | không ghi dòng logo                                        |
| `figma-export-in-repo`                             | ghi lời; việc miễn móc và ghim tệp sang PR riêng (T3)                                                                   | không ghim; đối chiếu từ tệp `.fig`                        |
| `repo-declares`, `plug-*`, `default-claude-design` | ghi lời; việc ghi `.claude/settings.json` sang PR riêng (T3); gửi Claude Design không làm ở vòng này                    | ghi lời                                                    |

Bo góc: khuyến nghị in sẵn của plugin là «giữ 0.625rem — sổ thắng nguồn ngoài», vì plugin không biết lời chủ kho 02/12
«Figma là chuẩn bo góc». Máy khuyên **lấy 8px** (thẻ 12px theo Figma) theo lời ấy. Đây vẫn là câu của chủ kho: máy chỉ
nêu hai khuyến nghị cạnh nhau.

Thang chữ: chủ kho chốt kho là chuẩn thang chữ, nên khuyến nghị «giữ standard» của phiếu khớp lời chủ kho.

## Chỗ kho giữ vì tương phản

Khuyến nghị của máy; chủ kho trả lời ở câu `figma-contrast-holds` (thêm lúc soạn vòng, sau phản biện). Giữ thì mỗi chỗ
một dòng `design/decisions.yaml` (luật Authority: lệch thương hiệu phải có dòng sổ):

- **Màu chính chế độ tối.** Figma `#0246ff` chữ trắng: 3.03:1 trên nền tối, dưới 4.5:1 khi kho dùng màu chính làm chữ.
  Kho giữ `color-mix(in oklch, #0246ff 60%, white)` (7.37:1).
- **Vòng tiêu điểm chế độ sáng.** Figma `#75a2fe`: 2.51:1 trên trắng, dưới 3:1 cho viền tiêu điểm. Kho giữ `#0246ff`
  (6.32:1).
- **Màu lỗi chế độ tối** (chỉ khi chủ kho lấy ba tông Figma). Figma `#df2622`: 4.05:1 trên nền tối, 2.99:1 trên thẻ tối,
  dưới 4.5:1 cho chữ lỗi. Kho giữ đỏ hiện tại (red-400, 7.16:1). Máy đo ra chỗ này lúc soạn vòng; câu
  `figma-status-tones` đã được viết lại để nói điều đó trước khi trình.

«Đang giao dịch» giữ tím hồng không phải chuyện tương phản: đó là lời chủ kho 28/11 (VP11), `tests/mau-trang-thai.test.ts`
giữ. Nó đi cùng câu `figma-status-tones`.

## Ngoài phạm vi

- Ghi `.claude/settings.json` theo câu `repo-declares`, và miễn móc pre-commit cho `design/outside/` theo câu
  `figma-export-in-repo`: cả hai chạm tệp hạng T3 (`.claude/settings.json`, `.pre-commit-config.yaml`, `.gitleaks.toml`),
  sang PR riêng. Câu trả lời vẫn ghi trên phiếu ở vòng này.
- Gửi hệ thiết kế sang Claude Design (`bring-out`, câu `default-claude-design`): cam kết ra ngoài kho, khó đảo.
- Bốn câu `color-roles-*`: phiếu nói «trả lời bằng lệnh khác», nhưng ở kho đã adopt lệnh decide không nhận chúng — lỗ
  của công cụ, không phải câu của vòng.
- Vai Figma mà kho chưa có (`ai.gradient-*`, `bg.selected*`, `icon.*`, các tông nâu/lục lam/hồng/tím, biểu đồ tuần tự và
  phân kỳ, trục mật độ, Pointer/Touch, Portal, Breakpoint): thêm vai là đổi thiết kế, đi qua `intake`/`change` khi một
  màn cần.
- Bo góc riêng của thẻ (12px trong Figma): kho tính mọi cỡ bo góc từ một `--radius`; vai riêng cho thẻ là đổi linh kiện.
- Dòng nguồn phông Inter: kho tải Inter qua `next/font/google`, `font-source` 0.110.0 không ghim được (không gói, không
  tệp).

## Phép đo

Chín tiêu chí, ghi ở hợp đồng. Mỗi phép đo máy có cặp hai chiều trên cùng bản sao: vật lành xanh, phá vật thật thì đỏ
với thông điệp ghim. Màn mẫu Bảng hàng được nhìn ở 360 và 1440, sáng và tối, sau khi đổi.

## Đặc tả UX

Bỏ — vòng không đổi cấu trúc màn (sổ quyết định, dòng «bỏ đặc-tả-UX»). Bù cho khoảnh khắc nhìn trước Cổng Phạm vi:
bản Figma vẽ trên màn của kho bằng `specimen.mjs --section direction --from <.fig>` của design-assembly, gửi kèm thẻ.
