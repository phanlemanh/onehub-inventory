# Review findings: bai-man-sinh-chay-song-song (round 2)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Hình dạng 4 (âm tính một mình): E1 kiểm «15 màn phải còn đủ» và «chỉ proto không được phủ» bằng hai phép «grep thấy thì đỏ», không đòi dòng «so man:» có mặt và không có ca phá**
  Người dùng thấy gì: Hiện 15 màn vẫn được kiểm đủ. Nhưng nếu sau này cách in danh sách màn thay đổi, một màn có thể rơi khỏi bộ kiểm mà bước nghiệm thu này không báo.
  Căn cứ: Người dùng cuối không gặp gì và không lộ dữ liệu; đây là chỗ hở của một phép kiểm chỉ lộ ra khi sau này có người đổi cách in, nên ghi lại là đủ.
  file: `_acceptance/bai-man-sinh-chay-song-song/rang/chay.sh`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (đã ghi ở vòng 1, vẫn còn): E2 khẳng định «0 nhóm ở hai tiến trình, 0 cặp chồng giờ» mà không có đối chứng dương cho hai phép đếm ấy**
  Người dùng thấy gì: Kết quả đo hiện tại đọc đúng. Nhưng bộ nghiệm thu không tự chứng minh rằng nó sẽ báo khi bài của một màn bị chia đôi hoặc chạy chồng nhau.
  Căn cứ: Không ảnh hưởng người dùng cuối hay dữ liệu; hai phép đếm đã được thử tay thấy báo đúng, phần thiếu chỉ là bằng chứng lưu sẵn trong bộ kiểm.
  file: `_acceptance/bai-man-sinh-chay-song-song/rang/chay.sh`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (đã ghi ở vòng 1, vẫn còn): ca phá E3/E5 hứa «đỏ gọi tên bài» nhưng chỉ ghim tiền tố khổ «[1440]»**
  Người dùng thấy gì: Khi một bài kiểm bị mất hoặc đổi kết quả, bộ nghiệm thu vẫn báo đỏ. Nó chưa tự chứng minh rằng tên được nêu đúng là bài đã mất hay đổi.
  Căn cứ: Không ảnh hưởng người dùng cuối hay dữ liệu; lỗi mất bài vẫn bị chặn, người xem chỉ có thể phải đọc nhật ký để xác nhận đúng bài nào.
  file: `_acceptance/bai-man-sinh-chay-song-song/rang/chay.sh`
  severity: low
  Đề xuất: known-limits

- **E4 không giữ luật «ba lượt mới là ba lượt đầu tiên của commit»: một loạt bị ngắt được loạt sau thay thế mà phép đo vẫn xanh (r1)**
  Người dùng thấy gì: Nếu sau này ai đó ngắt một lượt đo đang chậm rồi đo lại, bước kiểm vẫn báo đạt và chỉ ghi thêm một dòng, nên con số «dưới 24 phút» có thể đẹp hơn thực tế. Số đo nộp lần này không bị ảnh hưởng.
  Căn cứ: Người dùng sản phẩm không gặp gì và không có dữ liệu nào bị lộ hay mất; người duyệt vẫn thấy được lượt bị ngắt trong sổ lượt, nên ghi thành hạn chế đã biết là đủ.
  file: `_acceptance/bai-man-sinh-chay-song-song/rang/doc-luot.mjs`
  severity: medium
  Đề xuất: known-limits

- **E4 stays green when an earlier timed run of the same code was cut short or killed by a signal, so a slow run can be stopped and replaced (r1)**
  Người dùng thấy gì: Một lượt đo đang chậm có thể bị dừng giữa chừng rồi thay bằng loạt đo mới mà bước kiểm không báo đỏ. Kết quả đo hiện tại vẫn đúng vì chỉ có một loạt đo, không lượt nào bị dừng.
  Căn cứ: Chỉ ảnh hưởng độ chặt của việc bấm giờ nội bộ, không chạm người dùng hay dữ liệu, và dấu vết lượt bị dừng vẫn còn để người duyệt đọc.
  file: `_acceptance/bai-man-sinh-chay-song-song/rang/doc-luot.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (và 5): E4 hứa quan hệ «ba lượt mới là ba lượt đầu tiên trên Studio của commit ấy», nhưng phép đo chỉ bắt loạt trước hỏng bằng mã thoát dạng số (r1)**
  Người dùng thấy gì: Bước kiểm thời gian không tự bắt được việc bỏ dở một lượt chậm rồi đo lại cho ra số đẹp. Lần đo này không xảy ra chuyện đó.
  Căn cứ: Hậu quả chỉ là con số thời gian chạy kiểm có thể bị làm đẹp ở một lần đo sau, không ảnh hưởng khách hàng hay dữ liệu.
  file: `_acceptance/bai-man-sinh-chay-song-song/rang/doc-luot.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4: E2 khẳng định «0 nhóm ở hai tiến trình, 0 cặp chồng giờ» mà không có đối chứng dương cho hai phép đếm ấy (r1 · tệp đã đổi)**
  Người dùng thấy gì: Chưa từng thử cho thấy bước kiểm sẽ báo đỏ khi bài của một màn bị chia ra hai nơi chạy hoặc chạy chồng nhau. Nếu nó đọc sai, lỗi xếp nhóm kiểu này có thể lọt qua mà không ai biết.
  Căn cứ: Không chạm người dùng hay dữ liệu; rủi ro là bài kiểm chạy thất thường, và một bài gác khác đã kiểm cách chia nhóm ở mức danh sách.
  file: `_acceptance/bai-man-sinh-chay-song-song/rang/chay.sh`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3: ca phá E3/E5 hứa «đỏ gọi tên bài» nhưng chỉ ghim tiền tố khổ «[1440]», không so với bài đã bị sửa (r1 · tệp đã đổi)**
  Người dùng thấy gì: Phần tự thử của bước kiểm chỉ xác nhận có báo đỏ kèm một bài ở màn hình rộng, chưa xác nhận đúng tên bài bị bớt hay đổi. Nếu nó gọi nhầm tên, người đi tìm lỗi có thể mất công tìm sai bài.
  Căn cứ: Bước kiểm vẫn báo đỏ khi có bài bị bớt hay đổi kết quả, chỉ phần xác nhận tên là lỏng, không ảnh hưởng người dùng hay dữ liệu và chỉ dùng cho đợt nghiệm thu này.
  file: `_acceptance/bai-man-sinh-chay-song-song/rang/chay.sh`
  severity: low
  Đề xuất: wont-fix

