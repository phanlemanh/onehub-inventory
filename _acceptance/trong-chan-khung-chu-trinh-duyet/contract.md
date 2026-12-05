---
schema_version: 1
feature: "Quản trị sàn và Đầu chủ gặp danh sách trống, chân khung, ô chọn tệp và câu lỗi nói đúng lời sản phẩm: trống thì biết vì sao và thêm ở đâu, nút lưu ở cuối khung bên phải ở mọi khổ, không chữ nào của trình duyệt lọt lên màn"
slug: trong-chan-khung-chu-trinh-duyet
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: []
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-05
design_doc: _acceptance/trong-chan-khung-chu-trinh-duyet/design.md
---

# Acceptance Contract: trong-chan-khung-chu-trinh-duyet

## Context

Hàng lộ trình VP13. Audit sổ thiết kế ngày 04/12 thấy tám chỗ màn thật lệch sổ mà chưa hàng nào sửa. Chúng nằm ở Tuỳ chỉnh
của sàn, Thuế phí, Nạp tệp, Thành viên và App Shell. Chủ kho mở hàng ngày 04/12 và trả «làm» ở Cổng Đáng ngày 05/12.
Bốn câu chủ kho chọn ở Cổng Phạm vi: cột thứ hai của màn một trang, chỗ của trang «Không tìm thấy trang», chữ mới, và
vùng trống có nút hay không. Người dùng: Quản trị sàn, Đầu chủ, Trưởng nhóm, Đầu khách, trên máy tính và điện thoại.

Source input: hàng VP13 của `docs/plan/lo-trinh.json`, trang «Lệch hệ design 04/12», `design/decisions.yaml`, bản đồ máy giữ
nút của VP12 (`tests/e2e/may-giu-nut.lech.json`).

## Criteria

- AC-1: Given một phần của Tuỳ chỉnh của sàn (Nhãn riêng, Trường riêng, Từ điển giá trị, Căn chờ khớp, Mẫu nhập) không
  có dòng nào và lần tải không lỗi, ở 360, 414, 1024, 1440, sáng và tối, When đọc vùng dữ liệu, Then câu dưới tiêu đề
  đúng nguyên văn bảng «Câu trống của năm phần» trong `design.md`, theo phần và theo quyền thêm. Vai thêm được đọc câu gọi
  đúng tên nút thêm ở đầu màn. Không câu nào gọi tên màn Nạp tệp. Theo lối chủ kho chọn ở Hỏi-4; theo khuyên (lối A)
  vùng trống không có nút nào, không có «Tải lại». Khi lần tải lỗi thì vùng vẫn có «Thử lại».
- AC-2: Given một khung danh sách có chân khung (Thuế phí) ở 360, 414, 1024, 1440, When đọc chân khung, Then nút lưu đứng ở
  cuối khung, bên phải, ở cả bốn khổ: mép phải nút cách mép phải khung bằng nhau (±1 px theo khổ), và ở 360, 414 nút nằm
  dưới lời ghi chú.
- AC-3: Given Thuế phí với vai sửa được, When bấm «Thêm khoản», Then dòng mới không có ô nào viền đỏ và không có câu lỗi
  nào, cho tới khi bấm «Lưu». When bấm «Lưu» lúc dòng còn trống tên, Then câu lỗi hiện dưới dòng ấy, ô tên mang
  `aria-invalid` và trỏ tới câu lỗi bằng `aria-describedby`, tiêu điểm về ô tên. When gõ tên, Then câu lỗi mất.
- AC-4: Given màn Nạp tệp ở 1024 và 1440, sáng và tối, When đọc bước chọn tệp, Then không có chữ nào của trình duyệt
  («Choose File», «No file chosen», «Chọn tệp» của trình duyệt): ô tệp không hiện ra. Vùng kéo thả có chữ của sản phẩm và
  tên đọc của nó. Tab tới vùng rồi bấm Enter thì mở hộp chọn tệp. Chọn tệp xong vẫn đi tiếp bước sau như nay.
