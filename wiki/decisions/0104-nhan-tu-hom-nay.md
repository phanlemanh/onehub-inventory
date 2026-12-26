---
type: decision
title: Nhắn chủ nhà từ Hôm nay — tin nhớ nó hỏi về căn nào, dấu trên việc là một luật, và tin đầu tiên chỉ mở cho người đã là bạn
links:
  [
    wiki/decisions/0074-workspace-dua-vao-hang-va-lien-he.md,
    wiki/decisions/0101-hop-thu-zalo.md,
    wiki/decisions/0102-quan-he-zalo.md,
    wiki/decisions/0103-giao-va-quyen-hop-thu.md,
    wiki/entities/conversation.md,
    architecture/modules.yaml,
    design/patterns/trang-chu.md,
  ]
sources:
  [
    "_acceptance/nhan-chu-nha-tu-hom-nay/design.md",
    "_acceptance/nhan-chu-nha-tu-hom-nay/contract.md",
    "_acceptance/nhan-chu-nha-tu-hom-nay/decisions.jsonl (Hỏi-1 tới Hỏi-6, duyệt ở Cổng Phạm vi ngày 2026-12-24)",
    "docs/superpowers/plans/2026-12-24-nhan-chu-nha-tu-hom-nay.md",
    "user, 2026-12-25 20:47 («Cho cả ba»: hàm messaging_may_go_first, kể cả với khách mua)",
    "user, 2026-12-26 07:26 («ZL-5: cho»: hàm messaging_ask_refusal cho phần nối Zalo)",
    "user, 2026-12-26 18:22 («đồng ý theo khuyên»: hàm chỉ đọc messaging_stored)",
  ]
---

# 0104 Nhắn chủ nhà từ Hôm nay

## Status

Accepted, 2026-12-24. Chủ kho duyệt phạm vi và kế hoạch của hàng ZL-5 (`nhan-chu-nha-tu-hom-nay`) cùng ngày.

## Context

Hôm nay chỉ có một cách hỏi chủ nhà: gọi. Hộp thư đã gửi được tin, nhưng không biết tin nào hỏi về căn nào, nên người giữ căn phải tự nhớ
mình đã hỏi căn nào và ai đã trả lời. Mô-đun `workspace` khi ấy chưa đứng trên `messaging`.

## Decision

- **`workspace` đứng trên `messaging`,** một chiều. Hộp thư cần biết việc của Hôm nay thì đọc `todayQueue` ở `listings`, không hỏi `workspace`.
  Hồ sơ căn và hồ sơ liên hệ không biết `messaging`: «Mở Hộp thư» là một chỗ cắm do `src/app` đưa vào.
- **Tin nhớ căn nó hỏi,** bằng một cột của chính tin ấy, có thể trống. Không lập thực thể mới: ai đọc được tin thì đọc được cột, xoá dữ liệu
  cá nhân của liên hệ thì cột đi theo tin. Cột này khác căn của tấm thẻ căn được gửi kèm (hàng ZL-7): gửi thẻ không phải là đã hỏi giá.
- **Dấu trên việc là một luật, không phải một trạng thái lưu lại** (`markOf` ở `src/modules/messaging/ask.ts`). Nó đọc các tin đã hỏi về căn từ
  lúc lượt này bắt đầu (`roundStart` ở `src/modules/listings/today-queue.ts`): giá đặt, chủ nhà xác nhận, vào trạng thái, cuộc gọi có người
  nghe, lấy mốc muộn nhất. Ghi kết quả cuộc gọi là mở lượt mới, nên dấu tự hết. Câu trả lời đứng trên mọi lần hỏi, kể cả lần hỏi sau bị lỗi.
- **Nhắn không làm hàng tươi.** Hai số đầu trang chỉ đổi khi có kết quả ghi lại.
- **Tin đầu tiên mở đúng một chỗ:** lần tìm gần nhất báo là bạn với số Zalo hiện nay của sàn, số của chủ nhà chưa đổi từ lần ấy, và người bấm giữ
  căn của chủ nhà ấy. Cơ sở dữ liệu là nơi quyết; ngăn hỏi chính hàm sẽ nhận tin rồi mới vẽ ô viết.
- **Việc kế của Hộp thư có cửa riêng,** hỏi khi mở Hộp thư, khi quay lại thẻ và sau khi ghi cuộc gọi. Câu trả lời của cửa Hộp thư vì thế không bao
  giờ mang việc của ai, và Trưởng nhóm, Quản trị sàn hay người được giao không có gì để bị giấu.
  Cửa ấy nói thêm người hỏi có giữ căn nào có chủ nhà không: Đầu chủ không giữ căn nào thì không có nút «Lọc», còn người giữ căn mà hôm nay
  hết việc thì vẫn có.
- **Có được nhắn trước hay không là một câu hỏi của cơ sở dữ liệu,** `app.messaging_may_go_first` (079). Hàm chỉ trả có hay không. Phần nối Zalo cũng
  hỏi nó, nên khi Trưởng nhóm nhắn một khách mua thì phần ấy suy ra được người nhận là khách mua. Chủ kho cho phép ngày 25/12/2026, lúc 20:47:15 («Cho cả ba»).
- **Người bấm còn giữ căn được hỏi hay không cũng là một câu hỏi của cơ sở dữ liệu,** `app.messaging_ask_refusal` (078). Nó chạy với quyền đọc
  căn và chủ nhà, cấp riêng cho phần nối Zalo (`quy_hang_messaging`), và chỉ trả «đã sang người khác» hay không gì cả: không trả tên, số hay
  mã nào. Nhờ nó, tin hỏi về một căn vừa mất thì không đi. Chủ kho cho phép ngày 26/12/2026, lúc 07:26:46 («ZL-5: cho»), đúng hàm này.
- **Lần bấm gửi đã mất câu trả lời được đọc lại bằng một hàm chỉ đọc,** `app.messaging_stored` (079). Hàm chỉ trả mã lần bấm của chính người đang
  đăng nhập, ở sàn của họ; không trả chữ nào của tin, không gửi và không đổi gì. Không đi nhờ cửa đặt việc, vì màn đọc lại theo đồng hồ, mà lượt đọc
  không được chạm lệnh gửi (SP-3). Chủ kho cho phép ngày 26/12/2026, lúc 18:22:57 («đồng ý theo khuyên»), đúng hàm này.

## Consequences

- Zalo không cho biết một câu trả lời nói về căn nào. Hai căn cùng hỏi một chủ nhà thì cả hai cùng hiện câu ấy, và ngăn nói rõ điều đó.
- Zalo không báo khi chủ nhà nhận lời mời hay huỷ kết bạn. Người giữ căn phải bấm «Tìm trên Zalo», mỗi lần một lượt trong 100 lượt một ngày.
- Bảng căn chưa có loại giao dịch, nên câu điền sẵn trên bản chạy luôn là câu của căn bán. Câu của căn cho thuê chỉ có bài kiểm ở lớp luật giữ.

## Alternatives

- **Một nút «Hỏi chủ nhà» mở ngăn hai thẻ.** Trên điện thoại gọi mất thêm một chạm, mà gọi một chạm là lời hứa của hàng 14. Chủ kho chọn hai nút.
- **Lưu dấu thành một cột trạng thái của căn.** Phải sửa ở mọi chỗ đổi giá, đổi trạng thái, ghi cuộc gọi; quên một chỗ là dấu cũ còn lại. Bỏ.
- **Cho nhắn người chưa là bạn.** Số của sàn dễ bị Zalo hạn chế. Bỏ.
