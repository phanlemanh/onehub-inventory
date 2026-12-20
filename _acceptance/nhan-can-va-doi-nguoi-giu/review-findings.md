# Review findings — nhan-can-va-doi-nguoi-giu (round 5)

## Trong hợp đồng

(không có finding nào map được vào AC)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E15 is pinned to a base commit that only a side branch keeps alive**
  Người dùng thấy gì: Tính năng nhận căn và đổi người giữ vẫn chạy đúng với người dùng. Chỉ có điều sau khi gộp và xoá nhánh phụ, người kiểm có thể không chạy lại được bài kiểm E15 từ hồ sơ nghiệm thu.
  Căn cứ: Người dùng không bị ảnh hưởng và không mất dữ liệu; chỉ việc chạy lại một bài kiểm cũ có thể hỏng, nên ghi lại là một hạn chế đã biết thì rẻ hơn nhiều so với sửa.
  file: `_acceptance/nhan-can-va-doi-nguoi-giu/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): bộ đếm ca mới của dem-ca.mjs không có đối chứng dương nào chạy kèm**
  Người dùng thấy gì: Người dùng không thấy khác biệt nào ở màn hình hay dữ liệu. Rủi ro là về sau công cụ đếm ca kiểm có thể báo xanh nhầm mà không ai hay biết.
  Căn cứ: Không ảnh hưởng người dùng và không mất dữ liệu; lần thử ngược đã làm tay một lần trên bản chạy thật, nên chỉ cần ghi lại hạn chế và để dành cho một việc riêng nếu cần.
  file: `_acceptance/nhan-can-va-doi-nguoi-giu/rang/dem-ca.mjs`
  severity: low
  Đề xuất: known-limits

- **sameKeeper sentence hard-codes the KeepingNow label word instead of reading label() (r4)**
  Người dùng thấy gì: Nếu một công ty đổi chữ «Đang giữ» thành chữ khác, câu báo lỗi khi chọn trùng người giữ vẫn dùng chữ cũ, nên trong cùng một hộp có hai cách gọi.
  Căn cứ: Hậu quả nhẹ: chỉ lệch chữ khi công ty tự đổi tên nhãn, không mất hay lộ dữ liệu, và việc đổi người giữ vẫn đúng.
  file: `src/modules/listings/ui/record-parts/keeper-copy.ts`
  severity: low
  Đề xuất: known-limits

- **E4's grep filter also matches 'nhan-can-tren-man', so the zero-case guard can pass even if the 'nhan-can-tre' case is gone (r4 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm tra việc nhận căn đến sau có thể vẫn báo xanh dù ca riêng của nó đã bị xoá hay đổi tên, nên một lỗi sau này ở đó có thể không bị phát hiện.
  Căn cứ: Không ảnh hưởng người dùng hôm nay vì ca vẫn đang có và chạy; rủi ro chỉ là bỏ sót lỗi về sau, sửa rẻ nhưng không gấp.
  file: `_acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3: bộ chặn không-ca của E4 chỉ kiểm chuỗi con, nên 'nhan-can-tre' được tính là có nhờ ca 'nhan-can-tren-man' (r4 · tệp đã đổi)**
  Người dùng thấy gì: Công cụ đếm ca có thể coi một ca đã mất là vẫn còn, nên người nhận căn đến sau được báo ai đã nhận có thể không còn được kiểm mà không ai biết.
  Căn cứ: Hiện chưa có ca nào mất nên người dùng chưa gặp gì; chỉ là lưới an toàn của kiểm thử yếu hơn dự định, và sửa chung với điểm trước.
  file: `_acceptance/nhan-can-va-doi-nguoi-giu/rang/dem-ca.mjs`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 3: E11 hứa câu trên màn khớp bảng trạng thái của thiết kế, nhưng bên chấm lấy chính KEEPER_COPY mà bên vẽ dùng (r4)**
  Người dùng thấy gì: Các câu báo trên màn có thể lệch với bảng trạng thái trong thiết kế mà bài kiểm tra vẫn xanh, nên người dùng có thể thấy câu khác với câu đã duyệt.
  Căn cứ: Hậu quả chỉ là chữ lệch nhẹ, không mất dữ liệu, người dùng vẫn hiểu việc đã xảy ra; sửa tương đối rẻ nhưng chưa có bằng chứng câu nào đang sai.
  file: `tests/e2e/nhan-can-doi-nguoi-giu.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4: bộ dò 'spills' chỉ bị đòi trả mảng rỗng, không có đối chứng dương rằng nó bắt được chữ tràn hay từ vỡ dòng (r4)**
  Người dùng thấy gì: Bộ kiểm tra chữ tràn hay vỡ dòng có thể bỏ sót lỗi, nên trên một số khổ màn người dùng có thể thấy chữ bị tràn hoặc ngắt giữa từ mà không bị báo.
  Căn cứ: Lỗi nếu có chỉ là xấu giao diện, không mất dữ liệu, người dùng vẫn thao tác được; có ảnh chụp người nhìn bổ sung nên rủi ro thấp.
  file: `tests/e2e/nhan-can-doi-nguoi-giu.spec.ts`
  severity: medium
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

⚠ Cụm ngoài vùng phủ: 2/2 lỗi rơi vào file không bộ đo nào phủ (_acceptance/nhan-can-va-doi-nguoi-giu/evals.yaml, _acceptance/nhan-can-va-doi-nguoi-giu/rang/dem-ca.mjs) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
