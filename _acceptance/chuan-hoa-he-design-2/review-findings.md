# Review findings: chuan-hoa-he-design-2 (round 8)

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Tên tệp, tên hàm, dòng nhật ký và tên bài mới viết bằng tiếng Việt không dấu, trái luật «English, always» của AGENTS.md**
  Người dùng thấy gì: Người dùng không thấy gì. Chỉ là cách đặt tên trong phần kiểm thử chưa theo đúng luật tiếng Anh của kho, và nó đã có sẵn từ trước.
  Căn cứ: Không ảnh hưởng người dùng, không mất dữ liệu; sửa hàng loạt tên tốn công mà không đem lại gì cho sản phẩm.
  file: `tests/e2e/thu-muc-ket-qua.ts`
  severity: low
  Đề xuất: wont-fix

- **Vùng dữ liệu dùng địa chỉ do màn tự giữ: hồ sơ không còn đi theo ô được chọn sau khi mở sẵn hoặc sau khi bấm lùi/tiến**
  Người dùng thấy gì: Nếu sau này có màn giữ địa chỉ hồ sơ riêng, ngăn hồ sơ có thể không đi theo ô được chọn nữa. Hiện chưa màn nào của người dùng gặp tình huống này.
  Căn cứ: Hiện chưa ai gặp vì chưa màn thật nào dùng lối này; nếu gặp thì tải lại trang là xong, nên sửa khi có màn đầu tiên cần tới.
  file: `src/components/candidate/data-region.tsx`
  severity: low
  Đề xuất: known-limits

- **Bài đơn vị cong-chay đòi đúng cổng băm, nhưng cấu hình giờ nhường cổng khi một lượt đang sống giữ nó: make check có thể đỏ oan khi chạy cạnh các lượt trình duyệt**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng. Thỉnh thoảng (cỡ 1–2%) lần kiểm tra tự động có thể báo đỏ oan khi chạy cạnh nhiều lượt thử trình duyệt.
  Căn cứ: Chỉ gây đỏ giả hiếm gặp, chạy lại là qua, không đụng tới người dùng hay dữ liệu.
  file: `tests/cong-chay.test.ts`
  severity: low
  Đề xuất: known-limits

