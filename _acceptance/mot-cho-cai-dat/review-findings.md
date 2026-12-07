## Trong hợp đồng

- **E4 claims AC-7 checks that the account menu shows «Tối» as chosen, but the browser test never opens the menu** — `tests/e2e-db/mot-cho-cai-dat.spec.ts:331` · medium · AC: AC-7
  E4's expected text in evals.yaml says: «bấm Tối ... giữ qua tải lại, mở menu tài khoản thấy Tối được chọn». The test «AC-7 · the look page: three choices, dark kept, following the device» clicks Tối, reloads and checks `aria-checked` on the settings page. It never calls `openAccountMenu` and never reads the menu's theme radio. Only AC-6 opens the menu, and it checks only that the `account-theme` row is visible, not which look is chosen. If the settings page and the account menu stopped agreeing on the chosen look, E4 would still pass while its evidence says that case was verified.
- **E4 claims AC-9 tests a long person name and a long company name, but only the person's name is made long** — `tests/e2e-db/mot-cho-cai-dat.spec.ts:367` · medium · AC: AC-9
  E4's expected text says: «người và sàn tên dài 60 ký tự: đầu nhóm vẫn là «Cá nhân», tên dài không vào đầu nhóm». The AC-9 test sets the 60-character string only on `company_members.name` and `identity.users.name`. The company keeps its short sample name `[Sàn cài đặt <stamp>]` from `person()`. The company's group heading («Sàn»), the place where a company name could leak in or overflow, is never tested with a long company name, and the test asserts only on the first group label. The evidence claims more than the test checks.
- **Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): E2 hứa 308 cho tám địa chỉ cũ nhưng spec chỉ đo mã 308 ở một địa chỉ** — `tests/e2e-db/mot-cho-cai-dat.spec.ts:277` · medium · AC: AC-5
  evals.yaml E2 (AC-5) viết: «tám địa chỉ cũ: phản hồi HTTP đầu tiên (request không theo chuyển tiếp) mang mã 308 và Location đúng địa chỉ mới, không còn ?part=». Trong spec, chỉ dòng 277-279 gửi request thô với maxRedirects: 0 và kiểm status 308, cho đúng một địa chỉ là /company-layer?part=fields. Vòng lặp `moves` (dòng 283-296) duyệt cả tám địa chỉ nhưng dùng page.goto, tức là đi theo chuyển tiếp, nên chỉ so pathname+search của trang cuối. Hệ quả: với /members, /company-layer, aliases, pending-units, templates, fee-schedule và nope, nếu máy chủ trả 307/302 hay chuyển hướng phía trình duyệt thì bài vẫn xanh. Tức là có một điểm-case, không có ma trận tám phần tử cho lời hứa «mã 308 ở phản hồi đầu tiên». Bài đơn vị mot-cho-cai-dat.test.ts dòng 218-232 có gọi route handler thô, nhưng chỉ cho fields, fee-schedule, templates, nope, phan=, không gồm aliases và pending-units, và không chạy trên bản thật như E2 tuyên bố.
- **Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): E4 hứa thử tên dài cho cả người và sàn, nhưng AC-9 chỉ làm dài tên người** — `tests/e2e-db/mot-cho-cai-dat.spec.ts:372` · low · AC: AC-9
  evals.yaml E4 viết «người và sàn tên dài 60 ký tự: đầu nhóm vẫn là «Cá nhân», tên dài không vào đầu nhóm». Spec chỉ cập nhật tên người, ở company_members.name và identity.users.name (dòng 373-377). Tên sàn vẫn là chuỗi ngắn `[Sàn cài đặt <stamp>]` do person() tạo. Bài cũng chỉ đọc nhãn nhóm đầu tiên (`.first()`, dòng 405), nên đầu nhóm «Sàn», nơi tên sàn có thể lọt vào, không được đo khi tên dài. Ca tên sàn dài mà E4 tuyên là không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The company-config module still publishes the old address of the company layer screen, so part addresses now have two sources**
  Người dùng thấy gì: Người dùng không thấy gì sai hôm nay: các liên kết cũ vẫn chuyển được tới đúng trang mới. Rủi ro chỉ là sau này có người dùng lại địa chỉ cũ cho một liên kết mới thì khách sẽ đi vòng qua một lần chuyển tiếp.
  Căn cứ: Không ảnh hưởng người dùng hiện tại và không mất dữ liệu; sửa lúc nào cũng rẻ nên ghi lại và để dọn sau.
  file: `src/modules/company-config/ui/copy.ts`
  severity: medium
  Đề xuất: known-limits

