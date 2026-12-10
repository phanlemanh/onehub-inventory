---
schema_version: 1
feature: Bảng hàng — chuyển sang đăng nhập giữ đủ mọi bộ lọc của đường dẫn
slug: dang-nhap-giu-du-bo-loc
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: []
status: signed-off
design_doc: _acceptance/dang-nhap-giu-du-bo-loc/design.md
approved_by: Phan Le Manh
approved_at: 2026-12-10
---

# Acceptance Contract: dang-nhap-giu-du-bo-loc

## Context

Mục Ngoài-5 của hồ sơ `chuan-hoa-he-design-3` (PR #211): người chưa đăng nhập mở một đường dẫn Bảng hàng có nhiều bộ
lọc thì sau khi đăng nhập chỉ còn bộ lọc đầu, và không được báo là đã mất các bộ lọc kia. Chủ kho chọn «mở hợp đồng mới»
ở Cổng Bằng chứng ngày 07/12/2026 (sổ `d-20261207T053631Z-50` của hồ sơ ấy). Gốc lỗi: `hereOf` trong
`src/app/(app)/inventory/page.tsx` chỉ lấy giá trị đầu của mỗi tham số khi dựng địa chỉ quay về.

Source input: prompt — phiên giám sát đợt studio giao hàng cho dãy U ngày 10/12/2026 (yêu cầu `U-6`, duyệt 21:32Z ngày
09/12), trích mục Ngoài-5 của `_acceptance/chuan-hoa-he-design-3/review-findings.md`.

## Criteria

- AC-1: Given một người chưa đăng nhập, trên máy có cơ sở dữ liệu, When người ấy mở địa chỉ Bảng hàng mang từ hai `filter=` trở lên, Then trang chuyển sang đăng nhập với `next=` mang đủ mọi `filter=`, các giá trị của cùng một tên tham số giữ thứ tự như lúc mở; sau khi đăng nhập bằng mã, Bảng hàng mở ở địa chỉ có đủ các `filter=` ấy, dải lọc nêu đủ từng bộ lọc và lưới chỉ còn các dòng khớp mọi bộ lọc. (cross-layer)
- AC-2: Given một người chưa đăng nhập, When người ấy mở địa chỉ Bảng hàng mang hai `place=` cùng một `status=` và một `filter=`, Then sau khi đăng nhập bằng mã, Bảng hàng mở ở địa chỉ có đủ cả hai `place=`, `status=` và `filter=`, hai `place=` giữ thứ tự như lúc mở, và lưới lọc theo cả hai nơi. (cross-layer)
- AC-3: Given một địa chỉ Bảng hàng có giá trị bộ lọc mang dấu tiếng Việt, khoảng trắng, `&`, `:` hoặc `%`, kể cả khi tham số ấy lặp, When người chưa đăng nhập mở nó rồi đăng nhập, Then từng giá trị về nguyên vẹn như lúc mở, và trang đăng nhập đưa người về Bảng hàng chứ không về trang chủ. (cross-layer)
- AC-4: Given các địa chỉ hôm nay đã về đúng, When người chưa đăng nhập mở chúng, Then kết quả không đổi: địa chỉ không tham số về `/inventory`; tham số chỉ có một giá trị (`status=`, `view=`, `record=`, ba chữ tìm) giữ như hôm nay; đường dẫn chữ Việt cũ vẫn đổi sang chữ Anh trước khi sang đăng nhập, đủ mọi giá trị.
- AC-5: Given một người đã đăng nhập, When ô tìm ra đúng một căn trên một địa chỉ đang mang hai `place=` hoặc hai `filter=`, Then trang chuyển sang địa chỉ có thêm `record=` của căn ấy và giữ đủ mọi giá trị lặp, cùng tên thì giữ thứ tự như lúc mở; chữ tìm khớp từ hai căn trở lên thì trang KHÔNG tự chuyển và địa chỉ giữ nguyên, như hôm nay. (cross-layer) (Câu Hỏi-1 của Cổng Phạm vi: chủ kho chọn lối khác thì tiêu chí này rời hợp đồng và thành một dòng Known limits.)

«Giữ thứ tự» trong các tiêu chí trên là thứ tự giữa các giá trị của cùng một tên tham số. Trang nhận tham số đã gom theo
tên, nên thứ tự xen kẽ giữa hai tên khác nhau (`place=A&filter=…&place=B`) không giữ được và không được hứa; nghĩa của
bộ lọc không đổi vì mỗi tên được đọc riêng.

## Vai × Màn

Hợp đồng không khai màn sản phẩm: vòng không đổi họ, hướng, khối hay chữ của màn nào, nên không có tệp chứng minh màn để
dựng lại. Vòng không đổi vai nào vào màn nào: người chưa đăng nhập vẫn sang đăng nhập, quyền vào Bảng hàng sau đăng
nhập như hôm nay.

## Coverage

Bỏ quét bằng skill, có tên trong sổ (dòng `descope` «bỏ coverage-scan»): không gian nhỏ, kể đủ từ mã. Trục kiểm:

- Lối trang tự chuyển: {sang đăng nhập · sang địa chỉ có `record=` khi tìm ra một căn · đổi chữ Việt cũ sang chữ Anh}.
  Ba lối này là mọi lời gọi `redirect` của `src/app/(app)/inventory/page.tsx` ở `a0fdf1d4`. Tệp ấy còn đổi khi #249
  gộp: xem bước đếm lại ở Notes.
- Loại tham số: {không tham số · tham số một giá trị · `filter=` lặp khác cột · `filter=` lặp cùng cột · `place=` lặp ·
  trộn `status=` + `place=` + `filter=`}.
- Giá trị: {chữ thường · dấu tiếng Việt và khoảng trắng · `&`, `:`, `%`}, ở cả tham số một giá trị lẫn tham số lặp.

Mọi ô của ba trục đo ở lớp mã (E1). Lớp trình duyệt đo ô nhiều `filter=`, ô trộn và ô ký tự đặc biệt (E2), ô `record=` cùng đối chứng hai căn (E6),
ở bốn khổ {360 · 414 · 1024 · 1440}. Lối đổi chữ Việt cũ đã giữ đủ giá trị từ trước vòng; E1 ghim nó bằng một ca hai
giá trị lặp viết bằng chữ Việt cũ, vì vòng sửa chính vòng lặp của nó.

## Out of scope

- Câu báo «đã mất bộ lọc»: sau vòng không còn bộ lọc nào mất ở ba lối trên, nên không thêm câu nào.
- Màn đăng nhập và `src/modules/identity/` (vùng T3): `safeNext` và `loginHref` giữ nguyên.
- Lọc chưa lưu trên một góc nhìn đã lưu không vào đường dẫn (OOS-7 của `chuan-hoa-he-design-3`).
- Địa chỉ quay về của các màn khác (Liên hệ, Đã gửi, Cài đặt): chưa có báo cáo lỗi; mở việc riêng khi có.
- Một tham số một-giá-trị bị gõ lặp bằng tay (ví dụ hai `status=`): trang vẫn đọc giá trị đầu như hôm nay.

## Notes

- Quyết định của giám sát chờ chủ kho phê ở cổng này (luật 31 của đợt studio): mở hàng không qua thẻ Cổng Đáng ở phiên
  thợ (`U-6`); nhánh cắt từ `origin/main` `a0fdf1d4` trong khi #249 còn mở, và `src/app/(app)/inventory/page.tsx` chỉ sửa
  sau khi #249 gộp (`U-0912-1`); hàng làm trong worktree `docs-mac-mini-grader-abaf20` và được chạm ba tệp ngoài vùng
  ban đầu: `src/modules/listings/ui/query-words.ts`, `tests/dang-nhap-giu-du-bo-loc.test.ts`,
  `tests/e2e-db/dang-nhap-giu-du-bo-loc.spec.ts` (`U-0912-2`). Từng quyết định có một dòng trong `decisions.jsonl`.
- Bước đếm lại trước S3 (gap-probe F2): sau khi #249 gộp và nhánh đã lấy `main`, đếm lại mọi lời gọi `redirect` và mọi
  chỗ dựng địa chỉ bằng `first()` trong `src/app/(app)/inventory/page.tsx`, ghi số và commit của `main` vào sổ. Khác ba
  lối đã kể thì quay lại Cổng Phạm vi trước khi viết mã. Hai nhật ký chiều đỏ lấy trên `page.tsx` của `main` sau #249.
- Đường nền hạ tầng chưa đo lúc soạn: dãy C giữ khoá `s4`. Đo khi khoá trống, trước S3.
- Ngoài-1 (máy định tuyến 2026-12-10, đề xuất S4 known-limits): Bài kiểm tra trình duyệt có thể không phát hiện nếu sau này trang làm rơi mất một nơi lọc ngay sau khi đăng nhập xong. Hôm nay sản phẩm vẫn giữ đủ bộ lọc; rủi ro là một lỗi tương lai lọt qua mà không ai biết. — `tests/e2e-db/dang-nhap-giu-du-bo-loc.spec.ts`
- Ngoài-4 (máy định tuyến 2026-12-10, đề xuất S4 known-limits): Ở màn hình nhỏ, bài kiểm tra chỉ so địa chỉ chứ không đọc số dòng và dải lọc trên lưới. Một lỗi chỉ hiện ở màn hình nhỏ có thể lọt qua. — `tests/e2e-db/dang-nhap-giu-du-bo-loc.spec.ts`
- Ngoài-1 (máy định tuyến 2026-12-10, đề xuất S4 known-limits): Sản phẩm vẫn giữ đủ bộ lọc sau khi đăng nhập như đã hứa. Chỉ có phần mô tả bài kiểm tra ghi sai rằng ca đối chứng xanh trước khi sửa, nên người đọc hồ sơ có thể hiểu nhầm. — `_acceptance/dang-nhap-giu-du-bo-loc/evals.yaml`
- Ngoài-2 (máy định tuyến 2026-12-10, đề xuất S4 known-limits): Người dùng vẫn được đưa về Bảng hàng với đủ bộ lọc. Chỉ có lời mô tả ca đối chứng trong hồ sơ kiểm thử không khớp nhật ký, có thể làm người chấm sau này băn khoăn. — `_acceptance/dang-nhap-giu-du-bo-loc/evals.yaml`
- Ngoài-4 (máy định tuyến 2026-12-10, đề xuất S4 known-limits): Sản phẩm giữ đủ bộ lọc như cam kết. Điểm yếu chỉ là ca đối chứng của bài kiểm tra không thật sự xanh trước khi sửa, nên bài kiểm tra kém sắc hơn mô tả. — `_acceptance/dang-nhap-giu-du-bo-loc/evals.yaml`
- Known limits — chọn ở Cổng Bằng chứng 2026-12-10:
  - Ngoài-1: Lời mô tả bài kiểm tra E2 còn ghi ca đối chứng xanh trước khi sửa, trong khi nhật ký cho thấy nó đỏ; sản phẩm không bị ảnh hưởng.
  - Ngoài-2: Lời mô tả chiều đỏ của E2 không khớp nhật ký đã trích, nên người chấm sau có thể băn khoăn; người dùng vẫn về Bảng hàng với đủ bộ lọc.
  - Ngoài-4: Ca đối chứng của E2 không thật sự xanh trên bản lỗi, nên bài kiểm tra kém sắc hơn lời mô tả.
  - Ngoài-5: Bài kiểm tra trình duyệt đọc địa chỉ trước khi lưới ghi lại địa chỉ, nên một lỗi sau này làm rơi nơi lọc ngay sau đăng nhập có thể lọt qua.
  - Ngoài-7: Ca đối chứng có cả một giá trị lặp nên cũng đỏ trên bản lỗi; bằng chứng trước khi sửa không tách được ca nhiều giá trị khỏi ca một giá trị.
  - Ngoài-8: Ở màn hình nhỏ bài kiểm tra chỉ so địa chỉ, không đọc số dòng và dải lọc trên lưới.