- **Dọn thư mục kết quả cũ có thể làm đỏ một lượt chạy song song: statSync trên thư mục mà lượt khác vừa xoá**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng. Hiếm khi, hai lượt thử chạy cùng lúc dọn trùng nhau và một lượt báo đỏ ngay từ đầu.
  Căn cứ: Cửa sổ rất hẹp, lỗi hiện rõ chứ không im lặng, chạy lại là qua; không chạm tới người dùng.
  file: `tests/e2e/thu-muc-ket-qua.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): bài demDong đếm các dòng «Compiling/Compiled» tự viết, không rút từ lời in thật của next dev**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng. Con số «0 dòng biên dịch» trong báo cáo thử có thể chưa phản ánh đúng việc máy chủ thử có dựng lại hay không.
  Căn cứ: Chỉ làm một con số trong báo cáo thử kém tin cậy, không ảnh hưởng người dùng hay dữ liệu; cần đối chiếu với lời in thật nếu muốn dựa vào số ấy.
  file: `tests/lam-nong.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): thư mục lượt của luotKhacDangChay dựng bằng tay, không qua claimRunFolder**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng. Nếu sau này đổi cách đặt tên thư mục lượt thử, các bài vẫn xanh nhưng việc nhận ra lượt chạy cạnh nhau có thể hỏng âm thầm.
  Căn cứ: Rủi ro chỉ nằm ở công cụ thử, hiện đang đúng; chỉ cần ghi lại để ai đổi tên thì nhớ kiểm.
  file: `tests/lam-nong.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): «finds every page of this repository» và «lists every page» chỉ đòi vài địa chỉ có mặt**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng. Nếu công cụ làm nóng bỏ sót một trang, không bài kiểm tra nào báo, chỉ làm lượt thử chậm hơn.
  Căn cứ: Hậu quả chỉ là lượt thử chậm hoặc bỏ sót khởi động trước một trang, không ảnh hưởng người dùng.
  file: `tests/lam-nong.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (khẳng định âm một mình, không đối chứng dương): «Playwright runs leave the repository's test-results/ alone» chỉ đòi tệp canh còn đó**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng. Bài canh việc lượt thử không xoá kết quả của kho có thể vẫn xanh trong vài trường hợp nó không còn nhìn thấy gì.
  Căn cứ: Chỉ là bài canh yếu hơn mong muốn của công cụ thử; không mất dữ liệu người dùng, lỗi sẽ lộ ra khi kết quả thử bị xoá.
  file: `tests/bai-do.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (khẳng định âm một mình) trên lời hứa là QUAN HỆ: «never share an output folder for the same run id» chỉ có `expect(a).not.toBe(b)`**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng. Bài kiểm tra việc hai cấu hình thử không dùng chung thư mục kết quả có thể xanh dù hai bên tính cho hai mã lượt khác nhau.
  Căn cứ: Chỉ làm một bài canh của công cụ thử yếu hơn dự kiến; không ảnh hưởng người dùng hay dữ liệu.
  file: `tests/thu-muc-ket-qua.test.ts`
  severity: low
  Đề xuất: known-limits

- **Opening a record from a link no longer moves the selection to its row or scrolls it into view (r7 · tệp đã đổi)**
  Người dùng thấy gì: Khi mở một đường dẫn có sẵn căn, hoặc tải lại trang đang mở hồ sơ, ngăn vẫn mở đúng căn và dòng vẫn được tô. Nhưng ô đang chọn không nhảy tới dòng đó và bảng không cuộn tới, nên người dùng có thể phải tự tìm dòng trong bảng dài.
  Căn cứ: Hậu quả nhẹ: không mất hay lộ dữ liệu, hồ sơ vẫn mở đúng căn, người dùng tự cuộn tìm được; nhưng đây là một hành vi người dùng đã quen ở bản trước nên nên đăng thành việc riêng.
  file: `src/components/candidate/data-region.tsx`
  severity: medium
  Đề xuất: new-contract

- **Two accessibility waits copy a weaker version of the new shared wait (r7 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không thấy gì khác đi. Chỉ là hai bài kiểm tra tự động có thể treo lâu hơn khi trang có biểu tượng đang quay mãi.
  Căn cứ: Không ảnh hưởng người dùng, chỉ là chuyện gọn của bài kiểm tra và hiện chưa có bài nào bị treo, nên sửa lúc nào tiện cũng được.
  file: `tests/e2e/ho-so-can.spec.ts`
  severity: low
  Đề xuất: wont-fix

- **red_list only counts failed test entries, so a run that went red without a failed test entry is reported as having nothing red (r7 · tệp đã đổi)**
  Người dùng thấy gì: Công cụ chạy lại bài đỏ có thể báo là không có bài nào đỏ trong khi cả lượt chạy thật ra đã hỏng vì lỗi ngoài từng bài. Người dùng sản phẩm không bị ảnh hưởng, nhưng đội có thể tưởng lượt kiểm tra đã sạch.
  Căn cứ: Không đụng tới dữ liệu hay màn hình người dùng; rủi ro là bỏ sót một lượt hỏng, và lần chạy kế hoặc bước kiểm tra chung vẫn có thể bắt được, nên ghi lại là đủ.
  file: `tools/rerun_red/red_list.mjs`
  severity: medium
  Đề xuất: known-limits

- **bai-do silently skips a report it cannot read and can still finish with exit 0 (r7 · tệp đã đổi)**
  Người dùng thấy gì: Khi một phần báo cáo kiểm tra bị cụt hoặc thiếu, công cụ chạy lại bài đỏ bỏ qua nó và vẫn báo xong êm. Người dùng sản phẩm không thấy gì, nhưng đội có thể bỏ sót một phần chạy đã đỏ.
  Căn cứ: Không ảnh hưởng người dùng cuối và không mất dữ liệu; chỉ làm đội kiểm tra có thể bỏ sót một phần lỗi, và chạy lại là thấy được.
  file: `db/scripts/bai-do.sh`
  severity: medium
  Đề xuất: known-limits

- **Shape 2 (hand-written fixture in the reader's own format): the E10 break of khong-noi.mjs puts a test.skip line straight into the parsed list and never goes through the git diff reader (r7 · tệp đã đổi)**
  Người dùng thấy gì: Bài thử phá của một tính năng khác chưa thật sự kiểm phần đọc thay đổi từ kho mã, nên có thể không bắt được lỗi ở phần đó. Người dùng sản phẩm không bị ảnh hưởng trực tiếp.
  Căn cứ: Chỉ làm bài kiểm tra yếu hơn mức tưởng, không chạm tới người dùng hay dữ liệu; thuộc việc khác nên ghi lại và xử lý ở đó.
  file: `_acceptance/bo-thu-dang-nhap-duoi-tran/rang/khong-noi.mjs`
  severity: medium
  Đề xuất: known-limits

- **The check that a visitor's not-found page leaks no internal labels was dropped, not moved (r3)**
  Người dùng thấy gì: Trang báo không tìm thấy mà khách ngoài nhìn thấy không còn được kiểm xem có lộ chữ nội bộ của sàn hay không. Nếu về sau có chữ nội bộ lọt ra đó thì không bài kiểm nào báo đỏ.
  Căn cứ: Hậu quả có thể nặng vì chạm luật dữ liệu nội bộ không được tới trang khách, nhưng hiện chưa có chữ nào lộ và việc thêm lại phép kiểm là rẻ, nên đáng làm trong hàng riêng của khung ngoài.
  file: `tests/e2e/frame.spec.ts`
  severity: medium
  Đề xuất: new-contract

- **Import step 1 says «Chưa chọn tệp» when the file was read but the server preview failed (r3)**
  Người dùng thấy gì: Khi người dùng đã chọn tệp nhưng kết nối hay máy chủ lỗi, màn có thể vẫn báo «Chưa chọn tệp», khiến họ tưởng mình chọn sai trong khi lỗi nằm ở mạng.
  Căn cứ: Chỉ là câu báo gây hiểu nhầm, không mất hay lộ dữ liệu, và người dùng thử lại hoặc tải lại được; mức nhẹ nên ghi lại là đủ.
  file: `src/modules/imports/ui/import-wizard.tsx`
  severity: low
  Đề xuất: known-limits

- **Shape 3 (asserts a string is present when the promise is about which file caused it): the .xlsx step re-reads the alert left by the .csv step (r3)**
  Người dùng thấy gì: Bài kiểm tệp quá nhiều dòng có thể báo xanh nhờ lời báo còn sót từ tệp trước, nên chưa chắc chứng minh tệp thứ hai bị báo đúng.
  Căn cứ: Chỉ làm bài kiểm yếu đi chứ người dùng không gặp lỗi nào, và chưa có dấu hiệu tính năng sai; có thể ghi lại rồi siết khi đụng tới màn nhập.
  file: `tests/e2e-db/nhap-excel.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 (no pinned failure message): the eval names red-side messages that no test contains, and E9's red side names a deleted file (r3)**
  Người dùng thấy gì: Người chấm chạy lại bài đo của hàng khung ngoài sẽ không khớp được vài câu báo lỗi ghi trong tài liệu với kết quả thật. Người dùng sản phẩm không bị ảnh hưởng.
  Căn cứ: Chỉ là tài liệu nghiệm thu của hàng đã gộp lệch với bài kiểm, người dùng không thấy gì; sửa tốn công mà lợi ít.
  file: `_acceptance/trong-chan-khung-chu-trinh-duyet/evals.yaml`
  severity: medium
  Đề xuất: wont-fix