- AC-5: Given hộp mời của Thành viên, When đọc nút mở và nút gửi, Then nút mở là «Mời người» và nút gửi là «Gửi lời mời»,
  cả hai lấy từ `ontology/labels.yaml`. Nút gửi không bắt đầu bằng «Mời». When bấm gửi lúc ô Email trống, Then câu lỗi dưới
  ô là «Chưa gõ email…», khác câu sai khuôn, và không bong bóng kiểm tra nào của trình duyệt hiện ra. When gõ «abc» rồi
  gửi, Then câu lỗi là câu sai khuôn. Ô Email trỏ tới câu lỗi bằng `aria-describedby`. Ở 1024 và 360 trên màn thật.
- AC-6: Given mọi màn có thông báo, When trình đọc màn hình đọc vùng thông báo, Then tên vùng là «Thông báo», lấy từ
  `ontology/labels.yaml`, không có chữ «Notifications» hay «alt+T» nào. Phím Alt+T vẫn đưa tiêu điểm vào vùng.
- AC-7: Given App Shell ở 360 và 414, When đo nút trình đơn, nút tìm ở thanh trên và nút đầu màn (Tuỳ chỉnh của sàn, Thuế
  phí, Thành viên, Bảng hàng), Then vùng chạm của mỗi nút rộng và cao ít nhất 44 px, đo bằng phép đo vùng chạm của máy giữ nút VP12
  (`duoi44` trong `tests/e2e/nut-cho-luat.ts`). Máy giữ nút của VP12 xanh mà
  `tests/e2e/may-giu-nut.lech.json` không còn dòng nào trỏ hàng VP13, và không thêm ngoại lệ nào.
- AC-8: Given một màn không có mục con (Hôm nay, Thành viên) ở 1024 và 1440, When mở màn, Then cột thứ hai theo lối chủ
  kho chọn ở Hỏi-1. Theo khuyên (lối A), cột thứ hai và nút gập của nó không có, nội dung rộng ra. Ở 360 trình đơn điện
  thoại chỉ có dải biểu tượng. Màn có mục con (Bảng hàng, Tuỳ chỉnh của sàn) vẫn có cột thứ hai như nay.
- AC-9: Given một người đã đăng nhập mở một địa chỉ không có trong ứng dụng, ở 360 và 1440, When trang hiện, Then trang
  «Không tìm thấy trang» theo lối chủ kho chọn ở Hỏi-2. Theo khuyên (lối A), trang nằm trong App Shell, có dải biểu tượng,
  thanh trên, và nút «Về trang đầu» dẫn về `/`.
- AC-10: Given `design/decisions.yaml`, When đọc các dòng `empty-state-actions`, `commit-place-by-container`,
  `errors-after-input`, `labels` và `error-copy`, Then mỗi dòng trỏ bài đo của hàng này bằng `check` hay `note`, và mỗi bài
  đo mang `decision:<id>`. Bốn lựa chọn Hỏi-1…Hỏi-4 có dòng quyết định mới, ghi lời chủ kho. `make check` xanh.

## Coverage

Trục quét (morphological-scan, preset entity-feature, làm trong bước thiết kế):

| Trục | Giá trị | AC |
|---|---|---|
| Chỗ lệch | trống · chân khung · lỗi trước khi gửi · chữ trình duyệt · câu lỗi ô trống · chữ nút gửi · tên vùng thông báo · cỡ chạm · cột thứ hai · không tìm thấy | AC-1…AC-9 |
| Màn | Tuỳ chỉnh của sàn (5 phần + Thuế phí) · Nạp tệp · Thành viên · Hôm nay · App Shell | AC-1, AC-2, AC-3, AC-4, AC-5, AC-7, AC-8, AC-9 |
| Khổ | 360 · 414 · 1024 · 1440, sáng và tối | AC-1, AC-2, AC-4, AC-7, AC-8, AC-9 |
| Vai | thêm được · chỉ xem | AC-1, AC-3 |
| Trạng thái vùng | trống · lỗi · có dòng | AC-1 |
| Đọc màn hình | tên vùng · lỗi gắn ô | AC-3, AC-5, AC-6 |
| Giữ bằng máy | dòng sổ trỏ bài đo | AC-10 |

