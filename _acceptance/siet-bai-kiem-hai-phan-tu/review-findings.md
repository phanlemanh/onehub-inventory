# Review findings: siet-bai-kiem-hai-phan-tu (round 2)

## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Hình dạng 3 (assert «chuỗi có mặt» trong khi lời hứa là quan hệ): phép so «nguyên văn gốc nhánh» của doc-ngay chỉ grep từng mảnh dòng, không kiểm bấm rồi đếm NGAY trong ca cu**
  Người dùng thấy gì: Bàn chấm có thể vẫn báo «đúng nguyên văn bản gốc» dù hai dòng của ca thử đã bị đảo thứ tự hoặc chèn thêm bước. Người dùng cuối không bị ảnh hưởng; chỉ là phép kiểm nội bộ lỏng hơn lời hứa.
  Căn cứ: Hậu quả nhẹ, chỉ làm một phép kiểm nội bộ lỏng hơn, không mất dữ liệu, người dùng không gặp; ca thử vẫn đỏ đúng chiều nên sửa sâu tốn công hơn lợi ích.
  file: `_acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 6 (đo cây khác cây đang kiểm): bộ gác bằng chứng mini của E4 chỉ xem bốn đường dẫn, bỏ ngoài các màn mà lượt cho-tai thực sự chạy**
  Người dùng thấy gì: Nếu sau lượt đo trên máy chấm có thay đổi ở các màn thật, số liệu 241 ca xanh có thể vẫn được coi là còn hiệu lực dù đã thuộc về bản khác. Hiện chưa có thay đổi nào như vậy nên người dùng chưa bị ảnh hưởng.
  Căn cứ: Hiện chưa có lệch thật nên chưa gây hại gì cho người dùng; chỉ là rủi ro về sau, người chấm chạy lại được, và nên ghi lại thành hạn chế đã biết.
  file: `_acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc), còn nguyên sau bản sửa: E4 vẫn đọc 241/0 từ dòng gõ tay chứ không từ đầu ra Playwright**
  Người dùng thấy gì: Con số 241 ca xanh, 0 đỏ trên máy chấm đang dựa vào dòng ghi tay, chưa được đối chiếu tự động với đầu ra thật của lần chạy. Người dùng cuối không thấy gì khác, nhưng độ tin của bằng chứng thấp hơn.
  Căn cứ: Không ảnh hưởng người dùng cuối và không mất dữ liệu; người ký có thể tự chạy lại để xác nhận, nên ghi vào hạn chế đã biết là đủ.
  file: `_acceptance/siet-bai-kiem-hai-phan-tu/evidence/cho-tai-145-mini.txt`
  severity: low
  Đề xuất: known-limits

