# Review findings: nang-kit-3-6-0

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Nhãn câu hỏi lệch nhau giữa gap-probe.md, sổ quyết định và thẻ Cổng Phạm vi (Hỏi-3 / Hỏi-4 / Hỏi-5)**
  Người dùng thấy gì: Trên thẻ chủ kho đọc có hai mục khác nhau cùng mang nhãn Hỏi-3, nên một câu trả lời kiểu «sửa Hỏi-3 = …» có thể bị hiểu nhầm. Không có quyết định nào bị gán sai vì nội dung từng câu đã ghi rõ.
  Căn cứ: Chỉ là nhãn ghi lệch trong tài liệu, không làm mất hay lộ dữ liệu, người đọc đối chiếu nội dung câu là hiểu đúng, và sửa lúc nào cũng được.
  file: `_acceptance/nang-kit-3-6-0/gap-probe.md`
  severity: low
  Đề xuất: known-limits

- **fetchKit kẹt vĩnh viễn khi bộ đệm kit có thẻ nhưng chưa checkout (không kéo lại như chú thích nói)**
  Người dùng thấy gì: Nếu một lượt chấm bị ngắt giữa chừng, các phép đo kéo kit có thể báo lỗi liên tục cho tới khi có người xoá thư mục tạm. Kết quả báo đỏ rõ ràng chứ không báo xanh giả.
  Căn cứ: Lỗi chỉ gây đỏ ồn chứ không cho kết quả xanh sai, không mất dữ liệu, và người dùng tự gỡ được bằng cách xoá thư mục tạm rồi chạy lại.
  file: `_acceptance/nang-kit-3-6-0/rang/kit.mjs`
  severity: low
  Đề xuất: known-limits

- **E1 in «the only line changed» nhưng bỏ qua mọi thay đổi khoảng trắng và dòng trống cuối tệp của .claude/settings.json**
  Người dùng thấy gì: Phép đo có thể vẫn báo «chỉ đổi một dòng» khi ai đó lỡ đổi thêm khoảng trắng trong tệp cấu hình. Với thay đổi đang trình thì điều này không xảy ra.
  Căn cứ: Khoảng trắng không đổi nghĩa cấu hình nên hậu quả rất nhẹ, không lộ hay mất dữ liệu, và nếu cần siết thì sửa sau không tốn kém.
  file: `_acceptance/nang-kit-3-6-0/rang/settings.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 — assert "chuỗi có mặt" cho lời hứa QUAN HỆ: việc gate «kéo refs/tags/$KIT_TAG và chạy pre-merge-check.sh của CHÍNH bản kéo» (E5/AC-5)**
  Người dùng thấy gì: Nếu ai đó sau này sửa việc kiểm của CI để kéo bản kit khác thẻ đã ghim nhưng vẫn giữ nguyên chữ thẻ trong tệp, phép đo có thể không báo đỏ. Với tệp hiện tại thì kit chạy đúng là bản đã ghim.
  Căn cứ: Rủi ro chỉ xuất hiện khi có người sửa cấu hình CI theo cách đặc biệt, hai phép đo khác vẫn canh lại phần lớn, và chạy CI thật sẽ lộ ra nên mức nặng vừa phải.
  file: `_acceptance/nang-kit-3-6-0/rang/kit-diff.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 — fixture VIẾT TAY đúng khuôn bên đọc, không round-trip qua writer: E12 (e) và (f) sửa tay JSON của so-khoa.cjs**
  Người dùng thấy gì: Nếu bộ kit sau này đổi cách in kết quả kiểm khoá cấu hình, phép đo có thể vẫn xanh dù đã đọc sai. Hiện tại kết quả đo đúng.
  Căn cứ: Chỉ là rủi ro trôi khuôn trong tương lai, hôm nay phép đo vẫn đúng, không ảnh hưởng dữ liệu người dùng và có thể bổ sung bài thử sau.
  file: `_acceptance/nang-kit-3-6-0/rang/two-way.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 — fixture VIẾT TAY: E4 (b), (c) dựng dòng tổng kết «ĐẠT 7/8», «ĐẠT 0/0» với exit 0 mà kiem-ban-cai.mjs không bao giờ in**
  Người dùng thấy gì: Hai trong ba bài thử kiểm tra việc cài kit dùng dòng kết quả do người viết bài tự gõ, không phải dòng công cụ thật in ra. Vì vậy chúng chỉ chứng minh cách đọc dòng kết quả trên khuôn tự dựng; chiều báo đỏ thật vẫn có một bài thử đúng, nên người dùng không bị sai kết quả.
  Căn cứ: Hậu quả nhẹ vì chỉ làm bài thử yếu hơn mong muốn chứ không làm kết quả nghiệm thu sai, còn một bài thử thật vẫn phủ chiều đỏ, và sửa có thể để sau mà không mất gì.
  file: `_acceptance/nang-kit-3-6-0/rang/two-way.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (kèm 4) — chiều đỏ dựng bằng cách lật tay đầu vào của judge, bộ đọc thật không được gọi ra chiều dương: E13 (g), E7 (c), E11 (c)/(d)**
  Người dùng thấy gì: Một số bài thử chiều đỏ dùng dữ liệu gán tay nên nếu công cụ thật đổi cách in, bài thử có thể không nhận ra. Hiện tại các khuôn khớp với công cụ thật.
  Căn cứ: Chỉ là nguy cơ trôi khuôn về sau, hôm nay kết quả đúng, không ảnh hưởng người dùng cuối và không mất dữ liệu.
  file: `_acceptance/nang-kit-3-6-0/rang/two-way.mjs`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
