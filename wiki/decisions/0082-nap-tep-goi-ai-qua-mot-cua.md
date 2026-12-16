---
type: decision
title: Nạp tệp gọi AI qua một cửa để đề xuất nghĩa cột
links:
  [
    wiki/decisions/0055-mo-dun-nhap-tep-dua-vao-bon-mo-dun.md,
    wiki/entities/import-template.md,
    src/modules/imports/suggest.ts,
    src/modules/imports/guess.ts,
    src/modules/imports/redact.ts,
    src/modules/imports/send-rule.ts,
    src/ai/column-meaning.ts,
    tests/db/nhap-excel.db.test.ts,
    tests/nap-tep-ai-ro-ri.test.ts,
  ]
sources:
  [
    "_acceptance/nap-tep-ai-de-xuat/contract.md",
    "docs/superpowers/specs/2026-12-14-nap-tep-ai-de-xuat-design.md",
    "_acceptance/nap-tep-ai-de-xuat/decisions.jsonl",
    "user, 2026-12-14 (Cổng Phạm vi của hàng NT-E «sửa» rồi «duyệt»; Gate 1.5 «Duyệt kế hoạch»)",
    "user, 2026-12-16 (Cổng Phạm vi trình lại với lối «chỉ gửi thứ đã biết»: «Duyệt»)",
    "user, 2026-12-16 (câu hỏi về năm cột ba tầng trao nhầm: «Sửa ba tầng trước»)",
  ]
---

# 0082 Nạp tệp gọi AI qua một cửa để đề xuất nghĩa cột

## Status

Accepted, 2026-12-14. Chủ kho duyệt hợp đồng hàng NT-E `nap-tep-ai-de-xuat` ở Cổng Phạm vi và kế hoạch thi công ở Gate
1.5. Trang này thay câu «Không có lời gọi AI trên đường nhập» của
[0055](0055-mo-dun-nhap-tep-dua-vao-bon-mo-dun.md); luật «không AI» trong hồ sơ đã ký của hàng 11
(`_acceptance/nhap-excel/`) giữ nguyên làm sử liệu và nay được hàng NT-E thay.

## Context

Bước Ghép cột đoán nghĩa cột bằng ba tầng: mẫu nhập, từ điển tên cột, đọc giá trị. Tệp lạ (tên viết tắt, tiếng Anh, tên
rỗng) vẫn để lại nhiều cột người phải tự đoán, và nạp tệp là nút thắt của mọi việc sau nó. Quyết định G-0912-37 (09/12)
đưa AI vào MVP với điều kiện: người luôn bấm, dữ liệu người không rời máy, AI hỏng thì sản phẩm chạy như cũ.

## Decision

- Chỉ cột mà ba tầng để ngỏ được gửi (hoà hai trường, tên gần một trường, máy chưa biết, trường riêng đã ngừng, sắp thành
  trường riêng, phần đầu mã căn, vượt trần). Mỗi tệp một lời gọi, khi bước Ghép cột mở lần đầu với một cột như thế.
- Lời gửi chỉ mang tên cột, kết cục và kiểu dữ liệu ba tầng đã đoán, và tối đa tám giá trị khác nhau mỗi cột, mỗi giá trị
  cắt ở 60 ký tự. Một ô đi nguyên chữ chỉ khi cả ô là thứ đã biết: số kèm đơn vị, ngày, mã, trọn một cụm của từ điển giá
  trị có nguồn trong kho, hay từ chỉ trường kèm số; ô chỉ có số điện thoại, số tài khoản, thư thành dấu che; mọi ô khác
  là «[chữ]» (`src/modules/imports/send-rule.ts`). Tên cột trùng tên trường chuẩn thì gửi nguyên, tên khác qua luật che
  `src/modules/imports/redact.ts`. Cột nói về người hay cách liên lạc chỉ gửi tên cột.
- Không chắc tệp có dòng tiêu đề thì không gọi: dòng dữ liệu đầu tiên sẽ rời máy như tên cột.
- Lời dặn hệ thống là chữ cố định, nói nghĩa từng trường chuẩn (`src/modules/imports/field-meanings.ts`).
- Một cửa: trong `imports` và các route của nó, chỉ `src/modules/imports/suggest.ts` nhập `src/ai`, và chỉ qua
  `src/ai/column-meaning.ts` cùng lớp `llm`. Cửa `POST /api/v1/imports/suggest` dùng hành động quyền của nạp tệp, đọc cột
  và lớp riêng trong giao dịch của sàn, đóng giao dịch rồi mới gọi Claude.
- Đầu ra qua rào: trường chuẩn trong danh sách đóng trừ mã căn, không trùng cột khác; trường riêng qua `checkFieldDraft`
  (năm kiểu, 30 lựa chọn, trần 20 trường, tên trùng); hai đề xuất không cùng một trường; lý do phải có chữ, được che và
  cắt ở 160 ký tự vì màn vẽ nó; đề xuất trùng kết cục ba tầng không hiện. Cột tên «dãy» không bao giờ được đề xuất là
  toà: cột ấy vẫn là trường riêng của sàn, theo câu trả lời Hỏi-2 của chủ kho ở `nap-tep-ghep-cot-theo-chuan`. Trên màn, đề xuất trỏ trường mà cột khác đã
  nhận sau khi đề xuất tới thì ẩn.
