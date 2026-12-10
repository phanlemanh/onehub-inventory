# Thiết kế: chuyển sang đăng nhập giữ đủ bộ lọc

Hồ sơ `dang-nhap-giu-du-bo-loc` · hạng T2 · dãy U của đợt studio · viết 2026-12-10.

## Vấn đề

Đồng nghiệp chưa đăng nhập mở một đường dẫn Bảng hàng có nhiều bộ lọc. Sau khi đăng nhập, Bảng hàng chỉ còn bộ lọc đầu
tiên của mỗi loại, và không có câu nào báo các bộ lọc kia đã mất. Người nhận thấy lưới rộng hơn người gửi muốn.

Nguồn: mục Ngoài-5 của hồ sơ `chuan-hoa-he-design-3`. Chủ kho chọn «mở hợp đồng mới» ở Cổng Bằng chứng ngày 07/12/2026
(sổ `d-20261207T053631Z-50`).

## Gốc lỗi

`src/app/(app)/inventory/page.tsx`, hàm `hereOf` (dòng 163) dựng địa chỉ để trang đăng nhập đưa người về. Nó đọc mỗi
tham số bằng `first()`, tức chỉ lấy giá trị đầu. Bộ lọc của Bảng hàng lại sống ở tham số lặp: `filter=<cột>:<giá trị>`
mỗi giá trị một lần (`src/modules/listings/ui/filter-address.ts`), và `place=` mỗi nơi một lần
(`src/modules/listings/ui/geo-tree.ts`). Mọi giá trị từ thứ hai trở đi bị bỏ trước khi vào `next=`.

Cùng tệp có một chỗ thứ hai mắc đúng lỗi này: khi ô tìm ra đúng một căn, trang chuyển sang địa chỉ có thêm `record=`
(dòng 241–247) và cũng dựng lại địa chỉ bằng `first()`.

Chỗ làm đúng đã có sẵn: `englishQuery` trong `src/modules/listings/ui/query-words.ts` đi qua mọi giá trị của mọi tham
số và `append` từng giá trị, giữ thứ tự.

## Cách sửa

Một hàm thuần `inventoryAddress(query)` đặt cạnh `englishQuery` trong `query-words.ts`. Hàm nhận bảng tham số của
trang, trả `/inventory` hoặc `/inventory?<mọi giá trị của mọi tham số, đúng thứ tự>`. `hereOf` gọi hàm ấy. `englishQuery`
dùng chung vòng lặp với nó, để luật «giữ đủ giá trị» chỉ sống ở một nơi.

Chỗ thứ hai (chuyển sang `record=`) là câu Hỏi-1 của Cổng Phạm vi. Khuyến nghị: sửa luôn bằng chính hàm này. Hợp đồng
soạn theo khuyến nghị (AC-5); chủ kho chọn lối khác thì AC-5 rời hợp đồng và thành một dòng Known limits.

Trang đăng nhập không đổi: `safeNext` (`src/modules/identity/next-path.ts`) nhận mọi đường dẫn nội bộ đã mã hoá, và
`loginHref` đã mã hoá cả địa chỉ vào `next=`. Vòng không chạm `src/modules/identity/` (vùng T3).

## Tệp sẽ chạm

| Tệp | Việc | Vùng của hàng |
| --- | --- | --- |
| `src/app/(app)/inventory/page.tsx` | `hereOf` gọi hàm mới; chỗ `record=` theo Hỏi-1 | có từ đầu; chỉ sửa sau khi #249 gộp và nhánh đã lấy `main` |
| `src/modules/listings/ui/query-words.ts` | thêm `inventoryAddress`; `englishQuery` dùng chung vòng lặp | giám sát cho thêm (U-0912-2); lấy `origin/main` trước khi sửa |
| `tests/dang-nhap-giu-du-bo-loc.test.ts` | bài đơn vị mới | giám sát cho thêm (U-0912-2) |
| `tests/e2e-db/dang-nhap-giu-du-bo-loc.spec.ts` | bài trình duyệt mới trên Postgres của dãy | giám sát cho thêm (U-0912-2) |
| `_acceptance/dang-nhap-giu-du-bo-loc/**` | hồ sơ | có từ đầu |

## Đặc tả UX

Bỏ, có tên trong sổ: vòng không đổi hình, chữ hay cấu trúc của màn nào. Thứ đổi là địa chỉ trang đăng nhập đưa người về.
Màn sau đăng nhập là Bảng hàng như hôm nay, với đủ bộ lọc của đường dẫn.

## Thẻ việc

Chép từ hồ sơ `chuan-hoa-he-design-3` (cùng màn Bảng hàng, nhóm khuôn `luoi`); vòng không đổi trường nào.

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu chủ, Đầu khách, Trưởng nhóm |
| Việc chính | Đầu chủ xem, lọc và sửa danh sách hàng thay cho bảng tính |
| Tần suất | mỗi ngày nhiều lần |
| Số bản ghi | hàng trăm trở lên |
| Thiết bị | máy tính, điện thoại |

