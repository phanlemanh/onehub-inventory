# Review findings: nhan-chu-nha-tu-hom-nay (round 1)

## Trong hợp đồng

- **«Gửi lại» in the inbox sends a question about a removed unit as a plain message, skipping the unit check** — `src/modules/messaging/conversation-store.ts:82` · medium · AC: AC-7
  `entryViews` attaches `ask` only when `readHolders` returns the unit: `if (view.kind !== "out" || !unit) return view`. `readHolders` selects from `listings` under row level security, and the restrictive policy `listings_read_not_removed` (migration 044) hides removed units. For a question about a unit removed with `app.remove_listing`, `row.listing` is set but `unit` is undefined, so the fact that the message asks about a unit is dropped silently.  What follows: - entry.tsx finds no `entry.ask`, so it shows «Gửi lại» instead of the «not yours to send again» line. - conversation-pane.tsx computes `asked = entry.ask !== undefined`, which is false, so use-inbox.ts posts without `again`. - `messaging_place_task` then has `v_listing` null and never calls `messaging_ask_refusal`.  Scenario: a question about unit C ends as not-sent or unclear, then C is removed. Someone who can still send in that conversation (the agent keeps another unit of the same owner, or a team lead) presses «Gửi lại». The owner receives a question about a unit the brokerage has removed, stored with `listing_id` null. Asking about the same removed unit through `listingId` is refused with `unit-moved` (tests/db/nhan-chu-nha.db.test.ts, «removed unit accepted»), so the resend path bypasses that rule. When `row.listing` is set but the unit cannot be read, the view should still mark the message as a question that cannot be sent again, or the client should always send `again`.  Found by reading the code; not run.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Luật mới «ai được nhắn trước» có trong mã nhưng không có trong ontology/**
  Người dùng thấy gì: Người dùng không thấy gì khác. Người hay tác tử làm việc sau này tra mô hình nghiệp vụ sẽ không thấy luật ai được nhắn trước cho chủ nhà, và có thể làm sai luật ấy ở hàng sau.
  Căn cứ: Không lộ hay mất dữ liệu và luật đã được ghi ở trang quyết định; bổ sung sau thì rẻ, nhưng cần ghi lại để khỏi quên vì đây là luật về việc chủ động nhắn ra ngoài.
  file: `ontology/entities/ConversationEntry.yaml`
  severity: medium
  Đề xuất: known-limits

- **Hai khối JSDoc chồng nhau trên InboxFeed.write, khối đầu là bản cũ còn sót**
  Người dùng thấy gì: Người dùng không gặp gì. Chỉ người sửa mã sau này có thể không thấy một lời dặn về việc một lần bấm chỉ ra một tin.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu, không đáng mở riêng một việc.
  file: `src/modules/messaging/ui/inbox/use-inbox.ts`
  severity: low
  Đề xuất: wont-fix

- **Undoing an import fails entirely once an owner was asked about one of its untouched units**
  Người dùng thấy gì: Sau khi đã hỏi chủ nhà về dù chỉ một căn vừa nhập từ tệp, bấm hoàn tác lần nhập ấy sẽ hỏng cả lần và không nói lý do.
  Căn cứ: Hậu quả nặng: cả lô nhập sai không gỡ được và tải lại hay thử lại không giúp, nên đáng làm thành một việc riêng có phép đo, trong đó quyết căn đã hỏi thì giữ hay gỡ.
  file: `db/migrations/078_tin_hoi_ve_can.sql`
  severity: high
  Đề xuất: new-contract

- **Assertion âm-tính-một-mình: sau khi xoá dữ liệu cá nhân, câu trả lời của cửa Hôm nay chỉ được kiểm «không chứa», không ghim mã trả lời**
  Người dùng thấy gì: Người dùng chưa gặp lỗi nào được chỉ ra. Nếu sau này việc đọc ở Hôm nay bị hỏng ngay sau khi xoá dữ liệu chủ nhà, bài kiểm này vẫn báo đạt.
  Căn cứ: Việc xoá còn được đo một phần ở chỗ khác và trên màn hình, nhưng vì đụng dữ liệu cá nhân nên cần ghi lại để siết sau.
  file: `tests/e2e-db/nhan-chu-nha-noi-bo.ts`
  severity: medium
  Đề xuất: known-limits

- **Assertion âm-tính-một-mình: cửa `talks` của sàn khác chỉ được kiểm «không chứa id», không ghim mã trả lời**
  Người dùng thấy gì: Người dùng không gặp lỗi nào được chỉ ra. Một trong các bài kiểm về sàn khác có thể báo đạt cả khi chỗ được thử đang hỏng.
  Căn cứ: Cả hai chiều của chỗ này đã được đo ở các bài khác, nên không mở việc riêng.
  file: `tests/e2e-db/nhan-chu-nha-dung-nguoi.ts`
  severity: low
  Đề xuất: wont-fix

- **Assertion âm-tính-một-mình: «người không giữ căn không thấy việc kế» vẫn xanh khi cửa next-tasks hỏng**
  Người dùng thấy gì: Người dùng không gặp lỗi nào được chỉ ra. Bài kiểm trên trình duyệt có thể không phát hiện nếu phần việc kế bị hỏng đối với người không giữ căn.
  Căn cứ: Một bài kiểm khác đã ghim đúng câu trả lời cho các vai này, nên không mở việc riêng.
  file: `tests/e2e-db/nhan-chu-nha-viec-ke.ts`
  severity: low
  Đề xuất: wont-fix

- **Assertion âm-tính-một-mình: phép đo xoá chủ nhà ở tầng cửa bỏ qua kết quả mở ngăn và không có đối chứng trước khi xoá**
  Người dùng thấy gì: Người dùng chưa gặp lỗi nào được chỉ ra. Bài kiểm xoá dữ liệu chủ nhà chưa phân biệt được đã xoá thật với chưa từng hiện ra.
  Căn cứ: Không có dấu hiệu lộ dữ liệu, nhưng đây là phép đo về xoá dữ liệu cá nhân nên cần ghi lại để siết sau.
  file: `tests/db/nhan-chu-nha-cua.db.test.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
