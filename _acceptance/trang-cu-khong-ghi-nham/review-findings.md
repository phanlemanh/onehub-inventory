# Review findings: trang-cu-khong-ghi-nham (round 2)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **`paths` của E1, E2, E3, E9, E10, E12 thiếu tệp mà lệnh may-chu thật sự dùng, kể cả bài Hộp thư mới thêm ở vòng hai**
  Người dùng thấy gì: Người dùng không thấy gì khác hôm nay. Sau này, một thay đổi làm mất lớp chặn ở vài cửa ghi có thể vẫn được chấm đạt nhờ kết quả cũ.
  Căn cứ: Không mất hay lộ dữ liệu ở bản này; rủi ro chỉ nằm ở lần chấm sau và bù được bằng cách đo lại toàn bộ.
  file: `_acceptance/trang-cu-khong-ghi-nham/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Luật mới cho mọi cửa ghi của /api/v1 không có trang quyết định trong wiki**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng. Người làm sau khó tìm ra vì sao mọi lời ghi phải đi kèm dấu chủ trang.
  Căn cứ: Chỉ là thiếu tài liệu, không đụng dữ liệu; viết bổ sung sau rất rẻ.
  file: `src/modules/identity/tab-owner.ts`
  severity: low
  Đề xuất: known-limits

- **Phép so dấu chủ trang được viết lại ở hai nơi sau khi đã đưa về identity**
  Người dùng thấy gì: Hôm nay Hộp thư và các màn khác chặn giống nhau. Nếu sau này đổi luật chặn ở một nơi, Hộp thư có thể bị bỏ sót.
  Căn cứ: Không gây sai dữ liệu lúc này; gộp lại sau rẻ, nên làm cùng lần xét lại luật buộc mang dấu.
  file: `src/modules/messaging/inbox-http.ts`
  severity: low
  Đề xuất: known-limits

- **Chú thích đầu bài đo chỉ sai thư mục của bài trình duyệt**
  Người dùng thấy gì: Người dùng không thấy gì. Người đọc mã có thể tưởng hệ thống tự kiểm phần hai trang trên trình duyệt trong khi không.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu, và giới hạn thật đã được ghi trong hợp đồng.
  file: `tests/trang-cu-khung.test.tsx`
  severity: low
  Đề xuất: wont-fix

- **Đổi sàn ngay trên trang khi đang nạp tệp Excel: khoá màn theo chủ gỡ mất ApplyBatches, việc nạp dừng giữa chừng mà không báo gì**
  Người dùng thấy gì: Đang nạp tệp Excel nhiều dòng mà đổi sàn ngay trên trang thì việc nạp có thể dừng giữa chừng và không báo gì. Một phần dòng đã vào sàn cũ, phần còn lại chưa ghi.
  Căn cứ: Người dùng có thể không biết dữ liệu mới nạp một nửa, không ghi nhầm sang sàn khác; chỉ suy từ mã, chưa tái hiện, và cần quyết cách báo hay hỏi trước khi đổi sàn.
  file: `src/app/(app)/layout.tsx`
  severity: low
  Đề xuất: new-contract

- **Hình dạng 4 (âm-tính-một-mình): bộ nghe câu báo chỉ được assert rỗng, không lượt nào chứng minh nó nghe thấy**
  Người dùng thấy gì: Chưa có bằng chứng rằng bài kiểm thật sự nghe được câu báo. Nếu lỗi quay lại, người dùng ở trang cũ có thể thấy «Đã thêm» trong khi không gì được ghi mà bài vẫn xanh.
  Căn cứ: Không phát hiện lỗi nào ở sản phẩm, không mất dữ liệu; thêm phép đối chứng sau là rẻ.
  file: `tests/e2e-ban-dung/trang-cu.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (không ghim thông điệp): bản phá trình duyệt chỉ ghim dòng tổng kết tên việc, không ghim lý do đỏ**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng. Bằng chứng rằng bài kiểm trên trình duyệt bắt được lỗi yếu hơn mức nên có, vì nó có thể đỏ vì lý do khác.
  Căn cứ: Phần máy chủ đã được kiểm đúng lý do; siết thêm phần trình duyệt sau là rẻ và không đụng sản phẩm.
  file: `_acceptance/trang-cu-khong-ghi-nham/rang/pha.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm-tính-một-mình): «GET với dấu cũ vẫn đọc được» chỉ đo là không phải 401**
  Người dùng thấy gì: Người dùng không thấy gì khác. Bài kiểm chỉ cho biết lời đọc không bị chặn vì đổi phiên, chưa cho biết đọc ra đúng dữ liệu.
  Căn cứ: Lời đọc từ trang cũ đã được xếp ngoài phạm vi và hàng này không định đổi nó.
  file: `tests/db/trang-cu-cua-ghi.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): bài canh 401 «however it says so» bỏ lọt nhiều cách nói 401**
  Người dùng thấy gì: Một cửa thêm sau này tự từ chối vì lý do riêng bằng cách viết khác có thể lọt bài canh. Khi đó trang có thể hiểu nhầm và báo phiên đã đổi.
  Căn cứ: Không ghi nhầm hay lộ dữ liệu, chỉ có thể phiền người dùng một thông báo sai ở cửa tương lai; mở rộng bài canh sau là rẻ.
  file: `tests/cua-ghi-co-dau.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm-tính-một-mình): nhật ký «không có tên, số, sàn, dấu» không chứng minh đã thu được dòng nào**
  Người dùng thấy gì: Chưa thấy lời từ chối nào ghi tên hay số điện thoại ra nhật ký. Nhưng nếu sau này có, bài kiểm có thể không phát hiện.
  Căn cứ: Hiện đường từ chối không ghi gì nên không lộ dữ liệu; thêm phép đối chứng sau là rẻ.
  file: `tests/db/trang-cu-world.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): «mọi lời ghi mang dấu, viết kiểu nào cũng vậy» không có phép quét các đường gửi ngoài fetch**
  Người dùng thấy gì: Mọi lời ghi hiện có đều mang dấu. Nếu sau này thêm một đường gửi kiểu khác mà quên, trang cũ có thể lại ghi nhầm sàn mà bài kiểm không báo.
  Căn cứ: Không có lỗi ở bản này; phía máy chủ vẫn cho qua lời không dấu nên đáng ghi lại để xem khi thêm đường gửi mới.
  file: `tests/trang-cu-khung.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm-tính-một-mình): bộ đếm `mixed` chỉ được assert bằng 0, một nơi còn không thể khác 0**
  Người dùng thấy gì: Chưa có bằng chứng bài kiểm nhận ra được cảnh tên sàn mới đứng cạnh dữ liệu sàn cũ. Người dùng chưa gặp lỗi nào được ghi nhận từ chỗ này.
  Căn cứ: Phần dữ liệu mới hiện đúng vẫn được kiểm riêng; sửa phép đếm sau là rẻ và không đụng sản phẩm.
  file: `tests/e2e-ban-dung/trang-cu.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm-tính-một-mình): E14 chỉ đòi không có dòng «lệch:», chiều đỏ được khai nhưng không lệnh nào chạy**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng. Phép kiểm khuôn giao diện này báo đạt mà không chứng minh được nó đã đo khung chung.
  Căn cứ: Không đụng hành vi hay dữ liệu; khung chung đã được liệt kê theo khuôn ở nơi khác và siết phép kiểm sau là rẻ.
  file: `_acceptance/trang-cu-khong-ghi-nham/evals.yaml`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/13 lỗi rơi vào file không bộ đo nào phủ (_acceptance/trang-cu-khong-ghi-nham/evals.yaml) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