- **The list of company layer parts is copied by hand into next.config.ts**
  Người dùng thấy gì: Hôm nay mọi phần của Cài đặt mở đúng. Nếu sau này thêm một phần mới mà quên khai ở một nơi, liên kết tới phần đó sẽ báo không thấy trang, nhưng bài kiểm sẽ báo đỏ trước khi tới tay khách.
  Căn cứ: Lỗi chỉ có thể xảy ra khi có thay đổi sau này và đã có lưới bắt; hậu quả nhẹ, tự hiện ra khi kiểm.
  file: `next.config.ts`
  severity: low
  Đề xuất: known-limits

- **E1/E2 path scope leaves out next.config.ts and both old-address route handlers, and still lists deleted folders**
  Người dùng thấy gì: Hôm nay người dùng không bị ảnh hưởng. Nhưng sau này nếu ai làm hỏng việc chuyển tiếp địa chỉ cũ, bản chấm đã ký vẫn hiện xanh và không ai hay.
  Căn cứ: Không gây lỗi ngay cho người dùng, chỉ làm lưới phát hiện về sau thủng; thêm vài đường dẫn vào danh sách là rẻ nên có thể sửa sau.
  file: `_acceptance/mot-cho-cai-dat/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm-tính không ghim thông điệp): hai câu báo lỗi mà chiều đỏ của E2 ghim không có trong spec**
  Người dùng thấy gì: Người dùng không thấy khác biệt. Chỉ là khi bài kiểm đỏ thì khó biết nó đỏ vì mất chuyển tiếp hay vì lý do khác, nên tìm lỗi lâu hơn.
  Căn cứ: Chỉ làm chẩn đoán chậm hơn cho đội làm, không làm khách mất gì và không ảnh hưởng chức năng.
  file: `_acceptance/mot-cho-cai-dat/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 1 (đo CHỈ DẪN thay vì ĐẦU RA): T-5 grep chuỗi mã nguồn của layout.tsx thay vì tên mục trong menu tài khoản đã vẽ**
  Người dùng thấy gì: Hôm nay tên mục Cài đặt hiện đúng ở dải và menu tài khoản. Nếu sau này hai nơi lệch tên, bài này có thể không báo.
  Căn cứ: Bài kiểm khác ở trình duyệt vẫn tìm mục «Cài đặt», nên rủi ro lệch tên là nhẹ và người dùng thấy ngay, không mất dữ liệu.
  file: `tests/ia-dat-ten.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): E1 hứa oldLayerTarget đúng cho mọi phần nhưng không bài nào chạm phần aliases**
  Người dùng thấy gì: Liên kết cũ tới phần Từ điển giá trị chưa có bài đơn vị riêng canh. Nếu nó hỏng, khách bấm liên kết cũ sẽ gặp lỗi.
  Căn cứ: Chỉ là một phần thiếu bài canh ở lớp thấp, khách tự thử lại bằng địa chỉ mới được; thêm một ca vào bảng là rẻ.
  file: `tests/mot-cho-cai-dat.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): T-3 nói tên tab đúng tên mục cho mọi chỗ, nhưng chỉ thử ba trong sáu phần**
  Người dùng thấy gì: Tên thẻ trình duyệt của ba phần chưa có bài canh riêng. Nếu một phần hiện sai tên thẻ, khách chỉ thấy tên thẻ lệch.
  Căn cứ: Lỗi nếu có chỉ là chữ trên thẻ trình duyệt, không mất dữ liệu, dễ phát hiện và dễ sửa.
  file: `tests/ia-dat-ten.test.ts`
  severity: low
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

⚠ Cụm ngoài vùng phủ: 6/11 lỗi rơi vào file không bộ đo nào phủ (src/modules/company-config/ui/copy.ts, next.config.ts, _acceptance/mot-cho-cai-dat/evals.yaml, tests/ia-dat-ten.test.ts) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