Later/Never → Out of scope.

## Out of scope

- OOS-1: Chữ gợi ý của bút chì trên Bảng hàng (edit-in-cell). Thuộc VP11-2.
- OOS-2: Bản điện thoại một cuộn của Nạp tệp. Thuộc VP10-4 và hàng 16.
- OOS-3: Nhãn vai tô xanh như trạng thái. Thuộc VP11-2.
- OOS-4: Gom cài đặt vào một mục. Thuộc IA-1.
- OOS-5: Đổi tiêu đề chung «Chưa có dữ liệu ở đây» của vùng trống. Hàng chỉ đổi câu dưới tiêu đề.
- OOS-6: Trang không tìm thấy riêng của trang khách `/s/**`: chưa có trang khách. Việc ấy làm khi dựng trang khách.

## Vai × Màn

Hàng sửa chỗ lệch trên bốn màn đã có (Tuỳ chỉnh của sàn, Thành viên, Nạp tệp, Hôm nay), không dựng màn nào, nên `screens`
để trống như hàng VP12. Chủ kho đồng ý ngày 05/12 («Đồng ý, bỏ khai màn» ở phiên giám sát, «VP13: bỏ khai màn» ở phiên
dãy), với điều kiện Cổng Bằng chứng vẫn trình ảnh trước/sau của từng màn ấy ở bốn khổ. Danh sách dưới vẫn nói vai nào gặp chỗ
sửa nào (danh sách cuối mục). Quản trị sàn thêm được ở Tuỳ chỉnh của sàn (`addCompanyLayer`), mời được ở Thành viên (`inviteMember`), sửa được Thuế phí
(`setFeeSchedule`). Đầu chủ và Trưởng nhóm nạp tệp được. Các vai khác đọc câu trống, không thấy nút đầu màn.

Từng màn, theo vai (Đầu chủ · Đầu khách · Trưởng nhóm · Quản trị sàn):

- Tuỳ chỉnh của sàn: ba vai đầu được vào và đọc câu trống theo bảng quyền; Quản trị sàn đọc câu trống gọi tên nút thêm, sửa
  Thuế phí.
- Thành viên: ba vai đầu được vào như nay; Quản trị sàn mời bằng «Gửi lời mời».
- Nạp tệp: Đầu chủ và Trưởng nhóm được vào, ô chọn tệp chữ sản phẩm; Đầu khách và Quản trị sàn bị chặn như nay.
- Hôm nay: cả bốn vai được vào, cột thứ hai theo Hỏi-1.

## Đường đo

Ngưỡng của ô cơ hội là điều kiện xong của hàng, không có số đo người dùng riêng. Mỗi vế một dòng: số từ đâu · AC nào bảo đảm.

- Vùng trống nói vì sao và thêm ở đâu, không «Tải lại»: bài đo trống ở bốn khổ, sáng và tối (E1) · AC-1
- Nút lưu ở cuối khung bên phải mọi khổ: bài đo chân khung (E2) · AC-2
- Thuế phí không báo lỗi trước «Lưu», lỗi gắn ô: bài đo thêm khoản (E3) · AC-3
- Ô chọn tệp không có chữ trình duyệt: bài đo ô tệp (E4) · AC-4
- Ô trống báo «chưa gõ», nút gửi không bắt đầu bằng «Mời»: bài đo hộp mời (E5) · AC-5
- Vùng thông báo có tên «Thông báo»: bài đo vùng thông báo (E6) · AC-6
- Nút điện thoại 44 px: máy giữ nút VP12 không còn dòng lệch VP13 (E7) · AC-7
- Cột thứ hai và trang «Không tìm thấy trang» theo lối chủ kho chọn: bài đo E8, E9 · AC-8, AC-9
- Dòng sổ thiết kế trỏ bài đo: bài đo sổ thiết kế và make check (E10) · AC-10

