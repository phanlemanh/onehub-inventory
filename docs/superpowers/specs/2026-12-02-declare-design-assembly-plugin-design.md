# Khai plugin design-assembly cho cả đội

Ngày: 2026-12-02 · Hồ sơ: `_acceptance/declare-design-assembly-plugin/` · PR #163 · nhánh `claude/da-inv-declare-plugin`

## Bối cảnh

Ai mở kho Inventory hiện phải tự cài plugin design-assembly thì mới có các lệnh mà cổng thiết kế chạy. Ở Repo Standards
chủ kho đã quyết: chỉ kỹ năng `init` của design-assembly ghi phần khai plugin vào `.claude/settings.json`. Câu
`repo-declares` trên hàng chờ của plugin đã có lời chủ kho trên main: «keep» (Manh Phan, 2026-12-02), tức khai đúng
plugin này, không thêm plugin hay máy chủ ngoài nào.

## Việc đã làm

`/design-assembly:init --dry-run` rồi `/design-assembly:init` trên nhánh cắt từ `origin/main` ở `47a61c12`. Lệnh ghi:

- `.claude/settings.json`: thêm chợ `design-assembly` (nguồn GitHub `phanlemanh/design-assembly`) và bật
  `design-assembly@design-assembly`. Quyền, móc và các plugin khác giữ nguyên.
- `design/decisions.yaml`: bốn dòng `repo-declares`, `plug-reference`, `plug-screen-build`, `plug-design-review`, mỗi
  dòng ghi lời «keep» của chủ kho đã có trên hàng chờ.
- `design/waiting/`: bốn câu đã trả lời rời hàng chờ.
- `.mcp.json` không đổi: lời chủ kho không khai máy chủ nào.

Cộng một dòng nhật ký wiki.

## Điều chủ kho cần biết

- PR chạm `.claude/settings.json` (tệp quyền của máy), nên theo `AGENTS.md` chủ kho gộp.
- Mục chợ do `init` ghi không ghim bản (không có `ref`), trong khi chợ `delivery-loop` ghim `v3.3.0`. Ai mở kho nhận
  nhánh mặc định của design-assembly. PR giữ đúng như `init` ghi; chỗ hụt gửi về kho công cụ.

## Cách đo

Bốn phép đo, mỗi phép có cặp hai chiều trên cùng bản chép (`rang/two-way.mjs`): tệp quyền chỉ thêm đúng hai mục; sổ quyết
định thêm đúng bốn dòng khớp lời chủ kho trên hàng chờ; chạy lại `init` với cùng lời không ghi byte nào; nhánh chỉ đổi
tệp của ma trận. Cộng `make check`.

## Đặc tả UX

Không có: không chạm màn nào.
