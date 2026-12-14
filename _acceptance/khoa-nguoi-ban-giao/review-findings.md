# Review findings: khoa-nguoi-ban-giao (round 1)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **identity now writes tables owned by listings and contacts, and no decision page records this module boundary change**
  Người dùng thấy gì: Người dùng không thấy gì khác. Việc bàn giao đổi người giữ căn và khách đã chạy đúng, chỉ là lý do để việc đó thuộc phần quản lý người dùng chưa được ghi lại cho người làm sau.
  Căn cứ: Không mất hay lộ dữ liệu của ai; chỉ là thiếu ghi chép nên sửa sau rẻ và không vội.
  file: `architecture/modules.yaml`
  severity: medium
  Đề xuất: known-limits

- **GET /api/v1/handovers is guarded by listHandovers but also returns data from the handOverMember door**
  Người dùng thấy gì: Hiện chỉ Trưởng nhóm có cả hai quyền nên không ai thấy lỗi. Nếu sau này hai quyền tách ra, một người chỉ được xem sẽ thấy danh sách người nhận trống mà không có lời giải thích.
  Căn cứ: Chưa gây hậu quả nào hôm nay và không lộ dữ liệu; chỉ cần ghi lại để lúc tách quyền thì sửa.
  file: `src/modules/identity/handover-http.ts`
  severity: low
  Đề xuất: known-limits

- **A locked member who keeps new units or contacts after an earlier handover can never be handed over again; the row shows only Undo for the old handover**
  Người dùng thấy gì: Nếu một người bị khoá, bàn giao, được mở khoá, nhận thêm căn và khách rồi bị khoá lần nữa, màn Bàn giao chỉ cho hoàn tác lần cũ. Căn và khách mới ở lại với người đã nghỉ, và muốn chuyển phải hoàn tác lần bàn giao cũ, làm những người nhận cũ mất phần họ đang giữ.
  Căn cứ: Là tình huống hiếm nhưng gây kẹt thật: dữ liệu nằm lại với người đã nghỉ và cách gỡ duy nhất làm ảnh hưởng người khác; người dùng không tự xử lý được trên màn.
  file: `db/migrations/039_va_bao_mat_khoa_ban_giao.sql`
  severity: medium
  Đề xuất: new-contract