## Notes

- Vùng tệp thêm so với hàng lộ trình: `src/app/(app)/members/**` (hộp mời nằm ở đây, không ở `identity/ui`),
  `src/app/layout.tsx` (Toaster), `src/app/(app)/[...missing]/page.tsx` (lối A của Hỏi-2), `ontology/labels.yaml` (hai
  nhãn mới `SendInvite`, `Notifications`: đổi nghĩa nghiệp vụ, nêu ở PR), `tests/e2e/may-giu-nut.lech.json`.
- Thứ tự gộp: sau #180 và #181 (đã gộp). AC-4 viết sau khi 11b (#184) gộp.
- Ngoài-1 (máy định tuyến 2026-12-05, đề xuất S4 known-limits): Người dùng không gặp gì khác đi. Chỉ là phép kiểm tự động bỏ sót một kiểu hỏng: nếu một màn thật như Thành viên bất ngờ trả «không tìm thấy», phép kiểm báo lỗi trình duyệt sẽ không bắt, phải nhờ các phép kiểm khác phát hiện. — `tools/e2e_templates/runner.ts`
- Ngoài-2 (máy định tuyến 2026-12-05, đề xuất S4 known-limits): Trang báo địa chỉ lạ vẫn hiện đúng cho người dùng. Chỉ có việc: nếu sau này ai sửa trang đó thì hai bài đo liên quan có thể không tự được chấm lại. — `_acceptance/trong-chan-khung-chu-trinh-duyet/evals.yaml`
- Ngoài-3 (máy định tuyến 2026-12-05, đề xuất S4 known-limits): Ảnh dùng để chấm trang «Không tìm thấy trang» chụp trước lần sửa cuối, nên người chấm có thể đang xem bản cũ. Người dùng thật không bị ảnh hưởng. — `_acceptance/trong-chan-khung-chu-trinh-duyet/evidence/E11-network.txt`
- Ngoài-4 (máy định tuyến 2026-12-05, đề xuất S4 known-limits): Phép kiểm vị trí nút Lưu có thể bỏ sót trường hợp nút cách xa mép phải đều ở mọi khổ màn hình. Hiện nút vẫn nằm đúng chỗ. — `tests/e2e-db/vp13.spec.ts`
- Ngoài-5 (máy định tuyến 2026-12-05, đề xuất S4 known-limits): Người đã đăng nhập mở địa chỉ không có vẫn thấy đúng màn «Không tìm thấy trang», nhưng máy dò hay công cụ theo dõi sẽ tưởng đó là trang thật. Một chương trình gọi nhầm đường dẫn của hệ thống sẽ nhận trang web hoặc bị chuyển sang đăng nhập, thay vì báo không có. — `src/app/(app)/[...missing]/page.tsx`
- Known limits — chọn ở Cổng Bằng chứng 2026-12-05:
  - Ngoài-1: Phép kiểm lỗi trình duyệt không bắt được một màn thật bất ngờ trả «không tìm thấy»; các phép kiểm khác phải phát hiện.
  - Ngoài-2: Hai bài đo của trang «Không tìm thấy trang» còn trỏ chỗ cũ, nên sửa trang ấy về sau không tự được chấm lại.
  - Ngoài-3: Ảnh chấm trang «Không tìm thấy trang» chụp trước lần đổi chỗ trang cuối cùng.
  - Ngoài-4: Phép kiểm vị trí nút «Lưu» có thể bỏ sót khi nút lệch đều ở mọi khổ màn.
  - Ngoài-5: Trang báo địa chỉ lạ từng trả mã «có trang» cho máy dò và chương trình gọi sai đường.
