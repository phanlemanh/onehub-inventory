# Review findings: trang-cu-khong-ghi-nham (round 1)

## Trong hợp đồng

- **Khung đọc phiên lỗi thoáng qua thì dấu bị bỏ lặng lẽ (owner = ""), lời ghi đi không dấu và máy chủ cho qua** — `src/app/(app)/layout.tsx:63` · low · AC: AC-5
  `currentSession()` (src/modules/identity/runtime.ts) nuốt mọi lỗi đọc DB: catch, console.error, rồi trả null, giống hệt «chưa đăng nhập». Một trong ba truy vấn của nó (readSession, sessionCompanies, memberRoles) hỏng là đủ. Layout khi đó tính `owner = ""` và đưa vào `<TabOwnerCalls owner="">`. `drawTabFor("")` làm `markFor` trả null cho mọi lời ghi, còn `writesForAnother` cho qua lời ghi không có header.  Trang con đọc phiên bằng lượt riêng (`sessionDoor`/`currentSession` của page) nên vẫn có thể vẽ đủ dữ liệu và nút. Ví dụ settings/zalo: nút «Ngắt» trong channel-settings.tsx là Button thường, không bọc PermittedAction, nên vẫn hiện dù khung mất vai.  Kịch bản hỏng: lượt đọc phiên của layout lỗi một lần, page đọc được. Tab đó không còn dấu cho tới khi layout được vẽ lại. Trang khác đổi sàn hoặc đổi người, rồi bấm «Ngắt» ở tab này: máy chủ ngắt Zalo của sàn mới, đúng lỗi hàng này phải chặn, và không có tín hiệu nào.  Tác dụng phụ mới của `<Fragment key={owner}>` (dòng 121): nếu lỗi xảy ra ở một lần `router.refresh()`, khoá đổi từ «u c» sang "" nên màn cài đặt bị dựng lại và mất chữ đang gõ, dù không ai đổi phiên. Cần phân biệt «không đọc được phiên» với «không có phiên», ví dụ giữ dấu và khoá cũ khi đọc lỗi. Khả năng xảy ra thấp vì cần lỗi DB thoáng qua; tôi suy từ mã, chưa chạy tái hiện.
