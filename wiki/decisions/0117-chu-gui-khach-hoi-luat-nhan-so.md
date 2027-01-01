---
type: decision
title: Chữ dựng cho khách hỏi luật nhận số của mô-đun nạp tệp, và bỏ cả ô có số
links:
  [
    wiki/decisions/0107-tra-loi-thanh-ket-qua-goi.md,
    wiki/entities/unit.md,
    src/modules/sharing/contact-check.ts,
    src/modules/sharing/public-unit.ts,
    architecture/modules.yaml,
  ]
sources: ["_acceptance/chep-1-o-gui-khach/contract.md"]
---

# 0117 Chữ dựng cho khách hỏi luật nhận số của mô-đun nạp tệp, và bỏ cả ô có số

## Status

Accepted, 2027-01-01, trong hàng `chep-1-o-gui-khach`. Chủ kho duyệt phạm vi, kế hoạch và câu báo lúc 7:17
cùng ngày. Trang duyệt ấy không nhắc phụ thuộc `sharing → imports`; chủ kho được hỏi riêng và cho phụ thuộc này lúc 8:28. Có hiệu lực
khi hàng ấy vào nhánh chính.

## Context

Ô Toà và tên dự án là chữ tự do, nên có thể mang số điện thoại hay email. Chữ gửi khách lấy nguyên hai ô ấy. Diện tích và phòng
ngủ là số, nhưng một số điện thoại gõ nhầm ô vẫn lưu được.

Sản phẩm đã có một luật nhận số, `redactText` của mô-đun `imports`. `messaging` cũng gọi luật ấy (0107). Một dấu băm canh hai tệp của
luật: sửa một byte thì lượt đo bộ đọc câu trả lời ngày 29/12/2026, chạy trên Claude thật, hết hiệu lực.

## Decision

- Chặn ở một chỗ, `publicParts` của `src/modules/sharing/public-unit.ts`, nơi mọi chữ cho khách đi qua.
- Ô có số điện thoại, dãy từ 9 chữ số hay email thì bỏ cả ô, không cắt riêng số, vì tên người hay đứng cạnh số. Người gửi được báo
  tên ô, không kèm chữ trong ô. Căn vẫn gửi được: chưa màn nào sửa được ô Toà đã lưu, nên chặn cả căn là hết đường gửi.
- `sharing` phụ thuộc `imports` và hỏi luật qua cửa công khai. `imports` không biết `sharing`, nên không có vòng.
- Phụ thuộc mới này là đổi thiết kế mô-đun. Ba lối khác đã xét: chép luật sang `sharing` thì có hai bản phải giữ khớp; dời luật xuống
  `src/lib` thì đổi byte của tệp đang có dấu băm canh; để màn tự hỏi rồi đưa kết quả vào thì mỗi đường ra khách phải nhớ hỏi.
- Chỉ `contact-check.ts` được hỏi luật, và hỏi bằng chữ thường. Luật che tên viết hoa ở bước cuối; tên dính liền số thì bước ấy nuốt
  mất dấu của số. Chữ thường không có tên nào để che, và «Hồ Gươm Plaza» không bị coi là tên người.
- Giá không xét: giá có 9 chữ số là bình thường.
- Mọi đường ra khách hỏi chung một cửa, `customerCopies`: chép và chia sẻ, tin nhiều căn, thẻ căn trong Hộp thư. Cửa ấy đưa kèm tên ô bị
  bỏ, không kèm chữ trong ô. Bài kiểm giữ danh sách các chỗ hỏi; đường mới đi vòng thì đỏ và bị gọi tên.

## Consequences

- Ô soạn tin trong trình duyệt nặng thêm phần mã của luật, khoảng 8 KB nén, đo bằng esbuild.
- Trường tự do mới đưa vào danh sách công khai thì phải khai cách xét ở `CARRIES`.
- Tên có dãy từ 9 chữ số liền bị bỏ nhầm. Tên người đứng một mình thì không bị nhận ra.
- Nên dời luật xuống `src/lib` khi lượt đo bộ đọc câu trả lời đằng nào cũng phải chạy lại. Trước đó thì không.
