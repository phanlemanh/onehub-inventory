# Review findings: siet-bai-kiem-hai-phan-tu (round 1)

## Trong hợp đồng

- **E6 ignores the bench's verdict that the hidden h1 copy was not held long enough** — `_acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh:163` · medium · AC: AC-6
  In the E6 branch, the measuring run is `$B --ban moi --dieu-kien "$dk" -- npx playwright test tests/e2e/do-trung.spec.ts ... 2>&1 | grep -E "^TRUNG|không giữ"`. Nothing records whether that run succeeded: there is no `|| fail=1` and no check like `held()`. For khoi-h1-800, ban-sao.mjs `khongGiu` returns exit 1 with «không giữ được khối (N ms)» when the overlap is under 700 ms. chay.sh prints that line and keeps going, so E6 can still exit 0 when its hidden-h1 condition did not hold for 800 ms. The khoi-h1-muon measure is never gated at all. Its name does not end in `-800`, and the frame.spec runs print no TRUNG line, so `khongGiu` never applies to them. E1 and E2 gate the same kind of measure through `held()`, which fails on a missing or low value, and E4 gates it through `expect xanh`. E6 is the only step that drops the bench's own failure. The fix is to run the E6 measure through `expect xanh` or a `held`-style check, the way E4 does.
- **Hình dạng 4 (assertion âm tính một mình, không ghim thông điệp): ca tieu-de-12s của E6 đạt với bất kỳ lần đỏ nào** — `_acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh:180` · high · AC: AC-6
  E6 chạy `$B --ban $ban --dieu-kien tieu-de-12s -- npx playwright test $FRAME -g "$T282"` rồi kết luận `if [ $code -ne 0 ]; then echo "đạt: ... tieu-de-12s đỏ"`. Dòng này không ghim thông điệp và cũng không đối chứng dương. Chỗ khác trong E6 thì dùng red_with/red_n để ghim lý do. Đầu evals.yaml có ghi «A red counts only with its pinned reason», vậy mà ở đây mọi mã khác 0 đều được tính là đạt. Ví dụ: ban-sao.mjs trả 1 khi «điều kiện không đặt được» (chuỗi `const SLOW_MS = 4000;` đổi hay mất), server không lên, hay bài đỏ ở assertSkeletonAfterOneSecond trước bước chờ tiêu đề. Phép đo vì thế không chứng được lời hứa «tiêu đề tới 12 giây thì bản mới đỏ như bản cũ» do đúng hạn TITLE_MS/toHaveText. Thiếu ghim một chuỗi như `Timed out`/`toBeLessThan`/`toHaveText`, kèm kiểm rằng dòng «dieu kien: tieu-de-12s» đã in ra.
- **Hình dạng 6 (đo cây khác cây đang kiểm): bằng chứng mini đo ở 19b86fe53, bộ gác chỉ xem tools/e2e_templates trong khi src/components/candidate đã đổi** — `_acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh:150` · medium · AC: AC-4
  Bộ gác `git diff --quiet "$moi_sha" HEAD -- tools/e2e_templates` là chỗ duy nhất nối số 241/0 của mini với HEAD. Thế nhưng `paths` của E4 trong evals.yaml có `src/components/candidate/**`, và `git diff 19b86fe53 HEAD` cho thấy src/components/candidate/framed-list.tsx đã đổi sau commit ấy (gộp main fe0605834: controlBesideName, đổi lớp của các cột). Đây là thành phần dựng vùng chờ tải mà cho-tai đo. E4 vì vậy chấp nhận kết quả chạy trên một cây khác cây đang kiểm mà không phát hiện. Bộ gác cần phủ đủ các đường trong `paths` của E4, hoặc phải chạy lại ở HEAD.