## Chi tiết kỹ thuật

### 1. E1: hai phép «grep thấy thì đỏ» không đòi dòng «so man:»

Vị trí: `_acceptance/bai-man-sinh-chay-song-song/rang/chay.sh:65`. Severity: low. Source: measurement.

Dòng 65 (`grep -E "^so man: " <<<"$OUT" | grep -qE "[ ,]$id — " && hong …`) và dòng 67 (`grep -E "^so man: " … | grep -vE '^ *proto' && hong …`) chỉ đỏ khi tìm thấy chuỗi. Nếu dòng «so man:» vắng hoặc đổi khuôn, cả hai im lặng và E1 vẫn đạt. Đã thử riêng đoạn ống lệnh này với đầu ra giả: không có dòng «so man:», hoặc dòng viết thành «so man : …» trong khi profile đã bị bỏ, đều không báo gì; chỉ đúng khuôn hiện nay mới đỏ. Dòng 62 chỉ ghim sự có mặt của dòng «nhom:», không ghim «so man:», dù expected của E1 đòi in dòng ấy. Đây lại là chốt duy nhất cho lời hứa «15 màn còn đủ»: khi một màn đổi sang `audience: dev`, bài gác (readScreens) tự bỏ màn ấy khỏi danh sách phủ và vẫn xanh. Năm ca phá của E1 không ca nào kích hoạt hai phép này (ca bỏ profile sửa suite.ts và đỏ qua «màn không có nhóm»). Kết quả hiện tại không sai: bài gác đang in đúng khuôn. Phát hiện này chưa có trong review-findings vòng 1.

### 2. E2: không có đối chứng dương cho hai phép đếm

Vị trí: `_acceptance/bai-man-sinh-chay-song-song/rang/chay.sh:98`. Severity: low. Source: measurement.

Vòng này e2() chỉ thêm `DATABASE_URL=''`; ca đỏ duy nhất vẫn là `do_do "bản của main" "cả bộ nằm trên 1 tiến trình"`. Trên bản main cả bộ nối đuôi trên một tiến trình nên `torn` và `overlaps` của tien-trinh.mjs (dòng 29, 31) cũng bằng 0; bàn đo không ca nào ghim «nhóm ở nhiều tiến trình» hay «chồng giờ trong nhóm». Tôi đã thử tay bằng báo cáo JSON tự dựng: một nhóm bị chia hai tiến trình và một cặp chồng giờ đều cho thoát 1 với đúng thông điệp. Vậy bộ đếm hiện đọc đúng trên dữ liệu dựng tay; phần thiếu là ca đối chứng nằm trong chính bàn đo.

### 3. E3/E5: ca phá chỉ ghim tiền tố khổ

Vị trí: `_acceptance/bai-man-sinh-chay-song-song/rang/chay.sh:138`. Severity: low. Source: measurement.

Trong e3(), ba ca ghim «thiếu so với danh sách của commit: [1440]» và «đổi kết quả xanh → bỏ qua: [1440]»; trong e5(), ca đỏ ghim «bài đỏ: [1440]». do_do chỉ `grep -qF` chuỗi cố định này, nên một thông báo gọi tên bất kỳ bài nào ở khổ 1440 cũng được tính là «đỏ đúng». Lời hứa trong evals.yaml là quan hệ: tên được gọi phải là bài vừa bị xoá hay đổi. pha.mjs giữ dòng bài bị sửa trong biến `line` nhưng không in ra, nên bàn đo không có gì để so. Ca «bớt cùng một bài ở cả bốn lượt» cũng để pha.mjs tự lấy bài hãm CPU xanh đầu tiên của từng nhật ký mà không kiểm bốn bài ấy là một.

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
