# Review findings: nang-kit-3-5-0 (round 2)

## Trong hợp đồng

Không có finding.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

Không có finding mới ở round này (6 mục mang từ round 1 do máy tự chèn).

- **Đã sửa tệp CI dù sổ quyết định không ghi chủ kho trả lời «có» cho Hỏi-1 (và Hỏi-4) (r1 · tệp đã đổi)**
  Người dùng thấy gì: Tệp cấu hình kiểm tra của kho đã được đổi sang bản kit mới, nhưng hồ sơ không ghi lại việc chủ kho đã đồng ý. Sau này khó chứng minh việc đổi này được phép.
  Căn cứ: Thay đổi chỉ một dòng, chủ kho vẫn là người gộp nên có thể xác nhận và bổ sung ghi chú bất cứ lúc nào; không mất dữ liệu và không ảnh hưởng người dùng cuối.
  file: `_acceptance/nang-kit-3-5-0/decisions.jsonl`
  severity: medium
  Đề xuất: known-limits

- **gate-control accepts 'rules ran=0' as a run that ran rules (AC-6 HEAD comparison can pass when no rule ran) (r1)**
  Người dùng thấy gì: Phép kiểm tra có thể báo xanh dù cả hai bản kit không chạy luật nào. Trên thực tế một kiểm tra khác của vòng này vẫn bắt trường hợp đó.
  Căn cứ: Rủi ro thấp vì có một kiểm tra khác chặn cùng lỗi, chỉ là công cụ nội bộ, và sửa được sau mà không ảnh hưởng người dùng.
  file: `_acceptance/nang-kit-3-5-0/rang/gate-control.mjs`
  severity: low
  Đề xuất: known-limits

- **worktree() helper leaves its mkdtemp parent folder behind on every call (r1)**
  Người dùng thấy gì: Mỗi lần chạy bộ kiểm tra, máy để lại các thư mục tạm chiếm chỗ ổ đĩa. Người dùng sản phẩm không bị ảnh hưởng.
  Căn cứ: Chỉ tốn chỗ ổ đĩa tạm trên máy phát triển, hệ điều hành tự dọn, không mất dữ liệu và không đụng tới sản phẩm.
  file: `_acceptance/nang-kit-3-5-0/rang/kit.mjs`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): bài đỏ E5 (b) cấy tệp vào đường dò phụ của bên đọc, không vào tên đích rút từ khối chép (r1)**
  Người dùng thấy gì: Một phép kiểm tra có thể không bắt được lỗi nếu kho vô tình chép nhầm một tệp của kit vào sai chỗ. Lỗi này chỉ ảnh hưởng độ tin cậy của bộ kiểm tra nội bộ.
  Căn cứ: Hậu quả nhẹ: chỉ làm bộ kiểm tra kém nhạy ở một tình huống hiếm, không mất dữ liệu, và bổ sung sau rẻ.
  file: `_acceptance/nang-kit-3-5-0/rang/two-way.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (đối chứng dương rỗng): bài E6 so đầu ra của kit v3.5.0 với chính nó, không có lần nào chạy cặp v3.4.0/v3.5.0 thật (r1)**
  Người dùng thấy gì: Bài thử của phép kiểm tra so sánh hai bản kit thực ra chỉ so bản mới với chính nó, nên chưa chứng minh được nó sẽ bắt khác biệt thật giữa hai bản.
  Căn cứ: Việc so hai bản kit thật vẫn được kiểm ở bước khác của vòng, nên hậu quả nhẹ; không ảnh hưởng người dùng và có thể bổ sung sau.
  file: `_acceptance/nang-kit-3-5-0/rang/two-way.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 6 (cố định gốc thay vì cây đang kiểm): settings.measure bỏ qua tham số root khi đọc bản nền (r1)**
  Người dùng thấy gì: Công cụ kiểm tra có thể so sai thư mục nếu sau này được dùng cho một bản sao khác. Hiện tại kết quả vẫn đúng.
  Căn cứ: Chưa gây sai kết quả nào hôm nay, chỉ là mầm lỗi cho lần dùng sau; sửa rẻ khi cần và không ảnh hưởng người dùng.
  file: `_acceptance/nang-kit-3-5-0/rang/settings.mjs`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