- **Hình dạng 2 (bản chép tay thay cho mã gốc): ca «doc-ngay cu» tự viết lại cách đọc của gốc nhánh và đổi luôn vị từ** — `_acceptance/siet-bai-kiem-hai-phan-tu/rang/doc-ngay.pw.ts:41` · medium · AC: AC-1
  Chiều đỏ của E2 dựa trên ca `doc-ngay cu`, kèm lời tự nhận là «verbatim from tests/e2e-db/anh-can-quyen.spec.ts:104-105 at the merge-base». Thực tế đây là bản chép tay chạy dưới `--ban moi`, không lấy tệp ở gốc nhánh (`--ban cu`), và không có bước nào so bản chép với `git show <base>:...`. Bản chép cũng khác gốc ở phép kiểm: gốc dùng `out.viewInternal = (await tiles(page).count()) > 0`, còn ca này dùng `expect(got).toBe(want)`, so với số trên nút ngăn. Dưới giu-ngan-800, vị từ `> 0` của gốc vẫn xanh, nên «cu đỏ 3/3» chỉ chứng vị từ do bàn chấm tự chọn đỏ, không chứng rằng cách đọc của gốc nhánh bị bắt.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E2 trong evals.yaml vẫn ghi «đúng một chỗ chỉ đọc», còn phép quét bắt buộc đúng hai chỗ**
  Người dùng thấy gì: Câu mô tả trong hồ sơ chấm nói một chỗ còn bàn chấm kiểm hai chỗ, nên người đọc kết quả có thể thấy hai con số không khớp. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Chỉ là lệch chữ trong tài liệu chấm, không làm sản phẩm sai và không che lỗi nào; ghi lại là đủ, sửa chữ rất rẻ khi có dịp.
  file: `_acceptance/siet-bai-kiem-hai-phan-tu/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Chèn TITLE_MS giữa JSDoc của pageShown và hàm, nên khối doc ấy không còn gắn với pageShown**
  Người dùng thấy gì: Một đoạn chú thích trong bài kiểm bị gắn nhầm chỗ nên người sửa bài sau này đọc gợi ý kém hơn. Người dùng cuối không thấy gì.
  Căn cứ: Không ảnh hưởng người dùng hay kết quả chấm; chi phí sửa nhỏ nhưng lợi ích gần bằng không nên chấp nhận.
  file: `tests/e2e/frame.spec.ts`
  severity: low
  Đề xuất: wont-fix

- **blocksGone viết lại phép chờ khối stream ẩn mà pageReady đã có; bộ chọn bị chép ba nơi, hạn 5 giây trái với SETTLE_MS**
  Người dùng thấy gì: Cùng một cách nhận biết khối chờ bị chép ở ba nơi, nên sau này đổi một nơi mà quên nơi khác thì bài kiểm có thể đỏ oan. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Rủi ro chỉ xuất hiện khi có thay đổi sau này và chỉ làm bài kiểm đỏ chứ không mất dữ liệu; tự lộ ra khi chạy nên ghi lại là đủ.
  file: `tools/e2e_templates/settle.ts`
  severity: low
  Đề xuất: known-limits

- **E4 hứa «in số đếm» hai khung chờ cho bản cũ, nhưng bàn chấm không in số đếm nào**
  Người dùng thấy gì: Khi chấm bản cũ, bàn chấm không in ra số khung chờ như hồ sơ hứa, nên người xem kết quả phải tự suy ra lý do đỏ. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Chỉ thiếu một dòng thông tin phụ khi đọc kết quả, kết luận đỏ hay xanh vẫn đúng; sửa chữ mô tả rẻ hơn nhiều so với lợi ích.
  file: `_acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh`
  severity: low
  Đề xuất: known-limits

- **ban-sao treats a missing TRUNG line as a hold that succeeded**
  Người dùng thấy gì: Nếu dòng số đo không in ra, bàn chấm có thể coi như điều kiện chờ đã đạt và cho qua nhầm. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Chỉ xảy ra khi bài đo hỏng im lặng, hiếm và lộ ra ở các bước khác; chỉ làm kết quả chấm lạc quan chứ không chạm dữ liệu người dùng.
  file: `_acceptance/siet-bai-kiem-hai-phan-tu/rang/ban-sao.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): E4 đọc số 145/241 từ tệp tóm tắt gõ tay, không lấy từ đầu ra của Playwright**
  Người dùng thấy gì: Con số đo trên máy kia nằm trong một tệp tóm tắt gõ tay, nên nếu gõ sai thì kết quả chấm vẫn qua. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Cách làm này đúng như hợp đồng đã duyệt; rủi ro chỉ là sai sót khi nhập tay và người chấm có thể đối chiếu nhật ký gốc.
  file: `_acceptance/siet-bai-kiem-hai-phan-tu/evidence/cho-tai-145-mini.txt`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 3 (assert hằng số trong khi lời hứa là quan hệ): withinMs toBe(15_000) không so với SWAP_LIMIT_MS**
  Người dùng thấy gì: Một bài kiểm nội bộ dùng con số gõ cứng nên có thể vẫn xanh khi hạn chờ bị đổi. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Chỉ làm một bài kiểm phụ kém nhạy trước thay đổi tương lai, không mất dữ liệu và đã có phép đo khác che.
  file: `tools/e2e_templates/e2e-templates.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert «chuỗi có mặt» thay cho «nêu đúng dòng»): chiều đỏ của kiem-diff không kiểm số dòng**
  Người dùng thấy gì: Khi bàn chấm bắt một chỗ sửa lạ, nó có thể chỉ sai dòng so với chỗ thật. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Lỗi vẫn được bắt và đỏ, chỉ khó tìm hơn một chút; không mất dữ liệu và người chấm tự tìm được.
  file: `_acceptance/siet-bai-kiem-hai-phan-tu/rang/kiem-diff.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (chuỗi có mặt thay quan hệ): kiểm «chỉ đọc ngăn khoá» luôn đúng khi biến tên là `locked`**
  Người dùng thấy gì: Một kiểm tra phụ của bàn chấm luôn cho qua nên không bắt được lỗi ở chỗ đó. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Đường kiểm chính vẫn bắt được cách bấm sai; phần rỗng chỉ là lớp bảo hiểm thứ hai nên hậu quả nhẹ.
  file: `_acceptance/siet-bai-kiem-hai-phan-tu/rang/quet-ngan.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng chỉ có điểm-case): quet-ngan bắt từng dòng theo regex, ma trận chỉ có bốn cách viết**
  Người dùng thấy gì: Phép quét tự động có thể bỏ sót một số cách viết khác khi bài kiểm bấm vào ngăn ảnh. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Chưa có chỗ nào thật sự lọt, chỉ là khả năng về sau; lộ ra khi bài đỏ oan nên ghi lại giới hạn là đủ.
  file: `_acceptance/siet-bai-kiem-hai-phan-tu/rang/quet-ngan.mjs`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/14 lỗi rơi vào file không bộ đo nào phủ (_acceptance/siet-bai-kiem-hai-phan-tu/evals.yaml, _acceptance/siet-bai-kiem-hai-phan-tu/evidence/cho-tai-145-mini.txt) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
