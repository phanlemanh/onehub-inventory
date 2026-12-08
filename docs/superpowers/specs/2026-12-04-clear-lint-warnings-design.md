# Dọn 14 cảnh báo lint — thiết kế

Ngày 04/12, sau khi đồng bộ `main` ở `890d1c3f`, `make check` xanh nhưng ESLint in 14 cảnh báo. Vòng này dọn cả 14 mà
không sửa script đối chứng của vòng đã qua. Mã đã có trên nhánh `chore/lint-warnings` (PR #173); vòng này dựng hồ sơ nghiệm thu
mà cổng trước-gộp đòi.

## Mười bốn cảnh báo và cách xử

| Chỗ                                                                                                                                                                                                                      | Cảnh báo                           | Cách xử                                                                                     |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------- | ------------------------------------------------------------------------------------------- |
| `src/app/(app)/account-menu.tsx`                                                                                                                                                                                         | import `AUTH_BASE_PATH` không dùng | bỏ import                                                                                   |
| `src/modules/company-config/ui/layer-screen.tsx`                                                                                                                                                                         | type `LayerPart` không dùng        | bỏ khỏi import                                                                              |
| `src/modules/imports/ui/import-wizard.tsx`                                                                                                                                                                               | hàm `targetWord` không ai gọi      | bỏ hàm                                                                                      |
| `tests/nhap-excel-khong-mat-o.test.ts`                                                                                                                                                                                   | tham số `i` không dùng             | bỏ tham số                                                                                  |
| `tests/ap-0312/bo-thay-doi.test.tsx`                                                                                                                                                                                     | `combobox` thiếu `aria-controls`   | thêm thuộc tính                                                                             |
| `tests/e2e/sheet.spec.ts:208`                                                                                                                                                                                            | biểu thức không dùng               | sửa câu kiểm, xem dưới                                                                      |
| `src/modules/identity/config.test.ts` (`_from`), `tests/e2e-db/bo-nut-members.spec.ts` (`_page`), `_acceptance/pin-reui-source/rang/two-way.mjs` (`_drop`), `_acceptance/dat-khoa-cau-hoi-hien/rang/kiem.mjs` (`resize`) | tên không dùng có chủ đích         | `eslint.config.js`: tên mở đầu `_` và phần còn lại khi tách một khoá (`ignoreRestSiblings`) |
| `_acceptance/{chuan-hoa-he-design,do-hydrate-khong-theo-tran,english-route-names}/rang/*` (4 cảnh báo)                                                                                                                   | script đối chứng của vòng đã qua   | `eslint.config.js`: tắt ba luật cho `_acceptance/*/rang/**` (chủ kho dán)                   |

## Câu kiểm no-op của bài sao chép

`expect(() => checkCopied("#\tCăn\tToà\r\n" + a, a)).not.toThrow` thiếu `()`, nên chưa bao giờ chạy. `checkCopied` so bằng
tuyệt đối, nên bản sao có thêm dòng tiêu đề `#` khác ô đã chọn và phải bị bắt. Sửa thành `.toThrow("copied text differs
from the selected cells")`, cùng câu với dòng kiểm ngay dưới. Thêm `()` cho `.not.toThrow` sẽ làm bài đỏ.

## Script đối chứng của vòng đã qua

Cổng trước-gộp kiểm lại một hồ sơ khi thay đổi chạm thư mục của hồ sơ ấy: lượt đẩy đầu tiên sửa ba script và làm bằng
chứng của ba vòng thành cũ. Ba tệp đã trả về bản của `main`. Chủ kho chọn giữ nguyên script và không báo lint ở đó.

## Không làm

- Không sửa script đối chứng của bất kỳ vòng nào đã qua.
- Không thêm hay bỏ luật lint cho mã sản phẩm ngoài hai quy ước trên.
- Không đổi giao diện: các tệp trong `src/app` và `src/modules/*/ui` chỉ mất mã chết.
- Cảnh báo `wiki/index.md` và `Member` thuộc PR #174, vòng riêng.

## Giới hạn

Bài e2e `sheet.spec.ts` không chạy ở máy này (`next dev` đòi đăng nhập) và CI chỉ chạy e2e trên `main`: câu kiểm đã sửa chạy
lần đầu sau khi gộp.