- Lựa chọn của một trường «Chọn một» lấy từ mọi giá trị khác nhau của cả cột trong tệp, không lấy từ câu trả lời của AI,
  vì AI chỉ thấy tối đa tám ví dụ đã che. Đề xuất bị bỏ, cột giữ kết cục của ba tầng, khi: cột không có giá trị nào hay
  có quá 30 giá trị; giá trị không lặp lại trung bình từ hai lần, đúng điều kiện ba tầng dùng khi không có AI; tên cột về
  người; luật che phải che một giá trị; tên trường mang dấu che hay ký tự điều khiển; hoặc cửa nạp tệp sẽ từ chối khi
  người bấm «Đúng», như giá trị dài quá 40 ký tự (rào và cửa đọc cùng một khuôn, `src/modules/imports/target-schema.ts`).
  Điều kiện lặp lại giữ cho ghi chú tự do, có thể nhắc tên người viết thường mà luật che không thấy, không thành danh sách
  cả sàn đọc được.
- Giới hạn của điều trên: cột tên đường, quận hay thành phố trùng họ người («Lê Lợi», «Hoàng Mai») bị luật che coi là
  tên người, nên không có đề xuất «Chọn một»; tệp ít dòng, giá trị chưa kịp lặp, cũng vậy. Cột vẫn vào đủ giá trị.
- Từ chối, lỗi, quá 20 giây, sai khuôn hay máy chủ không có khoá: cửa trả danh sách rỗng, màn không báo gì. Mỗi lời gọi
  ghi đúng một dòng nhật ký gồm kết cục, số cột, số token và thời gian, không chữ nào của tệp.
- Tầng đọc giá trị chỉ tự gọi một cột số có tên là giá hay diện tích khi mọi từ của tên đều đã biết
  (`src/modules/imports/guess.ts`); còn lại là câu hỏi hay trường riêng. Trường bị giữ nhầm làm rào bỏ mất đề xuất đúng của
  AI.
- Người bấm «Đúng» thì đề xuất thành lựa chọn của người, và mẫu nhập học nó như mọi lựa chọn.

Lối đã bỏ: đoán trong ô chữ nào là tên người rồi che (tám lượt chấm, lượt nào cũng sót một dạng mới; chủ kho duyệt lối
«chỉ gửi thứ đã biết» ngày 16/12/2026); gửi cả bảng cho AI (lộ dữ liệu người, tốn token, và ba tầng đã chắc phần lớn cột); để AI tự áp mà không cần
người bấm (trái bất biến «người luôn bấm»); một bước xin đồng ý hay cảnh báo trước khi gửi (chủ kho bỏ ở Cổng Phạm vi).

## Consequences

- Bài «một cửa» trong `tests/db/nhap-excel.db.test.ts` thay bài «không bao giờ chạm `src/ai`»: một tệp thứ hai nhập lớp
  `llm` làm `make check` đỏ với thông điệp `second door: <tệp>`.
- `tests/nap-tep-ai-ro-ri.test.ts` dựng lời gửi từ mọi tệp thử và tệp mẫu của nạp tệp, rồi tìm mọi chuỗi dữ liệu người đã
  gieo trong `evals/nap-tep-ai/gieo.json`.
- `make eval` thêm phần nạp tệp (`evals/nap-tep-ai/run.ts`) trên bộ tệp thử bẩn, có đáp án viết tay và ngưỡng chủ kho ký.
- Giới hạn đã khai ở AC-2 của hợp đồng: tên người gõ trong tên cột mà không đứng ngay sau xưng hô hay họ, cột chỉ gồm từ
  hướng, tên trùng đúng một cụm của từ điển. Thêm một từ vào từ điển là cho từ ấy rời máy, nên mỗi từ phải có nguồn.
- Giới hạn chủ kho nhận ngày 16/12/2026 («Nhận ở bản này», sổ của hồ sơ, dòng 121): hai dạng số điện thoại hay số tài khoản
  còn tới AI, và đã gửi thì không thu hồi được. Một là viết trong tên cột bằng chữ hay bằng chữ cái giả số
  («Gọi 09O0 000 001»); hai là tách qua nhiều cột hay nhiều dòng (mỗi mảnh từ tám chữ số trở xuống). 55 tệp thử, 636 cột:
  không cột nào có; chưa đo trên tệp thật của sàn.
- AI không còn thấy chữ tự do trong ô. Hai lượt đo thật ngày 16/12/2026 trên 44 tệp: 85% cột đọc đúng, 3% đoán sai.
- Chưa có: giới hạn số lần gọi theo người hay theo sàn ở máy chủ (màn chỉ hỏi một lần mỗi tệp), và trần số cột gửi
  trong một lời gọi. Hàng NT-K (PR #323) làm hai việc này; chủ kho chốt phải xong trước khi bật cho công ty khách thật.
- Chỗ cho câu trả lời tăng theo số cột hỏi, từ 2048 tới 8192 token. Tệp có hơn khoảng 46 cột để ngỏ chạm hạn 20 giây
  trước, nên không có đề xuất dù lời gọi đã tốn tiền; trần số cột của hàng NT-K đóng chỗ này.
- Biến `NAP_TEP_AI_GIA` (đường tới một tệp đề xuất giả) chỉ được đọc ngoài production, cho bài kiểm màn trên bản chạy thật.
