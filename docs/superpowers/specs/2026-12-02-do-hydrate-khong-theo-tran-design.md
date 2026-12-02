# Phép dò «vùng đã hydrate» không theo việc lưới có tràn — thiết kế (02/12/2026)

Hồ sơ: `_acceptance/do-hydrate-khong-theo-tran/`. Hạng T2: chỉ đổi `tests/e2e/**`, `design/escapes.md`, hồ sơ và một dòng
nhật ký wiki. Nhánh `claude/sent-hydrate-probe` cắt từ `main` ở `47a61c12`.

## Lỗi

Sau khi PR phanlemanh/onehub-inventory#161 gộp (`47a61c12`), bài trình duyệt chạy trên main (lượt CI 46800720294) đỏ 4
bài, 1485 đạt — đều ở bề rộng 1440, màn Đã gửi: `tests/e2e/ghim-ngan.spec.ts:135` và `:355`,
`tests/e2e/screens/sent.spec.ts:68` và `:89`. Cùng một chỗ gãy: phép dò «đã hydrate» (`regionHydrated` ở
`tests/e2e/phone-list.ts`, `openSent` ở `tests/e2e/screens/sent.spec.ts`) đòi vùng cuộn
`[data-slot="scroll-area-viewport"]` có `tabindex="0"`, nhận `"-1"`.

## Dựng lại trên Linux (trước khi sửa)

Trong Docker `node:24-bookworm`, như CI: `npm ci`, `npx playwright install --with-deps chromium`, bốn bài ở `--project=1440`.

| Mốc                                      | Kết quả | Vùng cuộn: nội dung / khung (cao)               | tabindex vùng cuộn | tabindex bảng |
| ---------------------------------------- | ------- | ----------------------------------------------- | ------------------ | ------------- |
| `5f7fc488` (lần e2e xanh cuối trên main) | xanh    | —                                               | —                  | —             |
| `6d641be3` (sau PR #160)                 | xanh    | 737 / 618 (14 dòng × 48px + đầu 65px)           | 0                  | 0             |
| `47a61c12` (sau PR #161)                 | đỏ 4/4  | 618 / 618 (bảng 542: 14 dòng × 34px + đầu 65px) | -1                 | 0             |

PR #161 gây ra, không phải #160. Sau #161 mỗi dòng của lưới Đã gửi ở 1440 trên Linux thấp đi từ 48px xuống 34px (vẫn 14 dòng), bảng còn 542px trong khung 618px nên không tràn. Vì sao dòng thấp đi thì chưa chứng: phép sửa không dựa vào điều đó, vì nó đọc một dấu không theo việc tràn.

## Nguyên nhân

`ScrollAreaViewport` của Base UI đặt `tabIndex: hiddenState.x && hiddenState.y ? -1 : 0` — vùng cuộn chỉ nhận
bàn phím khi nội dung tràn ít nhất một chiều (điều axe đòi cho vùng cuộn được). Lối vào bàn phím của lưới là chính bảng
`table[data-slot="data-grid-table"]` (vai `grid`): móc chọn ô của ReUI (`data-grid-cell-selection.tsx`) đặt
`tabIndex = 0` cho bảng khi nó chạy trong trình duyệt. Ở `47a61c12` bảng vẫn `tabindex="0"`: **sản phẩm đúng, phép dò
sai** — nó đọc một dấu phụ thuộc việc nội dung có tràn hay không.

## Sửa

`regionHydrated` và `openSent` đọc `tabindex="0"` của bảng (`gridTable`, xuất từ `tests/e2e/phone-list.ts`), như
`tests/e2e/behavior.spec.ts`, `sheet.spec.ts`, `sua-tren-o.spec.ts` đã làm. Không bài nào bị xoá hay nới; điều bốn bài
đo không đổi.

Bài hai chiều mới `tests/e2e/vung-da-hydrate.spec.ts` (khổ máy tính): lưới vừa khít khung (cửa sổ 1920 × 2400) → vùng
cuộn không có `tabindex="0"` mà phép dò vẫn qua; trang không chạy script (`javaScriptEnabled: false`) → phép dò đỏ và gọi
tên bảng.

Một dòng `design/escapes.md`: bài e2e chạy trên Mac lúc chấm vòng 3 của #161 xanh, CI Linux đỏ sau gộp.

## Ngoài phạm vi

- Cuộc đua giữa cổng thiết kế và thư mục `test-results/` của Playwright: đề nghị đã gửi design-assembly (sổ của
  `dung-he-theo-figma`).
- Chạy lại bài trình duyệt trên CI của PR: quyết định `e2e-main-only` giữ nguyên.
- Đổi hành vi tabindex của vùng cuộn hay của bảng trong sản phẩm.