- **Hình dạng 4 (âm-tính-một-mình): vế «Hộp thư không ghi gì» của AC-9 không có đối chứng ghi được** — `tests/db/trang-cu-cua-ghi.db.test.ts:452` · high · AC: AC-9
  Dòng 441-452 gọi cả 20 cửa INBOX với mọi id = NOBODY và thân `{}`. Sau đó một lần `expect(changed(before, await standing())).toEqual([])` phủ CẢ lời gọi dấu cũ lẫn lời gọi dấu khớp (dòng 450). Tức chính bài khẳng định rằng dấu khớp cũng không ghi dòng nào. Vì vậy «dấu cũ không ghi gì» chẳng chứng minh gì: id và thân này không dẫn tới lời ghi nào, dù cửa có so dấu hay không. Hợp đồng (Notes, gồm AC-9) đòi «Đối chứng cùng cửa, dấu khớp, phải ghi được; nếu không, ca từ chối chẳng chứng minh gì». Hàm `story` làm đúng điều đó cho 44 cửa CHECKED (dòng 200-201), còn 20 cửa INBOX thì không. Thêm nữa, vế dấu khớp chỉ là `.not.toBe(409)`, nên 401 hay 500 đều qua. E9 đang tuyên «không ghi gì» dựa trên phép đo này. Phần 409 `another-owner` thì có ghim đúng.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **`paths` của E1, E2, E3, E9, E10, E12 và E5 thiếu tệp mà chính phép đo dùng, nên kết quả cũ có thể được mang sang sai**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì. Sau này nếu có thay đổi làm hỏng việc chặn ghi nhầm sàn, kết quả đạt cũ vẫn có thể được dùng lại nên lỗi lọt qua khâu nghiệm thu.
  Căn cứ: Không lộ hay mất dữ liệu ở bản này; rủi ro chỉ nằm ở lần sửa sau và CI vẫn gọi thật các lệnh ghi, nên ghi lại là hạn chế đã biết.
  file: `_acceptance/trang-cu-khong-ghi-nham/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Luật mới cho mọi cửa ghi của /api/v1 không có trang quyết định trong wiki**
  Người dùng thấy gì: Người dùng không gặp gì. Người làm tính năng sau sẽ khó tra vì sao mọi lệnh ghi phải theo luật mới.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu, lý do vẫn còn trong hồ sơ thiết kế của việc này và bổ sung sau rất rẻ.
  file: `src/modules/identity/tab-owner.ts`
  severity: low
  Đề xuất: known-limits

- **Phép so dấu chủ trang vẫn viết ở hai nơi sau khi đã đưa về identity**
  Người dùng thấy gì: Người dùng hiện không gặp gì. Sau này nếu chỉ sửa một trong hai chỗ, Hộp thư và các màn khác có thể chặn trang cũ khác nhau.
  Căn cứ: Hai nơi đang cho cùng kết quả nên chưa có hại, gộp lại sau cũng rẻ.
  file: `src/modules/messaging/inbox-http.ts`
  severity: low
  Đề xuất: known-limits

- **Chú thích đầu bài đo chỉ sai thư mục của bài trình duyệt**
  Người dùng thấy gì: Người dùng không gặp gì. Người đọc bài đo có thể tưởng phần thử trên trình duyệt được kiểm tự động mỗi lần, trong khi nó chỉ chạy tay và ở lượt chấm.
  Căn cứ: Hợp đồng đã ghi rõ phần này không chạy tự động, sai ở đây chỉ là một dòng ghi chú.
  file: `tests/trang-cu-khung.test.tsx`
  severity: low
  Đề xuất: known-limits

- **`paths` của E1, E2, E3, E9, E10, E12 bỏ sót các tệp chọn cửa của listings, contacts, imports, company-config, sharing**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì. Sau này một thay đổi có thể khiến «Thêm khách» hay «Thêm căn» lại ghi nhầm sàn mà kết quả đạt cũ vẫn được dùng lại.
  Căn cứ: Bản này không sai dữ liệu; hậu quả chỉ xảy ra nếu có lần sửa sau làm hỏng, nên ghi là hạn chế đã biết.
  file: `_acceptance/trang-cu-khong-ghi-nham/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm-tính-một-mình): bộ nghe câu báo chỉ được assert rỗng, chưa lần nào được chứng minh là nghe thấy**
  Người dùng thấy gì: Chưa thấy người dùng gặp gì. Nếu trang cũ lỡ vẫn báo «Đã thêm» hay «Đã ngắt» sau khi bị từ chối, bài thử có thể không phát hiện ra.
  Căn cứ: Dữ liệu vẫn được bài thử đọc trực tiếp nên không có nguy cơ ghi nhầm lọt qua; chỉ lời hứa về câu báo là được kiểm yếu.
  file: `tests/e2e-ban-dung/trang-cu.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (không ghim thông điệp): bản phá trình duyệt chỉ ghim dòng tổng kết tên việc, không ghim lý do đỏ**
  Người dùng thấy gì: Người dùng không gặp gì. Phép thử ngược có thể báo đỏ vì một trục trặc khác, nên bằng chứng rằng lớp chặn thật sự cần thiết yếu hơn mong muốn.
  Căn cứ: Chỉ ảnh hưởng độ tin của khâu kiểm, không chạm dữ liệu hay màn hình của người dùng.
  file: `_acceptance/trang-cu-khong-ghi-nham/rang/pha.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): bài canh 401 «however it says so» bỏ lọt các cách từ chối kho đang dùng**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì. Sau này một lệnh ghi mới có thể từ chối vì lý do riêng mà trang lại hiện nhầm hộp báo đã đổi sàn.
  Căn cứ: Hậu quả là một hộp báo sai, không ghi nhầm hay lộ dữ liệu, và tải lại trang là hết.
  file: `tests/cua-ghi-co-dau.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm-tính-một-mình): «GET với dấu cũ vẫn đọc được» chỉ đo là không phải 401**
  Người dùng thấy gì: Chưa thấy người dùng gặp gì. Nếu trang cũ không còn đọc được dữ liệu, bài thử này có thể không phát hiện ra.
  Căn cứ: Việc đọc từ trang cũ nằm ngoài phạm vi đã duyệt, không ghi gì và tải lại trang là tự gỡ được.
  file: `tests/db/trang-cu-cua-ghi.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm-tính-một-mình): nhật ký «không có tên, số, sàn, dấu» không chứng minh đã thu được dòng nào**
  Người dùng thấy gì: Chưa thấy lộ thông tin nào. Nếu máy chủ lỡ ghi tên, số điện thoại hay mã người vào nhật ký khi từ chối, bài thử có thể không bắt được.
  Căn cứ: Chưa có bằng chứng lộ dữ liệu, chỉ là phép kiểm yếu hơn mong muốn và làm chặt sau thì rẻ.
  file: `tests/db/trang-cu-cua-ghi.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): «mọi lời ghi mang dấu» không có phép quét các đường gửi ngoài fetch**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì. Nếu sau này thêm một cách gửi mới quên gắn dấu, trang cũ có thể ghi nhầm sàn qua đường đó mà bài thử không báo.
  Căn cứ: Hiện mọi đường gửi đều đã được bảo vệ, rủi ro chỉ đến khi có tính năng mới.
  file: `tests/trang-cu-khung.test.tsx`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/13 lỗi rơi vào file không bộ đo nào phủ (_acceptance/trang-cu-khong-ghi-nham/evals.yaml) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