## Surface và trạng thái chạm

- Bảng hàng (`/inventory`), trạng thái «chưa đăng nhập, có cơ sở dữ liệu»: chuyển sang `/login?next=…`.
- Bảng hàng sau đăng nhập: dải lọc nêu đủ các bộ lọc của đường dẫn. Hình của dải lọc không đổi.

## Cách đo

- Bài đơn vị trên hàm thuần: ma trận 18 hàng ở mục «Ma trận E1» dưới, viết trước. Chiều đỏ là cách đọc `first()` hôm nay trên cùng
  bảng tham số, với thông điệp ghim.
- Bài trình duyệt trên Postgres của dãy U (`DB_LANE=u DB_PORT=5587`): mở đường dẫn nhiều bộ lọc khi chưa đăng nhập, đọc
  `next=`, đăng nhập bằng mã thật, đọc địa chỉ và số dòng của lưới.
- Một phép nhìn trên hai ảnh sau đăng nhập (360 và 1440).
- Sàn thiết kế và chấm khuôn nhóm `luoi`, vì `page.tsx` thuộc vùng màn.

### Ma trận E1

Mỗi hàng là một ca của bài đơn vị. Phép đo: với từng tên tham số, `getAll` trên địa chỉ trả về bằng mảng đã đưa vào.

| # | Tham số đưa vào | Trục |
| --- | --- | --- |
| 1 | không có | không tham số, so nguyên chuỗi `/inventory` |
| 2 | một `filter` | một giá trị |
| 3 | hai `filter` khác cột | lặp khác cột |
| 4 | ba `filter`, hai cùng cột | lặp cùng cột |
| 5 | hai `place` | lặp |
| 6 | `status` + hai `place` + một `filter` | trộn |
| 7 | một `filter` mang dấu tiếng Việt và khoảng trắng | ký tự, một giá trị |
| 8 | một `filter` mang `&`, `:`, `%` | ký tự, một giá trị |
| 9 | `record` + hai `filter` | lối `record=` |
| 10 | `view` một giá trị | một giá trị |
| 11 | một tham số `undefined` cạnh một tham số có giá trị | bỏ `undefined` |
| 12 | hai `filter` lặp mang dấu tiếng Việt và khoảng trắng | ký tự × lặp |
| 13 | hai `filter` lặp mang `&`, `:`, `%` | ký tự × lặp |
| 14 | hai `place` lặp mang dấu tiếng Việt và khoảng trắng | ký tự × lặp |
| 15 | hai `place` lặp mang `&` và `%` | ký tự × lặp |
| 16 | `place`, `filter`, `place` xen kẽ | thứ tự trong cùng tên |
| 17 | địa chỉ do hàm ghi bộ lọc của `filter-address.ts` sinh | qua bộ viết thật |
| 18 | địa chỉ do hàm ghi nơi của `geo-tree.ts` sinh | qua bộ viết thật |

Thêm cho mỗi hàng một ca «qua `loginHref` rồi `safeNext` trả đúng địa chỉ ấy», và một ca riêng cho `englishQuery` với hai
giá trị lặp viết bằng chữ Việt cũ.

Thứ tự: trang nhận tham số đã gom theo tên, nên thứ tự xen kẽ giữa hai tên khác nhau không giữ được. Hợp đồng chỉ hứa
thứ tự trong cùng một tên; mọi phép so dùng `getAll` theo tên, không so nguyên chuỗi.

### Lệnh đo chạy ở đâu cũng được

`rang/chay.sh` lấy gốc kho từ vị trí của chính nó (`cd "$(dirname "$0")/../../.."`), và đọc `DB_LANE`, `DB_PORT` từ môi
trường; vắng thì dùng hộp của dãy U (`u`, `5587`). Trước S4: chạy thử E1 và E2 từ một thư mục khác gốc kho, dán dòng
thoát vào `evidence/`.

## Ràng buộc của đợt

- Giám sát (U-0912-1, U-0912-2, U-6): tới Cổng Phạm vi chỉ ghi trong `_acceptance/dang-nhap-giu-du-bo-loc/**`; `page.tsx`
  chỉ sửa sau khi #249 gộp.
- Hàng làm trong worktree `docs-mac-mini-grader-abaf20`, nhánh `claude/dang-nhap-giu-du-bo-loc`. Worktree
  `jovial-hypatia-970aa2` giữ nhánh #249 ở `8228425b`.
- Đường nền chưa đo: dãy C đang giữ khoá `s4`, giám sát cấm chạy bộ kiểm đầy đủ lúc này. Đo khi khoá trống.
