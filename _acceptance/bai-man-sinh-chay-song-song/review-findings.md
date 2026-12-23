# Review findings: bai-man-sinh-chay-song-song (round 1)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E4 không giữ luật «ba lượt mới là ba lượt đầu tiên của commit»: một loạt bị ngắt được loạt sau thay thế mà phép đo vẫn xanh**
  Người dùng thấy gì: Nếu sau này ai đó ngắt một lượt đo đang chậm rồi đo lại, bước kiểm vẫn báo đạt và chỉ ghi thêm một dòng, nên con số «dưới 24 phút» có thể đẹp hơn thực tế. Số đo nộp lần này không bị ảnh hưởng.
  Căn cứ: Người dùng sản phẩm không gặp gì và không có dữ liệu nào bị lộ hay mất; người duyệt vẫn thấy được lượt bị ngắt trong sổ lượt, nên ghi thành hạn chế đã biết là đủ.
  file: `_acceptance/bai-man-sinh-chay-song-song/rang/doc-luot.mjs`
  severity: medium
  Đề xuất: known-limits

- **E4 stays green when an earlier timed run of the same code was cut short or killed by a signal, so a slow run can be stopped and replaced**
  Người dùng thấy gì: Một lượt đo đang chậm có thể bị dừng giữa chừng rồi thay bằng loạt đo mới mà bước kiểm không báo đỏ. Kết quả đo hiện tại vẫn đúng vì chỉ có một loạt đo, không lượt nào bị dừng.
  Căn cứ: Chỉ ảnh hưởng độ chặt của việc bấm giờ nội bộ, không chạm người dùng hay dữ liệu, và dấu vết lượt bị dừng vẫn còn để người duyệt đọc.
  file: `_acceptance/bai-man-sinh-chay-song-song/rang/doc-luot.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (và 5): E4 hứa quan hệ «ba lượt mới là ba lượt đầu tiên trên Studio của commit ấy», nhưng phép đo chỉ bắt loạt trước hỏng bằng mã thoát dạng số**
  Người dùng thấy gì: Bước kiểm thời gian không tự bắt được việc bỏ dở một lượt chậm rồi đo lại cho ra số đẹp. Lần đo này không xảy ra chuyện đó.
  Căn cứ: Hậu quả chỉ là con số thời gian chạy kiểm có thể bị làm đẹp ở một lần đo sau, không ảnh hưởng khách hàng hay dữ liệu.
  file: `_acceptance/bai-man-sinh-chay-song-song/rang/doc-luot.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4: E2 khẳng định «0 nhóm ở hai tiến trình, 0 cặp chồng giờ» mà không có đối chứng dương cho hai phép đếm ấy**
  Người dùng thấy gì: Chưa từng thử cho thấy bước kiểm sẽ báo đỏ khi bài của một màn bị chia ra hai nơi chạy hoặc chạy chồng nhau. Nếu nó đọc sai, lỗi xếp nhóm kiểu này có thể lọt qua mà không ai biết.
  Căn cứ: Không chạm người dùng hay dữ liệu; rủi ro là bài kiểm chạy thất thường, và một bài gác khác đã kiểm cách chia nhóm ở mức danh sách.
  file: `_acceptance/bai-man-sinh-chay-song-song/rang/chay.sh`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3: ca phá E3/E5 hứa «đỏ gọi tên bài» nhưng chỉ ghim tiền tố khổ «[1440]», không so với bài đã bị sửa**
  Người dùng thấy gì: Phần tự thử của bước kiểm chỉ xác nhận có báo đỏ kèm một bài ở màn hình rộng, chưa xác nhận đúng tên bài bị bớt hay đổi. Nếu nó gọi nhầm tên, người đi tìm lỗi có thể mất công tìm sai bài.
  Căn cứ: Bước kiểm vẫn báo đỏ khi có bài bị bớt hay đổi kết quả, chỉ phần xác nhận tên là lỏng, không ảnh hưởng người dùng hay dữ liệu và chỉ dùng cho đợt nghiệm thu này.
  file: `_acceptance/bai-man-sinh-chay-song-song/rang/chay.sh`
  severity: low
  Đề xuất: wont-fix

## Chi tiết kỹ thuật

### 1. Loạt bị ngắt được loạt sau thay thế (E4)

Vị trí: `_acceptance/bai-man-sinh-chay-song-song/rang/doc-luot.mjs:66`. Source: conventions.