- **Shape 3 (relation reduced to a presence check): Alt+T is checked to move focus into any labelled section, not into the «Thông báo» region (r3 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm phím Alt+T chỉ xác nhận con trỏ nhảy vào một vùng có tên nào đó, chưa chắc là vùng Thông báo, nên nếu nhảy nhầm vùng thì vẫn xanh.
  Căn cứ: Chỉ làm bài kiểm lỏng hơn lời hứa, tính năng hiện đang chạy; nếu hỏng thì người dùng chỉ phải bấm tay sang vùng đúng, nên ghi lại là đủ.
  file: `tests/e2e-db/vp13.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Shape 4 (negative check left alone): the leak check for an unknown address now runs only as its own break test; the visitor case checks just two absent selectors (r3)**
  Người dùng thấy gì: Trang báo không tìm thấy của khách chỉ được kiểm là không có thanh bên và thanh trên, chứ không kiểm chữ nội bộ, nên chữ nội bộ lộ ra vẫn có thể lọt qua.
  Căn cứ: Cùng gốc với việc phép kiểm chữ nội bộ bị bỏ ở trang khách: hậu quả tiềm tàng nặng nhưng chưa xảy ra, nên gom sửa chung trong một việc riêng.
  file: `tests/e2e/frame.spec.ts`
  severity: low
  Đề xuất: new-contract

- **Two new plugin marketplaces are not pinned to a version, unlike the existing one (r1 · tệp đã đổi)**
  Người dùng thấy gì: Hai tiện ích thiết kế của người dựng có thể tự đổi phiên bản giữa các lần làm việc, nên kết quả dựng có lúc khác nhau. Người dùng sàn không thấy gì.
  Căn cứ: Chỉ ảnh hưởng người dựng chứ không đến người dùng sàn, không mất dữ liệu, và ghim lại sau cũng rẻ.
  file: `.claude/settings.json`
  severity: medium
  Đề xuất: known-limits

- **Có ?them=1 trên địa chỉ khi màn chưa bật bản nháp thì bảng hàng tự mở hồ sơ ngay khi bấm một ô (r1 · tệp đã đổi)**
  Người dùng thấy gì: Nếu ai đó mở Bảng hàng bằng một đường dẫn có cờ thêm căn cũ, thì bấm một ô sẽ bật hồ sơ căn lên dù chỉ định chọn ô. Cờ đó không tự bỏ đi được.
  Căn cứ: Chỉ gặp với đường dẫn cũ hoặc đã lưu dấu, không mất dữ liệu, và người dùng gỡ được bằng cách mở lại Bảng hàng không kèm cờ.
  file: `src/components/candidate/data-region.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 1 (đo chỉ dẫn thay vì đầu ra): gợi ý khi rê chuột lên «…» của khoản phí được đo bằng regex trên mã nguồn fee-part.tsx, không đo trên màn đã dựng (r1)**
  Người dùng thấy gì: Bài kiểm tra gợi ý của nút «…» ở khoản phí có thể báo xanh dù nút thật không hiện gợi ý đúng. Người dùng có thể gặp gợi ý sai mà không ai hay.
  Căn cứ: Hậu quả nhẹ, chỉ là chữ gợi ý ở một nút phụ, tải lại không mất gì, và việc này thuộc hàng khác.
  file: `tests/may-giu-nut-ten-ba-cham.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (chỉ có khẳng định âm, không đối chứng dương): «no listing written» so số căn trước và sau, nhưng hàm đếm chưa từng được thấy đổi khi có ghi thật (r1)**
  Người dùng thấy gì: Bài kiểm tra việc nhập tệp có thể báo xanh dù hệ thống lỡ ghi căn khi không được phép. Nếu có lỗi thì người dùng có thể thấy căn lạ xuất hiện.
  Căn cứ: Chỉ là độ tin cậy của bài kiểm tra ở tính năng khác, bài đo lại được, và thêm ca đối chứng sau cũng rẻ.
  file: `tests/e2e-db/nhap-excel.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (chỉ có khẳng định âm, không đối chứng dương): «nothing written» của hộp «Bỏ thay đổi?» đếm nhãn mà không có ca nào cho thấy hàm đếm tăng (r1)**
  Người dùng thấy gì: Bài kiểm tra việc huỷ thay đổi nhãn có thể báo xanh dù nhãn lỡ được lưu. Người dùng có thể thấy nhãn mới dù đã bấm bỏ.
  Căn cứ: Độ tin cậy của một bài kiểm tra ngoài hợp đồng, nhãn thừa xoá được, và bổ sung ca đối chứng rẻ.
  file: `tests/e2e-db/ap-0312.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (chỉ có khẳng định âm, không đối chứng dương): ở 768/1024, «không có tấm, không có nút Đóng trên thanh dọc» chỉ dựa vào toHaveCount(0) (r1)**
  Người dùng thấy gì: Bài kiểm tra thanh điều hướng ở khổ vừa có thể xanh dù thanh không vẽ hoặc có nút Đóng thừa. Người dùng có thể gặp thanh lỗi mà không ai hay.
  Căn cứ: Chỉ là độ tin cậy của bài kiểm tra ở màn khác, lỗi nếu có thì thấy ngay bằng mắt và tải lại được, sửa rẻ.
  file: `tests/e2e/thanh-duoi.spec.ts`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 8/9 lỗi rơi vào file không bộ đo nào phủ (tests/e2e/thu-muc-ket-qua.ts, tests/cong-chay.test.ts, tests/lam-nong.test.ts, tests/bai-do.test.ts, tests/thu-muc-ket-qua.test.ts) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
