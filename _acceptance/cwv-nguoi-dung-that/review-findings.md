# Review findings — cwv-nguoi-dung-that (round 1)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E4 expects a failure message the script never prints**
  Người dùng thấy gì: Người dùng không thấy gì khác đi: sổ ghi chép nghiệm thu chỉ ghi sai câu báo lỗi của bản thử hỏng. Việc cách ly giữa các sàn vẫn được kiểm đúng.
  Căn cứ: Chỉ lệch chữ trong tài liệu nghiệm thu, không ảnh hưởng dữ liệu hay người dùng, và sửa lại sau rất rẻ.
  file: `_acceptance/cwv-nguoi-dung-that/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Another row's frozen-test guard was loosened so this branch can add lines**
  Người dùng thấy gì: Một phép kiểm của hàng khác nay chỉ chặn việc xoá hay sửa bài cũ chứ không chặn việc thêm dòng mới. Người dùng không thấy khác biệt, nhưng người quyết nên xác nhận việc nới này.
  Căn cứ: Không ảnh hưởng dữ liệu hay người dùng; chỉ là câu hỏi quản trị cần một người xác nhận ở bản gộp.
  file: `_acceptance/so-do-bo-nguoi-da-khoa/rang/chay.sh`
  severity: low
  Đề xuất: known-limits

- **The isolation check's failure message in evals.yaml does not match what the script and SQL case print**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng: chỉ là câu báo lỗi ghi trong sổ nghiệm thu khác với câu phép kiểm thật in ra.
  Căn cứ: Lệch chữ thuần tài liệu, không mất hay lộ dữ liệu, sửa sau rất rẻ.
  file: `_acceptance/cwv-nguoi-dung-that/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Shape 4 (negative assertion with no positive control): 'a send that throws throws nothing back' can never fail**
  Người dùng thấy gì: Một bài kiểm nhỏ về việc gửi số đo hỏng không thể đỏ, nên nếu sau này việc gửi làm hỏng trang thì bài này không báo. Hiện người dùng vẫn không thấy lỗi.
  Căn cứ: Hậu quả nhẹ vì chỉ là gửi số đo nền, người dùng không mất dữ liệu; nhưng lưới an toàn yếu đi nên nên ghi lại.
  file: `src/modules/metrics/ui/web-vitals-reporter.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 (negative assertion with no positive control): the AC-5 'cửa trả 500' and 'mạng đứt' branches never confirm a send actually failed**
  Người dùng thấy gì: Bài kiểm với trường hợp máy chủ trả lỗi hay mạng đứt có thể xanh mà thật ra chưa hề có lần gửi nào. Người dùng vẫn không thấy gì lạ, nhưng bằng chứng nghiệm thu yếu hơn vẻ ngoài.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu, chỉ làm bằng chứng nghiệm thu kém chắc; bổ sung sau không đắt.
  file: `tests/e2e-db/cwv-nguoi-dung-that.spec.ts`
  severity: medium
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 3/5 lỗi rơi vào file không bộ đo nào phủ (_acceptance/cwv-nguoi-dung-that/evals.yaml, _acceptance/so-do-bo-nguoi-da-khoa/rang/chay.sh) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
