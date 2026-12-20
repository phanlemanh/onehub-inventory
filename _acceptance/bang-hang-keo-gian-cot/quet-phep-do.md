# Quét cả lớp: phép đo xanh mà không đo gì

Lượt chấm 1, 2 và 3 gặp cùng một dáng lỗi: một phép đo luôn xanh, dù tính năng không có tác dụng. Luật L3 của
quyết định 0056 đòi quét cả lớp trước vòng kế, không vá từng điểm. Bảng này ghi mọi chỗ, số đếm và lệnh tìm lại.

## Phần máy giữ

Mỗi phép đo của hàng ném một thông điệp ghim. `tests/column-resize-shared.test.tsx`, nhóm «every check of this row has a
red twin», đọc bảy tệp bài của hàng và đỏ khi có một thông điệp không bài nào dựng cho nó đỏ, hoặc khi
hai chỗ ném cùng một thông điệp (chiều đỏ của chỗ này che cho chỗ kia).

| Tệp | Chỗ ném lỗi |
| --- | --- |
| `tests/column-resize.test.ts` | 8 |
| `tests/column-resize-invariant.test.ts` | 19 |
| `tests/column-resize-view.test.tsx` | 5 |
| `tests/column-resize-shared.test.tsx` | 11 |
| `tests/column-resize-cell.test.tsx` | 1 |
| `tests/display-menu.test.tsx` | 2 |
| `tests/e2e/bang-hang-keo-gian-cot.spec.ts` | 50 |

Số đếm gồm cả lời giả trình duyệt từ chối (`blocked`) và ba bước tra không thấy thì dừng; bài quét khai tên bốn lời ấy ở
hằng `STEPS`. Lệnh: `grep -c 'throw new Error' <tệp>`.

Giới hạn khai: bài quét so chữ của thông điệp, không chạy lại từng chiều đỏ; chiều đỏ có đỏ đúng lý do hay không là do
chính bài mang nó đo.

## Phần soát tay: phép so một chiều không có thông điệp

Lệnh: `grep -nE 'toBeLessThan|toBeGreaterThan|toHaveCount\(0\)|toBeNull|\.not\.' tests/column-resize.test.ts tests/column-resize-invariant.test.ts tests/column-resize-view.test.tsx tests/column-resize-shared.test.tsx tests/column-resize-cell.test.tsx tests/e2e/bang-hang-keo-gian-cot.spec.ts | grep -v 'not.toThrow'`, 36 dòng.

| Phép so | Số dòng | Cái làm nó đỏ được |
| --- | --- | --- |
| Sai số 1–2 px quanh một số viết trước hay số đo lúc đầu | 7 | hai chiều sẵn (`Math.abs`): kéo không làm gì thì lệch quá sai số |
| Nhỏ nhất ≤ hiện tại ≤ lớn nhất ở mép | 2 | Home và End phải đưa cột tới đúng hai số ấy, và mỗi lần phải có đổi |
| Cột chưa kéo nhận chỗ dư | 1 | bỏ phần xếp cột theo chỗ ghim thì cột ấy không nhận gì (bảng dưới) |
| Mức 35 % và 80 % (bài đơn vị) | 3 | cạnh đó đòi đúng số đạt tới; bỏ mức thì đỏ (bảng dưới) |
| Toà vẽ quá 35 % khi ẩn bớt cột | 1 | là điều kiện của ca đo: thiếu nó thì ca không chứng minh gì |
| Vạch không còn sau khi thả | 1 | khi đang giữ, `checkHeld` đòi vạch đứng đúng con trỏ |
| Mép có tiêu điểm trông khác mép thường | 1 | so với chính mép ấy trước khi Tab tới |
| Bảng cuộn ngang được, bảng hẹp có giữ cột lại, phím có đổi bề rộng | 5 | là điều kiện của ca đo, bài đòi có thật trước khi đo mép |
| Ngăn hồ sơ không mở khi Enter ở mép | 1 | cùng phím trên ô thì phải mở ngăn |
| Đóng hồ sơ, bỏ sửa, ẩn cột, vào toàn màn hình | 5 | trước đó vật ấy phải có mặt |
| Đổi nơi, đổi trạng thái lọc thật | 2 | sau khi lọc chỉ còn đúng giá trị đã chọn |
| Trang báo lỗi khi bị chặn chỗ nhớ | 1 | là chiều đỏ của «trang không lỗi» |
| Không có dòng trả bề rộng, không gửi bề rộng | 2 | bảng có khai tên thì có dòng ấy; `checkSaved` đỏ khi thân gửi mang bề rộng |
| Đếm đã đọc đủ vật để đo | 4 | chính nó là chốt chống đo rỗng |

## Tắt từng phần của tính năng

Chạy trên bản chép ngoài cây: mỗi lần tắt một phần trong mã, chạy bài của tiêu chí, rồi trả mã lại. Mọi dòng phải đỏ.

