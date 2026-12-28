# Review findings: hom-nay-dung-khung-chung (round 1)

## Trong hợp đồng

- **Đăng xuất và đổi sàn trong menu tài khoản vẫn bỏ chữ đang gõ mà không hỏi, trái luật mới của quyết định 0110 (điều 8) và AC-4** — `src/components/candidate/leave-page.ts:5` · medium · AC: AC-4
  Diff đặt ra một bất biến chung. Đầu tệp leave-page.ts ghi: thứ gì rời trang bằng mã thì hỏi cùng câu ấy qua `askOpenRecord` (record-leave.ts). design/patterns/trang-chu.md ghi «đường nào rời trang cũng hỏi «Bỏ thay đổi?» trước», và AC-4 của hợp đồng kể đích danh «menu tài khoản».  Cơ chế mới chỉ bắt hai lối: bấm vào thẻ `a[href]` (askBeforeLinks) và bước Lùi/Tới của trình duyệt. Hai mục của menu tài khoản không phải liên kết và không gọi `askOpenRecord`: - `signOutHere()` ở src/app/(app)/account-menu.tsx (khoảng dòng 165): gọi `signOut`, rồi `router.replace("/login")` và `router.refresh()`. - `useSwitchCompany().switchTo` ở src/app/(app)/company-switch.tsx (khoảng dòng 35): đổi phiên rồi `router.refresh()`. Ở Hôm nay, `ListingListRecord` thấy `owner` khác nên đổi `key={hands}`, khung đóng và chữ mất.  Tình huống lỗi: ở Hôm nay hay Bảng hàng, đang gõ ghi chú cuộc gọi trong khung (khung không chặn thanh đầu trang), mở menu tài khoản rồi bấm «Đăng xuất» thì chữ mất, không có câu hỏi nào.  Tìm `askOpenRecord` trong src chỉ thấy record-panel.tsx và unit-jump.tsx gọi nó. Vì vậy chú thích ở src/components/candidate/record-leave.ts dòng 1-2 («the top bar asks it before it changes the company») không đúng với cây này. Commit 4355dc604 có nối phần đổi sàn, nhưng nó không nằm trong HEAD và không sửa account-menu.tsx.  Bài tests/e2e/roi-trang-hoi-truoc.spec.ts chỉ đo mục «Đăng nhập» của menu, vốn là một `Link`, nên không thấy lỗ này. Mục «Giới hạn đã biết» của hợp đồng cũng không nêu nó.
- **Đăng xuất và đổi sàn từ menu tài khoản hay đầu trang làm mất chữ đang gõ trong khung hồ sơ mà không hỏi** — `src/app/(app)/account-menu.tsx:165` · high · AC: AC-4
  AC-4 kê «menu tài khoản» là một lối rời phải hiện «Bỏ thay đổi?» trước. leave-page.ts chỉ chặn hai thứ: cú bấm vào thẻ a[href] (askBeforeLinks) và popstate (askBeforeMoves). Lối rời bằng mã phải tự gọi askOpenRecord. grep trong src cho thấy chỉ unit-jump.tsx và các chỗ dùng leaveOpenRecord gọi nó. Đầu tệp record-leave.ts lại viết «the top bar asks it before it changes the company»; không có mã nào làm vậy.  Hai lối lọt: 1. signOutHere (account-menu.tsx:165-174) là onClick của DropdownMenuItem, không phải liên kết. Nó xoá phiên rồi router.replace('/login') + router.refresh(), không câu hỏi nào. 2. useSwitchCompany.switchTo (company-switch.tsx:36-48), dùng ở menu tài khoản và ở CompanySwitch trên đầu trang, gửi PUT đổi phiên rồi router.refresh(). Trên Hôm nay, useUnitsRead thấy owner khác nên tăng hands, đổi key của ListRecord và dựng lại khung: ghi chú, giá, câu trả lời đang gõ mất hết.  Cách gặp: ở Hôm nay từ 768 px, bấm «Ghi cuộc gọi», gõ ghi chú, mở menu tài khoản rồi chọn «Đăng xuất» hoặc một sàn khác. Chữ mất ngay, không hỏi. Trước diff này ngăn của Hôm nay che cả trang nên không bấm được menu; khung không che trang mở ra lối mất chữ này. Bài e2e roi-trang-hoi-truoc.spec.ts chỉ thử mục «Đăng nhập» (là một Link) nên không bắt được. Hai lối này cũng không có trong «Giới hạn đã biết» của hợp đồng.  Hướng chữa: bọc signOutHere và switchTo bằng askOpenRecord trước khi gửi yêu cầu lên máy chủ.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Mô-đun listings nay có hai hook khác nhau cùng tên `useRecordEdit`, và hai kiểu cùng tên `RecordEdit`**
    Người dùng thấy gì: Người dùng không thấy gì khác. Rủi ro chỉ ở người sửa sản phẩm sau này: hai phần khác việc mang cùng một tên nên dễ lấy nhầm.
    Căn cứ: Không ảnh hưởng người dùng hay dữ liệu, chỉ là nợ dọn dẹp rẻ có thể làm sau, nên ghi lại là đủ.
    file: `src/modules/listings/ui/use-record-edit.tsx`
    severity: low
    Đề xuất: known-limits

- **rowAfter bỏ qua mọi dòng còn lại của khung khi căn vừa gọi đã rời danh sách từ trước**
    Người dùng thấy gì: Khi căn đang mở đã rời danh sách từ trước rồi mới ghi cuộc gọi, lưu xong con trỏ có thể nhảy sang khung việc kia hoặc lên đầu trang, dù khung cũ còn dòng cần gọi.
    Căn cứ: Ca hiếm, cuộc gọi vẫn được lưu và không mất dữ liệu, người dùng chỉ cần bấm lại vào dòng muốn làm tiếp.
    file: `src/modules/workspace/ui/today-state.ts`
    severity: low
    Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): «Bỏ thay đổi» ở ô tìm, Ctrl+K, phím / và Lùi chỉ đo thứ biến mất, không đo nơi tới**
    Người dùng thấy gì: Chưa thấy lỗi nào với người dùng. Nhưng nếu sau này chọn «Bỏ thay đổi» chỉ đóng khung mà không đi tới nơi đã bấm, bộ kiểm tự động có thể không phát hiện.
    Căn cứ: Hiện không mất dữ liệu và người dùng bấm lại là đi được; bổ sung phép đo sau này rẻ.
    file: `tests/e2e/roi-trang-hoi-truoc.spec.ts`
    severity: medium
    Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình, thiếu đối chứng dương): `parts()` có thể rỗng mà cả hai vế về phần của căn vẫn xanh**
    Người dùng thấy gì: Chưa thấy lỗi nào với người dùng. Bài kiểm trên trình duyệt có thể báo đạt mà chưa thật sự xem các phần hồ sơ của căn còn hay đã mất khi trang đọc lại.
    Căn cứ: Chỉ là độ chắc của phép đo, đã có một bài kiểm cặp đôi giữ cùng điều ấy, và bổ sung sau rất rẻ.
    file: `tests/e2e-db/hom-nay-doc-lai.spec.ts`
    severity: low
    Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/6 lỗi rơi vào file không bộ đo nào phủ (src/modules/listings/ui/use-record-edit.tsx, src/app/(app)/account-menu.tsx) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