evals.yaml (E4) ghi «ba lượt mới là ba lượt đầu tiên trên Studio của commit ấy» và «mọi lượt trên Studio có phiếu», nhưng mã chỉ tính loạt cuối. Lượt của loạt trước chỉ gây đỏ khi `typeof r.ma === "number"` và lượt ấy đỏ hoặc quá 1440 giây. Lượt bị ngắt được bam-gio.mjs (dòng 103-104) ghi `ma: "dở dang", giay: null`; lượt make chết vì tín hiệu có `ma` là chuỗi «tín hiệu …». phieu.mjs (dòng 27-29) chỉ báo «dở dang» khi lượt thuộc loạt cuối. Đã thử trên bản sao so-do/ với một loạt trước dở dang: readRuns trả problems rỗng và vẫn lấy lượt 1-4 (chưa chạy trọn lệnh `gio` trên bản sao này). Dòng sổ d-20261223T011221Z-21 cho đo tiếp sau khi ngắt vì hạ tầng nếu khai lý do, nhưng evals.yaml không đổi từ commit phạm vi f296c1611, nên expected và bàn chấm nói hai luật khác nhau. Không có ca phá cho loạt bị ngắt. Số đo hiện tại không bị ảnh hưởng (một loạt, đủ bốn lượt). Cần làm mã khớp expected, hoặc sửa expected theo luật đã siết.

### 2. Loạt trước bị cắt hoặc bị tín hiệu vẫn xanh (E4)

Vị trí: `_acceptance/bai-man-sinh-chay-song-song/rang/doc-luot.mjs:66`. Source: bugs.

`failed` đòi `typeof r.ma === "number"`, trong khi bam-gio.mjs ghi hai kết quả không phải số: `"dở dang"` (dòng 104) và `"tín hiệu …"` (dòng 133). Tái hiện trên kho git nháp chép từ so-do/: thêm một loạt trước có lượt `moi` cùng commit, cùng `suite_moi`, kết quả `{ma:"dở dang", giay:null}`; `doc-luot.mjs gio` in «loạt 0 trước đó, lượt 900 (cách mới): ? giây, thoát dở dang» và báo đạt. Điều này trái expected của E4 và câu trong design.md «Lượt nào mở mà không có kết quả … thì phép đo đỏ». Ca đỏ hiện có («đo lại sau một loạt vượt giờ») chỉ phủ kết quả dạng số với 1500 s. Sổ thật có một loạt, bốn lượt trọn vẹn. Sửa bằng cách cho E4 đỏ với lượt `moi` bị ngắt của cùng mã, hoặc sửa lời E4 và design.md thành «chỉ in ra».

### 3. Không có assert cho thứ tự ba lượt đầu (E4)

Vị trí: `_acceptance/bai-man-sinh-chay-song-song/rang/doc-luot.mjs:66`. Source: measurement.

Không assert nào so thứ tự «ba lượt đầu tiên của commit»; vòng `for (const r of earlier)` chỉ in, và chỉ báo đỏ với kết quả dạng số. Lượt trước thiếu phiếu cũng qua. Đã thử trên bản sao trong kho git nháp với loạt 0 «dở dang»: lệnh vẫn báo đạt, đúng trường hợp hợp đồng cấm («không chạy thêm để lấy lượt đẹp»). Ca phá ở chay.sh (dòng 159-170) chỉ có một điểm (loạt trước có ma 0, giay 1500), không có ca cho lượt dở dang, bị tín hiệu hay thiếu phiếu.

### 4. Không có đối chứng dương cho hai phép đếm của E2

Vị trí: `_acceptance/bai-man-sinh-chay-song-song/rang/chay.sh:96`. Source: measurement.

Ca đỏ duy nhất của e2() là `do_do "bản của main" "cả bộ nằm trên 1 tiến trình"`, chỉ kích hoạt nhánh `size === 1` của tien-trinh.mjs. Trên bản main cả bộ chạy nối đuôi trên một tiến trình, nên `torn` (dòng 29) và `overlaps` (dòng 31) cũng bằng 0. Chưa ca nào ghim «nhóm ở nhiều tiến trình» hay «chồng giờ trong nhóm»; nếu khoá nhóm hoặc `workerIndex`/`startTime` bị đọc sai theo hướng luôn cho 0, hai phép đếm không lộ ra. Ca «bỏ giữ nhóm» của E1 chỉ kiểm ở mức `--list`.

### 5. Ca phá chỉ ghim tiền tố khổ (E3, E5)

Vị trí: `_acceptance/bai-man-sinh-chay-song-song/rang/chay.sh:138`. Source: measurement.

evals.yaml đòi đỏ gọi tên bài, nhưng các dòng 138, 139, 140 và 176 chỉ grep chuỗi cố định kết thúc ở «[1440]». pha.mjs giữ tên bài trong biến `line` nhưng không in ra, và bench không so. Ca «bớt cùng một bài ở cả bốn lượt» (dòng 140) để pha.mjs tự lấy bài hãm CPU xanh đầu tiên của từng nhật ký mà không kiểm bốn bài là một; với bốn nhật ký hiện có thì trùng nhau do thứ tự chạy, không do phép đo bảo đảm.

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
