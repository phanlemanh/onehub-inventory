---
schema_version: 1
feature: Phép dò «vùng đã hydrate» của bài trình duyệt đọc tabindex của bảng lưới thay vì của vùng cuộn, để bốn bài Đã gửi ở 1440 xanh trên Linux sau PR #161 mà không bài nào bị xoá hay nới
slug: do-hydrate-khong-theo-tran
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [tooling, docs]
screens: []
status: implemented
approved_by: Manh Phan
approved_at: 2026-12-02
design_doc: docs/superpowers/specs/2026-12-02-do-hydrate-khong-theo-tran-design.md
---

# Acceptance Contract: do-hydrate-khong-theo-tran

## Context

Sau khi PR phanlemanh/onehub-inventory#161 gộp vào main (`47a61c12`), bài trình duyệt trên main (lượt CI 46800720294)
đỏ 4 bài ở 1440, màn Đã gửi. Dựng lại trong Docker Linux: `5f7fc488` và `6d641be3` xanh, `47a61c12` đỏ 4/4. Vùng cuộn
của Base UI chỉ có `tabindex="0"` khi nội dung tràn; sau #161 lưới Đã gửi ở 1440 trên Linux vừa khít khung (618/618)
nên vùng cuộn có `-1`, trong khi bảng (lối vào bàn phím của lưới) vẫn `tabindex="0"`. Sản phẩm đúng, phép dò sai.
Giám sát G giao việc, 02/12.

## Criteria

- AC-1: Given HEAD trong Docker `node:24-bookworm` cài như CI, When chạy theo tên bốn bài đã đỏ trên main —
  `ghim-ngan.spec.ts` «on /sent» và «on five ways through the records», `screens/sent.spec.ts` «the recipient opens the
  link's record…» và «break: a record of another link is caught» — ở `--project=1440`, Then đúng bốn bài ấy chạy và đạt, và mọi tệp bài trong `tests/e2e` gọi
  `regionHydrated`, `openSent` hay `gridTable` đạt ở cả bốn khổ; khi chạy bốn bài trên `47a61c12` thì cả bốn đỏ với
  `Received: "-1"`.
- AC-2: Given HEAD, When `regionHydrated` (khổ máy tính) và `openSent` dò trang đã hydrate, Then chúng đọc `tabindex="0"`
  của `table[data-slot="data-grid-table"]` trong vùng lưới, không đọc vùng cuộn; khi lưới vừa khít khung (vùng cuộn
  mang `tabindex="-1"`, đúng giá trị phép dò cũ trượt) thì phép dò vẫn qua.
- AC-3: Given một trang Đã gửi không chạy script (`javaScriptEnabled: false`) mà bảng lưới vẫn được vẽ (không có
  `tabindex="0"`), When gọi `regionHydrated`, Then nó đỏ và thông điệp gọi tên `data-grid-table`.
- AC-4: Given diff từ `47a61c12` tới HEAD trong `tests/`, When đọc các dòng bị bỏ, Then chỉ đúng sáu dòng của hai phép dò
  vùng cuộn cũ bị bỏ, không dòng `expect(` nào khác bị bỏ, và không tệp bài nào bị xoá; khi một bản chép bỏ một dòng `expect(` khác thì phép đo đỏ và
  gọi tên tệp.
- AC-5: Given HEAD, When chạy `make check` và `make e2e`, Then cả hai thoát 0.
- AC-6: Given `design/escapes.md` ở HEAD, When đọc sổ lỗi lọt, Then có đúng một dòng ngày 2026-12-02 cho lỗi này, nói bài
  e2e chạy trên Mac lúc chấm vòng 3 của #161 xanh mà CI Linux đỏ sau gộp, và tầng đáng ra phải chặn; khi một bản chép
  bỏ dòng ấy thì phép đo đỏ.

## Vai × Màn

Hợp đồng không khai màn mới (`screens: []`): vòng chỉ sửa phép dò của bài trình duyệt và sổ lỗi lọt, không dựng màn nào
và không đổi ai vào màn nào. Bảng quyền giữ nguyên.

## Coverage

Bỏ quét không gian tiêu chí — xem dòng sổ «bỏ coverage-scan»: lỗi là một phép dò, sáu tiêu chí phủ dựng lại, sửa, hai
chiều của phép dò mới, không nới bài, kiểm tra kho và sổ lỗi lọt.

## Out of scope

- Cuộc đua giữa cổng design-assembly và thư mục `test-results/` của Playwright khi chạy song song: đề nghị đã ghi ở sổ
  của `dung-he-theo-figma`, gửi design-assembly.
- Chạy bài trình duyệt trên CI của pull request: quyết định `e2e-main-only` giữ nguyên.
- Đổi tabindex của vùng cuộn hay của bảng trong sản phẩm.

## Notes

- Mã đã sửa trước khi viết hồ sơ, sau khi dựng lại lỗi trên Linux theo lời G; ghi ở sổ quyết định.
