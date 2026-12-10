# Review findings: hom-nay (round 3)

## Trong hợp đồng

- **A failed session read during the Today read shows the «not a list agent» empty state instead of the error state** — `src/modules/listings/server.ts:267` · medium · AC: AC-9
  myToday() gets roles with `(await currentSession())?.roles ?? []`. currentSession() (src/modules/identity/runtime.ts:64-89) catches every error, including liveDeps() throwing and readSession/memberRoles failing, and returns null. The `?? []` turns that null into an empty role list. sessionDoor('viewListings') is a separate read; if it succeeds, todayThrough reaches `!roles.includes("ListAgent")` and returns { kind: "not-list-agent" }. A real ListAgent then sees the empty frame «Hôm nay dành cho Người giữ căn», which says the feature is not for them. They do not get the error state with its retry, and nothing is logged on the Today side. The doc comment of myToday says it never throws "so the screen shows its error state", so this breaks its own contract. Fix: return { kind: "unreadable" } when currentSession() is null after the door has opened, or take the roles from the same read as the door.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **New Today-queue business rule lives only in code, not in ontology/**
  Người dùng thấy gì: Luật «căn nào lên danh sách gọi» chưa được ghi vào mô hình nghiệp vụ chung, chỉ nằm trong mã. Người dùng không thấy khác biệt; người duy trì sau này khó tra ra luật này ở đâu.
  Căn cứ: Không ảnh hưởng gì tới người dùng hiện tại và hợp đồng đã chủ động không đổi mô hình nghiệp vụ ở hàng này, ghi bổ sung sau vẫn rẻ.
  file: `src/modules/listings/today-queue.ts`
  severity: medium
  Đề xuất: known-limits

- **Call-outcome write mapping and the own-reveal-marks read rule are missing from ontology rules**
  Người dùng thấy gì: Ý nghĩa của từng kết quả cuộc gọi và luật «chỉ thấy dấu mở số của mình trong ngày» chưa được ghi vào tài liệu mô hình nghiệp vụ. Người dùng vẫn thấy màn hoạt động đúng.
  Căn cứ: Chỉ là thiếu tài liệu, không mất hay lộ dữ liệu của người dùng, và bổ sung sau không tốn nhiều.
  file: `src/modules/listings/ui/record-parts/call-rules.ts`
  severity: medium
  Đề xuất: known-limits

- **Rule "Today is for the ListAgent" is checked in three places instead of one**
  Người dùng thấy gì: Quy định «Hôm nay dành cho Đầu chủ» được viết ở nhiều chỗ; nếu đổi vai sau này mà sót một chỗ thì màn có thể hiện sai cho một số người. Hiện tại mọi chỗ đều khớp nhau.
  Căn cứ: Hiện không gây lỗi cho người dùng, chỉ là rủi ro khi đổi vai sau này, và chủ kho đã chọn chấp nhận.
  file: `src/modules/listings/server.ts`
  severity: low
  Đề xuất: known-limits

- **Vietnam clock offset defined a second time in the workspace UI**
  Người dùng thấy gì: Giờ Việt Nam được tính ở hai chỗ trong mã. Người dùng vẫn thấy giờ đúng.
  Căn cứ: Không có hậu quả nhìn thấy với người dùng vì múi giờ Việt Nam cố định, sửa không đáng công.
  file: `src/modules/workspace/ui/today-copy.ts`
  severity: low
  Đề xuất: wont-fix

- **List of call choices copied in workspace instead of using the listings rule**
  Người dùng thấy gì: Nếu sau này thêm một kết quả cuộc gọi mới, màn Hôm nay có thể lặng lẽ bỏ qua lựa chọn đó. Hiện bốn lựa chọn vẫn hoạt động đúng.
  Căn cứ: Chưa gây lỗi nào hôm nay và chỉ hiện ra khi có người thêm lựa chọn mới, lúc đó dễ phát hiện và sửa.
  file: `src/modules/workspace/ui/call-session.ts`
  severity: low
  Đề xuất: known-limits

- **Wiki not updated for changed entity behaviour (no log entry, no entity notes)**
  Người dùng thấy gì: Trang tri thức về căn và lượt mở số chưa ghi hành vi mới. Người dùng không bị ảnh hưởng, chỉ người duy trì đọc tài liệu sẽ thiếu thông tin.
  Căn cứ: Không ảnh hưởng người dùng và có thể bổ sung bất cứ lúc nào với chi phí thấp.
  file: `wiki/entities/owner-phone-reveal.md`
  severity: low
  Đề xuất: known-limits

- **On the sample company, the call result panel saves through the real /api/v1 door instead of the sample door**
  Người dùng thấy gì: Trên công ty dùng dữ liệu mẫu, bấm «Lưu» kết quả cuộc gọi luôn báo lỗi máy chủ. Công ty thật không gặp chuyện này.
  Căn cứ: Chỉ xảy ra trên máy phát triển với dữ liệu mẫu, không mất dữ liệu của người dùng thật.
  file: `src/modules/listings/ui/record-parts/call-result.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 1 — đo một trạng thái do núm mẫu (?state=loading) tạo ra chứ không đo màn chờ người dùng thật thấy**
  Người dùng thấy gì: Bài kiểm khung chờ lúc đang tải đo một màn chờ chỉ có trên dữ liệu mẫu, nên nếu khung chờ thật lệch chỗ thì bài kiểm vẫn xanh. Người dùng có thể thấy màn chờ nhảy vị trí mà không ai báo trước.
  Căn cứ: Chỉ là cảm giác nhảy bố cục thoáng qua lúc tải, người dùng tải lại là xong, không mất dữ liệu.
  file: `tests/e2e/hom-nay.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 — kiểm số đếm của khung bằng cách tìm chuỗi con, trong khi lời hứa là số đếm bằng số dòng**
  Người dùng thấy gì: Bài kiểm số đếm có thể bỏ sót trường hợp số hiển thị lệch (ví dụ «12 căn» khi chỉ có 2 dòng). Người dùng có thể thấy số đếm sai mà bài kiểm không bắt được.
  Căn cứ: Là kẽ hở hiếm của bài kiểm, số đếm lấy từ cùng một luật nên khó sai, và nếu sai người dùng nhìn là thấy ngay.
  file: `tests/e2e/hom-nay.spec.ts`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
