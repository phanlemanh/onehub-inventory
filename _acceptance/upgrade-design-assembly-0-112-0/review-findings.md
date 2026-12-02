## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Lời duyệt Cổng 1 ghi cho hồ sơ 0-112-0, trong khi lệnh chủ kho gõ là cho upgrade-design-assembly-0-111-0**
  Người dùng thấy gì: Chữ ký của chủ kho đang đứng tên bản nâng 0.112.0, trong khi anh gõ duyệt cho bản 0.111.0. Phạm vi hai bản khác nhau, nên cần anh xác nhận lại đúng bản.
  Căn cứ: Không mất dữ liệu và sản phẩm chạy như cũ, nhưng chữ ký sai tên là vấn đề trách nhiệm; anh chỉ cần duyệt lại một chạm, rất rẻ.
  file: `_acceptance/upgrade-design-assembly-0-112-0/decisions.jsonl`
  severity: high
  Đề xuất: known-limits

- **Context của contract chép sai: commit fc6edda3 bị ghi là bản 0.112.0**
  Người dùng thấy gì: Hồ sơ kể sai lịch sử hai bước nâng, nên người đọc sau có thể hiểu nhầm bước nào đưa lên bản nào. Người dùng sản phẩm không bị ảnh hưởng.
  Căn cứ: Chỉ là chữ chép sai trong tài liệu, không ảnh hưởng chạy thật; sửa lại sau rất rẻ.
  file: `_acceptance/upgrade-design-assembly-0-112-0/contract.md`
  severity: medium
  Đề xuất: known-limits

- **Design doc tự mâu thuẫn: nói 0.109.0 và 0.112.0 cùng cây 6baeb3b8, không tệp công cụ nào đổi**
  Người dùng thấy gì: Tài liệu thiết kế nói công cụ không đổi trong khi thực tế có một tệp đổi, nên người đọc có thể hiểu sai phạm vi bản nâng.
  Căn cứ: Chỉ gây hiểu nhầm khi đọc tài liệu, không ảnh hưởng người dùng; sửa một câu là xong.
  file: `docs/superpowers/specs/2026-12-02-upgrade-design-assembly-0-112-0-design.md`
  severity: medium
  Đề xuất: known-limits

- **Thẻ Cổng Phạm vi đánh số Hỏi-1/Hỏi-2 ngược giữa các khối**
  Người dùng thấy gì: Trên thẻ duyệt, hai câu hỏi bị đánh số ngược giữa các khối, nên chủ kho có thể trả lời nhầm câu khi viết «sửa: Hỏi-1 = ...».
  Căn cứ: Cổng này đã qua; nhầm số chỉ gây khó đọc, không mất gì và dễ hỏi lại.
  file: `_acceptance/upgrade-design-assembly-0-112-0/card-plain.json`
  severity: medium
  Đề xuất: known-limits

- **Dòng gate1 chờ người trỏ vào quyết định đã bị thay, quyết định mới d-13 không có dòng gate1**
  Người dùng thấy gì: Sổ ghi vết cho thấy chủ kho quyết dựa trên một lý do cũ đã bị thay, nên dấu vết duyệt không khớp hoàn toàn với điều anh được trình.
  Căn cứ: Chỉ ảnh hưởng tính đối chiếu của sổ, không ảnh hưởng người dùng; ghi lại là đủ.
  file: `_acceptance/upgrade-design-assembly-0-112-0/decisions.jsonl`
  severity: medium
  Đề xuất: known-limits

- **Phép đo bỏ lại bản sao tạm khi đỏ, vì process.exit chạy trong try/finally**
  Người dùng thấy gì: Mỗi lượt chấm ca đỏ để lại vài bản sao tạm trên máy người chấm, chiếm dần chỗ trống. Không ảnh hưởng người dùng sản phẩm.
  Căn cứ: Chỉ tốn ổ đĩa máy chấm, xoá tay được bất cứ lúc nào, nên không đáng mở việc sửa.
  file: `_acceptance/upgrade-design-assembly-0-112-0/rang/do.mjs`
  severity: low
  Đề xuất: wont-fix

- **Design doc says the tool did not change, but the branch changes waiting.mjs**
  Người dùng thấy gì: Tài liệu thiết kế nói công cụ giữ nguyên byte trong khi một tệp đã đổi, nên người đọc có thể hiểu sai phạm vi bản nâng.
  Căn cứ: Chỉ gây hiểu nhầm khi đọc tài liệu, không ảnh hưởng người dùng; sửa một câu là xong.
  file: `docs/superpowers/specs/2026-12-02-upgrade-design-assembly-0-112-0-design.md`
  severity: medium
  Đề xuất: known-limits

- **Contract context gives the wrong version for commit fc6edda3**
  Người dùng thấy gì: Hồ sơ đã duyệt ghi sai bản nguồn của bước nâng đầu, nên đoạn mô tả tự mâu thuẫn. Sản phẩm chạy không đổi.
  Căn cứ: Chỉ là chữ chép sai trong hồ sơ, không mất dữ liệu; sửa sau rất rẻ.
  file: `_acceptance/upgrade-design-assembly-0-112-0/contract.md`
  severity: medium
  Đề xuất: known-limits

- **Red paths call process.exit inside try/finally, so the temporary clones are never removed**
  Người dùng thấy gì: Các lượt chấm ca đỏ để lại bản sao tạm trên máy chấm mà không báo. Người dùng sản phẩm không thấy gì.
  Căn cứ: Chỉ tốn ổ đĩa máy chấm và xoá tay được; chi phí sửa lớn hơn hậu quả.
  file: `_acceptance/upgrade-design-assembly-0-112-0/rang/do.mjs`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 4 (đỏ đứng một mình, thông điệp không ghim): ca đỏ của phép đo cổng chỉ khớp câu báo lỗi chung «did not say»**
  Người dùng thấy gì: Ca thử lỗi của cổng chỉ nhận câu báo chung, nên có thể vẫn đỏ vì một lý do khác. Bản nâng này vẫn chạy đúng.
  Căn cứ: Không ảnh hưởng người dùng sản phẩm, chỉ làm phép chấm kém chặt; ghi lại rồi siết ở lần sau là đủ.
  file: `_acceptance/upgrade-design-assembly-0-112-0/rang/two-way.mjs`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