- **E2 trong evals.yaml vẫn ghi «đúng một chỗ chỉ đọc», còn phép quét bắt buộc đúng hai chỗ (r1 · tệp đã đổi)**
  Người dùng thấy gì: Câu mô tả trong hồ sơ chấm nói một chỗ còn bàn chấm kiểm hai chỗ, nên người đọc kết quả có thể thấy hai con số không khớp. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Chỉ là lệch chữ trong tài liệu chấm, không làm sản phẩm sai và không che lỗi nào; ghi lại là đủ, sửa chữ rất rẻ khi có dịp.
  file: `_acceptance/siet-bai-kiem-hai-phan-tu/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Chèn TITLE_MS giữa JSDoc của pageShown và hàm, nên khối doc ấy không còn gắn với pageShown (r1)**
  Người dùng thấy gì: Một đoạn chú thích trong bài kiểm bị gắn nhầm chỗ nên người sửa bài sau này đọc gợi ý kém hơn. Người dùng cuối không thấy gì.
  Căn cứ: Không ảnh hưởng người dùng hay kết quả chấm; chi phí sửa nhỏ nhưng lợi ích gần bằng không nên chấp nhận.
  file: `tests/e2e/frame.spec.ts`
  severity: low
  Đề xuất: wont-fix

- **blocksGone viết lại phép chờ khối stream ẩn mà pageReady đã có; bộ chọn bị chép ba nơi, hạn 5 giây trái với SETTLE_MS (r1 · tệp đã đổi)**
  Người dùng thấy gì: Cùng một cách nhận biết khối chờ bị chép ở ba nơi, nên sau này đổi một nơi mà quên nơi khác thì bài kiểm có thể đỏ oan. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Rủi ro chỉ xuất hiện khi có thay đổi sau này và chỉ làm bài kiểm đỏ chứ không mất dữ liệu; tự lộ ra khi chạy nên ghi lại là đủ.
  file: `tools/e2e_templates/settle.ts`
  severity: low
  Đề xuất: known-limits

- **E4 hứa «in số đếm» hai khung chờ cho bản cũ, nhưng bàn chấm không in số đếm nào (r1 · tệp đã đổi)**
  Người dùng thấy gì: Khi chấm bản cũ, bàn chấm không in ra số khung chờ như hồ sơ hứa, nên người xem kết quả phải tự suy ra lý do đỏ. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Chỉ thiếu một dòng thông tin phụ khi đọc kết quả, kết luận đỏ hay xanh vẫn đúng; sửa chữ mô tả rẻ hơn nhiều so với lợi ích.
  file: `_acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh`
  severity: low
  Đề xuất: known-limits

- **ban-sao treats a missing TRUNG line as a hold that succeeded (r1)**
  Người dùng thấy gì: Nếu dòng số đo không in ra, bàn chấm có thể coi như điều kiện chờ đã đạt và cho qua nhầm. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Chỉ xảy ra khi bài đo hỏng im lặng, hiếm và lộ ra ở các bước khác; chỉ làm kết quả chấm lạc quan chứ không chạm dữ liệu người dùng.
  file: `_acceptance/siet-bai-kiem-hai-phan-tu/rang/ban-sao.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): E4 đọc số 145/241 từ tệp tóm tắt gõ tay, không lấy từ đầu ra của Playwright (r1 · tệp đã đổi)**
  Người dùng thấy gì: Con số đo trên máy kia nằm trong một tệp tóm tắt gõ tay, nên nếu gõ sai thì kết quả chấm vẫn qua. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Cách làm này đúng như hợp đồng đã duyệt; rủi ro chỉ là sai sót khi nhập tay và người chấm có thể đối chiếu nhật ký gốc.
  file: `_acceptance/siet-bai-kiem-hai-phan-tu/evidence/cho-tai-145-mini.txt`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 3 (assert hằng số trong khi lời hứa là quan hệ): withinMs toBe(15_000) không so với SWAP_LIMIT_MS (r1)**
  Người dùng thấy gì: Một bài kiểm nội bộ dùng con số gõ cứng nên có thể vẫn xanh khi hạn chờ bị đổi. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Chỉ làm một bài kiểm phụ kém nhạy trước thay đổi tương lai, không mất dữ liệu và đã có phép đo khác che.
  file: `tools/e2e_templates/e2e-templates.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert «chuỗi có mặt» thay cho «nêu đúng dòng»): chiều đỏ của kiem-diff không kiểm số dòng (r1)**
  Người dùng thấy gì: Khi bàn chấm bắt một chỗ sửa lạ, nó có thể chỉ sai dòng so với chỗ thật. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Lỗi vẫn được bắt và đỏ, chỉ khó tìm hơn một chút; không mất dữ liệu và người chấm tự tìm được.
  file: `_acceptance/siet-bai-kiem-hai-phan-tu/rang/kiem-diff.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (chuỗi có mặt thay quan hệ): kiểm «chỉ đọc ngăn khoá» luôn đúng khi biến tên là `locked` (r1)**
  Người dùng thấy gì: Một kiểm tra phụ của bàn chấm luôn cho qua nên không bắt được lỗi ở chỗ đó. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Đường kiểm chính vẫn bắt được cách bấm sai; phần rỗng chỉ là lớp bảo hiểm thứ hai nên hậu quả nhẹ.
  file: `_acceptance/siet-bai-kiem-hai-phan-tu/rang/quet-ngan.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng chỉ có điểm-case): quet-ngan bắt từng dòng theo regex, ma trận chỉ có bốn cách viết (r1)**
  Người dùng thấy gì: Phép quét tự động có thể bỏ sót một số cách viết khác khi bài kiểm bấm vào ngăn ảnh. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Chưa có chỗ nào thật sự lọt, chỉ là khả năng về sau; lộ ra khi bài đỏ oan nên ghi lại giới hạn là đủ.
  file: `_acceptance/siet-bai-kiem-hai-phan-tu/rang/quet-ngan.mjs`
  severity: low
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