- **A missing contacts receiver is refused as 'not-member', so the dialog shows the wrong sentence**
  Người dùng thấy gì: Khi có khách mới giao cho người bị khoá sau lúc màn được tải, hộp Bàn giao báo người này không còn trong danh sách, trong khi thật ra thiếu người nhận khách. Không có gì bị đổi, tải lại màn là thấy ô nhận khách.
  Căn cứ: Không đổi dữ liệu nào, người dùng tự khắc phục bằng cách tải lại; chỉ là câu báo gây hiểu nhầm.
  file: `db/migrations/039_va_bao_mat_khoa_ban_giao.sql`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (không round-trip): bản phá chạy lại một assert chép tay, không chạy ca thật, nên ca thật đỏ ở assert không ghim**
  Người dùng thấy gì: Người dùng không thấy gì ngay. Bài kiểm có thể báo đã bắt được một lỗi trong khi thật ra nó dừng ở chỗ khác, nên một lỗi sau này có thể bị bắt muộn hoặc ghi sai lý do.
  Căn cứ: Không ảnh hưởng người dùng hôm nay; chỉ làm lưới an toàn kém tin cậy hơn, sửa sau được.
  file: `tests/db/khoa-ban-giao-pha.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): «hộp khoá không nêu số» được kiểm khi người bị khoá không giữ căn hay khách nào**
  Người dùng thấy gì: Hộp Khoá có thể hiện số căn, khách một ngày nào đó mà bài kiểm vẫn không báo, vì người trong ca kiểm không giữ gì.
  Căn cứ: Không có hậu quả cho người dùng hiện nay; chỉ là một chỗ bài kiểm chưa chặt.
  file: `tests/e2e-db/khoa-ban-giao.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): cửa readFeeSchedule (seeded:false) và chiều khoá của cửa dùng chung không đo được gì nhưng vẫn được đếm là assert**
  Người dùng thấy gì: Hai cửa đọc (bảng phí và danh mục dùng chung) chưa được chứng minh là chặn người đã khoá, dù bài kiểm vẫn tính là đã kiểm. Một lỗi ở đó có thể lọt.
  Căn cứ: Danh mục dùng chung vốn đọc được theo thiết kế; bảng phí là rủi ro nhỏ và không đoán được lỗi nào đang có.
  file: `tests/db/khoa-ban-giao-scene.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (ma trận/số assert): bộ đếm assert tăng vô điều kiện, nên phép bằng 3 × (2n + 3) đúng theo cách dựng**
  Người dùng thấy gì: Con số kiểm in ra có thể cao hơn số phép kiểm thật, nên nhìn vào đó khó biết một ô của bảng đã bị bỏ trống.
  Căn cứ: Không ảnh hưởng người dùng; sai lệch chỉ nằm ở con số báo cáo, chi phí sửa không tương xứng.
  file: `tests/db/khoa-ban-giao.db.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 5 (thiếu ma trận viết trước): axe-sang-toi chỉ kiểm sự có mặt của chính những ảnh nó vừa chụp, không đối chiếu với danh sách ảnh E15 đòi**
  Người dùng thấy gì: Nếu một ảnh màn hình bị bỏ sót khi chụp, bài kiểm vẫn có thể qua mà không ai biết thiếu ảnh.
  Căn cứ: Không ảnh hưởng người dùng, chỉ là hồ sơ bằng chứng có thể thiếu và bổ sung lại được.
  file: `tests/e2e-db/khoa-ban-giao.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay): cảnh DB insert tay bằng owner chín bảng mà ma trận cửa đọc, trái với «không insert tay vào bảng» và trái lời chú thích đầu tệp**
  Người dùng thấy gì: Dữ liệu mẫu được viết tay nên có thể lệch so với dữ liệu mà sản phẩm thật tạo ra, làm bài kiểm kém sát thực tế.
  Căn cứ: Không ảnh hưởng người dùng hôm nay; rủi ro chỉ là bài kiểm xa thực tế, sửa sau được.
  file: `tests/db/khoa-ban-giao-scene.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay): bài e2e-db khoá người bằng UPDATE thẳng locked_at thay vì qua app.member_lock**
  Người dùng thấy gì: Vài ca kiểm trên màn dùng người đã khoá được tạo bằng cách ghi thẳng, nên không chứng minh được thao tác Khoá thật cũng cho kết quả giống vậy ở các ca đó.
  Căn cứ: Người dùng không bị ảnh hưởng và phần khoá thật đã có bài kiểm riêng; sửa tốn công mà ít thêm tin cậy.
  file: `tests/e2e-db/khoa-ban-giao.spec.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 3 (chuỗi có mặt thay cho quan hệ): dòng đã bàn giao chỉ được kiểm là có chứa '[Tên] A', trong khi người nhận căn và người nhận khách cùng là '[Tên] A'**
  Người dùng thấy gì: Màn có thể ghi nhầm người nhận khách vào chỗ người nhận căn mà bài kiểm vẫn qua, vì dữ liệu mẫu để hai người trùng tên.
  Căn cứ: Không thấy lỗi nào thật; sửa chỉ là đổi tên trong dữ liệu mẫu, nên ghi nhận là đủ.
  file: `src/app/(app)/settings/handover/handover-screen.test.tsx`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 4 (âm tính một mình): «vai API không sửa/xoá được admin_events» chỉ là rejects.toThrow() không ghim lỗi và không có đối chứng**
  Người dùng thấy gì: Bài kiểm xác nhận nhật ký không sửa, xoá được nhưng không phân biệt do bị từ chối quyền hay do hỏng vì lý do khác, nên có thể không phát hiện nếu quyền được nới nhầm sau này.
  Căn cứ: Hiện chưa có dấu hiệu nhật ký bị sửa được; đây chỉ là chỗ kiểm lỏng và vá sau rẻ.
  file: `tests/db/khoa-ban-giao.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 1 (đo luật thay vì đầu ra): 'cửa thật' của activateListing chỉ hỏi lại app.allowed**
  Người dùng thấy gì: Việc đưa căn lên bán của người bị khoá chỉ được kiểm qua bảng quyền, chưa qua đường thật; nếu đường thật bỏ chốt khoá thì bài kiểm không bắt được.
  Căn cứ: Chưa có bằng chứng chốt bị thiếu và phần chặn đã được kiểm ở nhiều cửa khác; chi phí thêm một ô kiểm riêng không tương xứng.
  file: `tests/db/khoa-ban-giao-scene.ts`
  severity: low
  Đề xuất: wont-fix

⚠ Cụm ngoài vùng phủ: 5/14 lỗi rơi vào file không bộ đo nào phủ (architecture/modules.yaml, tests/db/khoa-ban-giao-pha.db.test.ts, tests/db/khoa-ban-giao-scene.ts) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
