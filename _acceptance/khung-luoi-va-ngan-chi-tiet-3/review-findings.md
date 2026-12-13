# Review findings: khung-luoi-va-ngan-chi-tiet-3 (round 1)

## Trong hợp đồng

- **Shape 3 (assert 'chuỗi có mặt' khi lời hứa là quan hệ): AC-4 thẻ điện thoại không so giá và dòng 2 với dữ liệu của dòng** — `tests/e2e/khung-luoi-3.spec.ts:639` · high · AC: AC-4
  E4 trong evals.yaml hứa ba quan hệ: «số thẻ có [data-slot=listing-card-price] bằng số dòng có giá của bảng mẫu, chữ giá bằng chữ của ô giá trên lưới cùng dòng», «dòng 2 đọc «<toà> · <dự án>» đúng với dữ liệu của dòng», và mép phải dòng 2 cách mép nội dung ≤ 1 px khi bị cắt. cardProblems (dòng 639-653) chỉ đo có mặt: `const price = part("listing-card-price"); if (price) {...vị trí...} else out.push(`card «${code}» shows no price`)`, không đọc chữ giá, không so với ô lưới, không đếm theo số dòng có giá (thẻ của căn không có giá sẽ bị báo sai, còn giá sai chữ thì vẫn xanh). Dòng 2: `const place = part("listing-card-place"); if (place) { chỉ so cao ≤ một dòng }`, không đọc chữ «toà · dự án», không đo mép phải, và nếu thiếu hẳn phần tử dòng 2 thì không có lỗi nào. Thông điệp đỏ mà eval ghim ('card «<mã>» shows no price, wanted «<giá>»') không có trong bài, và bài đỏ (dòng 686-705) không có ca bỏ giá. Ca có ảnh (?sample=edge, «thẻ ấy có ảnh») của eval cũng không có trong bài.
- **Shape 3 (đếm có mặt thay vì vị trí): AC-1 đếm số dòng hợp hai slot nên không phân biệt thanh công cụ với chân bảng** — `tests/e2e/khung-luoi-3.spec.ts:156` · medium · AC: AC-1
  E1 hứa ở 1024, 1440: «[data-slot=region-count] trong thanh công cụ = 0 phần tử, [data-slot=region-footer-count] = 1», và ở 360, 414 số dòng nằm ở hàng công cụ điện thoại. frameProblems đếm hợp `region.querySelectorAll('[data-slot="region-count"], [data-slot="region-footer-count"]')` rồi chỉ đòi `counts.length !== 1`. Nếu bản sửa hỏng đưa số về thanh công cụ (region-count) và bỏ số ở chân bảng, tổng vẫn là 1 và đọc «N dòng», nên bài vẫn xanh. Ca đỏ (dòng 258-267) chỉ thử thêm một số thứ hai, không thử số bị dời chỗ. Vị trí (slot hay phần tử cha) không được kiểm.
- **Shape 5 (ma trận viết sẵn nhưng không đếm đủ phần tử): AC-2 và AC-2b chỉ so thứ tự của các nút có mặt, nút bị thiếu vẫn xanh** — `tests/e2e/khung-luoi-3.spec.ts:366` · medium · AC: AC-2
  E2 viết sẵn danh sách đủ cho inventory: «thứ tự tên đọc là «Nhóm theo Toà», «Cột», «Thêm góc nhìn», «Toàn màn hình»» (chỉ sent và contacts mới được phép là danh sách con). toolbarProblems làm `known = names.filter(n => TOOLBAR_ORDER.includes(n)); wanted = TOOLBAR_ORDER.filter(n => known.includes(n))`, tức chỉ so thứ tự con. Nếu inventory mất «Cột» hay «Thêm góc nhìn», known và wanted vẫn bằng nhau, và phép đo khoảng cách >24 px (dòng 382) bị bỏ qua lặng lẽ vì `gapColumnsToViews === null`. Chỉ «Toàn màn hình» được buộc có mặt. Tương tự ở tests/e2e-db/khung-luoi-3.spec.ts changedToolbarProblems (dòng 1067-1078): «Cột» và «group-toggle» không được buộc có mặt, nên lời hứa «hai nút lưu đứng sau «Cột»» xanh suông khi «Cột» vắng. Không có assert số nút đọc được bằng số phần tử của danh sách inventory.
