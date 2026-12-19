# Review findings — nap-tep-ai-siet-bai-canh (round 1)

## Trong hợp đồng

- **Hình dạng 5 — tuyên quét LỚP «mọi kính ngữ» nhưng ma trận E3 bỏ sót 5/18 kính ngữ mà luật che có** — `_acceptance/nap-tep-ai-siet-bai-canh/rang/ban-chep-truoc.ts:34` · medium · AC: AC-3
  E3 (evals.yaml) hứa: «245 tên người của bộ thử và mọi tên riêng trùng một từ của từ điển tiêu đề, đứng sau MỌI kính ngữ, đặt vào cả tên cột lẫn ô ... vẫn bị che như trước — mỗi phần tử một assert». Luật che có 18 kính ngữ (redact.ts:61-66: 13 từ tiếng Việt + "mr","ms","mrs" + SHORT_HONORIFICS "a.","c."), và ngoại lệ mới `plainAfterHonorific` chạy trên AFTER_HONORIFIC, nên áp cho cả 18. Thế nhưng ma trận dùng `HONORIFICS` 13 từ của tests/support/name-forms.ts ở cả hai chỗ: (1) typedFormsOf trong ban-chep-truoc.ts:34-40 (`...HONORIFICS.flatMap(...)`), nên các bản chép ten-nguoi-truoc-sua*.json không có ca nào «Mr Nam», «MRS ĐÔNG», «a. Nam», «c. Đông» (grep trong hai tệp không ra kết quả); (2) bài «(b5) masks a name that is also a word of the header dictionaries, after every honorific, in a cell» (tests/nap-tep-ai-cho-qua.test.ts) cũng chỉ lặp `HONORIFICS.flatMap(h => [h, Capitalised h])`, không có dạng hoa cả. Cùng thay đổi này lại khai `HONORIFICS_ALL` (tests/support/siet-bai.ts:22, «Every honorific a sheet puts before a name», 18 phần tử) và dùng nó cho E1, nên ma trận viết trước của E3 hẹp hơn chính lớp mà bộ đo tự khai. Vì vậy ngoại lệ kính ngữ lọt vào ô, hay một tên trong từ điển bị mở sau «mr»/«ms»/«mrs»/«a.»/«c.», sẽ không làm đỏ phép đo nào của E3. Số ca chỉ được chặn bằng sàn lỏng `Object.keys(cases).length > 245 * 13`, không bằng kích thước đủ của ma trận.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The `paths:` lists in evals.yaml leave out files the measures now read, so a fix round could carry an eval forward without re-running it**
  Người dùng thấy gì: Sau này, nếu ai đó sửa một nhãn hay một tệp mà vài phép đo đọc tới, hệ thống có thể coi phép đo đó vẫn xanh và không chạy lại. Khi đó một lỗi che dữ liệu hay lỗi hoàn tác có thể lọt qua mà không bị phát hiện.
  Căn cứ: Không làm sai gì cho người dùng ngay hôm nay và không lộ dữ liệu. Rủi ro chỉ xuất hiện ở một lần sửa sau này, nên có thể ghi lại và bổ sung danh sách tệp khi sửa tiếp, chi phí thấp.
  file: `_acceptance/nap-tep-ai-siet-bai-canh/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — assertion âm tính đứng một mình: «no plain header word is a given name or a surname»**
  Người dùng thấy gì: Một bài kiểm có thể xanh mà thực ra không đo gì nếu danh sách tên của nó bị rỗng. Khi đó tên riêng lẫn vào từ điển tiêu đề có thể không bị phát hiện, và sau này tên người có thể bị gửi đi nguyên chữ.
  Căn cứ: Mức nhẹ: các bài che tên khác vẫn giữ phần lớn rủi ro, và lỗi chỉ hiện khi danh sách bị đổi sai. Thêm một ca đối chứng sau này rẻ và không cần sửa ngay.
  file: `tests/nap-tep-ai-cho-qua.test.ts`
  severity: low
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