| Tiêu chí | Bài | Phần bị tắt | Kết quả | Thông điệp đầu |
| --- | --- | --- | --- | --- |
| AC-1 | trình duyệt | kéo không làm gì | 9 đỏ, 1 xanh | edge at 586, line stopped at 665 |
| AC-1 | trình duyệt | không giữ chỗ cuộn khi thả | 2 đỏ, 0 xanh | edge at 1399, line stopped at 1338 |
| AC-1 | trình duyệt | cột ghim phải kéo ở mép phải | 1 đỏ, 0 xanh | expect(received).toBe(expected) // Object.is equality |
| AC-1 | trình duyệt | không xếp cột theo chỗ ghim | 1 đỏ, 0 xanh | expect(received).toBeGreaterThan(expected) |
| AC-1 | trình duyệt | cuộn lúc giữ mép không tính | 1 đỏ, 0 xanh | the drag of Dự án took 40 px, expected 90 |
| AC-1 | trình duyệt | chỗ dư dồn cả vào cột đã kéo | 1 đỏ, 0 xanh | the drag of Dự án took -18.7 px, expected -40 |
| AC-1 | trình duyệt | không giữ dàn cột đang thấy sau khi thả | 1 đỏ, 0 xanh | other column moved: Phân khu 197.6 → 151.4 |
| AC-1 | đơn vị | chỗ dư dồn cả vào cột đã kéo | 1 đỏ, 71 xanh | thousands of grids, every step of every walk |
| AC-1 | đơn vị | không giữ dàn cột đang thấy sau khi thả | 6 đỏ, 66 xanh | a scrolling column dragged past 640 px, then one on its left made wider |
| AC-1 | đơn vị | mức không tính các cột đứng yên khác | 14 đỏ, 58 xanh | a third column pinned left and dragged, then Căn to its widest |
| AC-2 | trình duyệt | Tab tới mép bị cột ghim phải che | 1 đỏ, 0 xanh | focused edge out of sight: 1408, the grid shows 586 to 1301 |
| AC-2 | trình duyệt | phím không làm gì | 2 đỏ, 1 xanh | ArrowRight ×3 moved 0 px, expected 48 |
| AC-2 | trình duyệt | mép không được đưa vào khung nhìn | 1 đỏ, 0 xanh | focused edge out of sight: 1395, the grid shows 586 to 983 |
| AC-2 | đơn vị | phím không làm gì | 10 đỏ, 62 xanh | each keeps its own widths, over a fresh page too |
| AC-3 | trình duyệt | bấm đúp và Enter không trả bề rộng | 1 đỏ, 0 xanh | column kept 259, automatic width is 169 |
| AC-4 | trình duyệt | dòng trả mọi cột không làm gì | 1 đỏ, 0 xanh | column Toà kept 114 after reset all |
| AC-5 | trình duyệt | không ghi nhớ | 1 đỏ, 0 xanh | width after reload 169, dragged to 260 |
| AC-5 | đơn vị | không ghi nhớ | 8 đỏ, 64 xanh | keeps column names and whole pixels under the table's name, and nothing once every column is back |
| AC-6 | trình duyệt | thẻ và số tràn sang cột bên | 1 đỏ, 0 xanh | TD Listing.standardStatus is drawn 25.9 px over the column beside it |
| AC-6 | trình duyệt | nhãn đầu cột tràn | 1 đỏ, 0 xanh | TH Listing.standardStatus is drawn 1.8 px over the column beside it |
| AC-6 | trình duyệt | kéo không làm gì | 2 đỏ, 0 xanh | the drag moved nothing: Căn 78 → 78 |
| AC-6 | trình duyệt | bỏ các mức | 2 đỏ, 0 xanh | the drag moved nothing: Toà 134 → 134 |
| AC-6 | trình duyệt | không giữ dàn cột đang thấy sau khi thả | 1 đỏ, 0 xanh | width after Enter on Căn 228, dragged to 152 |
| AC-6 | trình duyệt | kéo cột khác ghi đè số đã kéo | 1 đỏ, 0 xanh | width after the grid widened 152, dragged to 334 |
| AC-6 | đơn vị | bỏ các mức | 8 đỏ, 64 xanh | a grid that narrowed, then one frozen column made narrower, and the grid wide again |
| AC-7 | trình duyệt | bật kéo ở mọi bảng | 1 đỏ, 0 xanh | resize edge on /sent |
| AC-8 | trình duyệt | kéo không làm gì | 2 đỏ, 0 xanh | the drag of Dự án took 0 px, expected 80 |
| AC-8 | đơn vị | ô khoá không nói lý do khi rê | 14 đỏ, 58 xanh | money: nothing when it is shown whole, the whole value when it is cut |
| AC-10 | đơn vị | mọi bảng chung một chỗ nhớ | 9 đỏ, 63 xanh | a grid that narrowed, then one frozen column made narrower, and the grid wide again |

AC-9 không có phần để tắt: chiều đỏ của nó là các bản sửa sổ và bài cũ ở `rang/chay.sh E9-do`.