- **Shape 3 (có mặt thay vì quan hệ): AC-3 đọc rightGap của lớp mờ nhưng không bao giờ so, nên «ở mép phải» không được đo** — `tests/e2e/khung-luoi-3.spec.ts:532` · medium · AC: AC-3
  E3 hứa lớp [data-slot=scroll-fade-end] «hiện (opacity > 0, pointer-events none) ở mép phải». readTrack tính `rightGap: grid.getBoundingClientRect().right - f.right` (dòng 509), nhưng trackProblems ở bước «start» (dòng 532-535) chỉ kiểm `!read.fade || read.fade.opacity === 0` và `pointer !== "none"`, không đọc rightGap. Lớp mờ đặt sai chỗ (bên trái, giữa lưới) vẫn xanh. Quan hệ vị trí với mép phải (hay với các cột ghim cuối) là lời hứa nhưng không có assert nào.
- **Shape 3 (có mặt thay vì quan hệ): AC-1 «vùng có tên đọc bằng chữ của nó» chỉ kiểm tên khác rỗng** — `tests/e2e/khung-luoi-3.spec.ts:120` · low · AC: AC-1
  E1 hứa vùng có đúng một tiêu đề cho trình đọc và tên của vùng đọc bằng chữ của tiêu đề ấy. Bài làm `const named = document.getElementById(region.getAttribute("aria-labelledby") ?? ""); if (!named || named.textContent?.trim() === "") ...`: chỉ đòi phần tử được trỏ tới có chữ. Bài không so `named` với tiêu đề sr-only vừa đếm (`forReaders[0]`), cũng không so chữ của hai bên. Một aria-labelledby trỏ sang phần tử khác có chữ bất kỳ vẫn xanh.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **An e2e assertion in behavior.spec.ts can no longer fail: it still looks for the count in the toolbar, which this change emptied**
  Người dùng thấy gì: Người dùng không thấy gì khác đi. Chỉ là một bài kiểm tra ở màn báo lỗi không còn bắt được trường hợp số dòng bỗng hiện lại sai chỗ.
  Căn cứ: Không ảnh hưởng người dùng hôm nay, không mất dữ liệu, chỉ làm lưới an toàn mỏng đi; sửa sau rẻ vì chỉ đổi một dòng kiểm tra.
  file: `tests/e2e/behavior.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Quick edit leaves the status dialog open on a 409 conflict, unlike the grid, so the move can be re-sent from stale state**
  Người dùng thấy gì: Khi hai người cùng đổi trạng thái một căn và bị xung đột, hộp đổi trạng thái ở sửa nhanh vẫn mở với trạng thái cũ. Bấm lại có thể gửi một thay đổi dựa trên thông tin đã lỗi thời.
  Căn cứ: Chỉ xảy ra khi hai người sửa cùng lúc, người dùng đóng hộp và tải lại là thoát, nhưng bấm lại có thể ghi đè nhầm nên nên xử lý trong một việc riêng.
  file: `src/modules/listings/ui/record-parts/quick-edit.tsx`
  severity: low
  Đề xuất: new-contract

- **Shape 2 (fixture viết tay đúng khuôn bên đọc, không round-trip qua writer): mốc ho-so-can-khuon.moc.json sửa tay 91 → 69**
  Người dùng thấy gì: Người dùng không thấy lỗi. Chỉ là một con số chuẩn dùng để so khuôn trang hồ sơ căn được sửa tay, nên bài so khuôn có thể khớp với số không được đo thật.
  Căn cứ: Không ảnh hưởng người dùng và không mất dữ liệu; rủi ro chỉ là bài kiểm tra kém tin cậy, chụp lại mốc sau là rẻ.
  file: `tests/e2e/ho-so-can-khuon.moc.json`
  severity: medium
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/8 lỗi rơi vào file không bộ đo nào phủ (tests/e2e/behavior.spec.ts, tests/e2e/ho-so-can-khuon.moc.json) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
