---
schema_version: 1
feature: Vệ sinh bài đo, lát 1 — bớt ba phép nặng chạy lại trong làn ghim và khai vùng tệp cho hồ sơ đã ký
slug: ve-sinh-bai-do-va-luat-cham
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [config]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-05
design_doc: _acceptance/ve-sinh-bai-do-va-luat-cham/design.md
---

# Acceptance Contract: ve-sinh-bai-do-va-luat-cham

## Context

Gói đề xuất sửa 28/11 (`.acceptance-runs/dieu-phoi-nen/goi-de-xuat-sua-2026-11-28.md`, mục A2–A8) được chủ kho «Duyệt gói»
(LUAT G-2811-109) với hàng V gồm bốn phần (a)–(d). Hợp đồng bốn phần có 18 tiêu chí, vượt trần 12 của kit. Vì vậy hàng tách
hai lát (G-2911-7), trình trong cùng một lần ngồi:

- lát này làm (b) ba phép nặng và (d) khai vùng tệp;
- lát `luat-cham-va-bai-do-hong` làm (a) luật chấm và (c) bài đo hỏng âm thầm.

Lời duyệt gói không thay cổng này: đổi phép đã ký được quyết ở đây.

«Hồ sơ đã ký» = hồ sơ có `status: signed-off` hay `machine-cleared` trên main lúc làm. «Tập miễn phí» = hồ sơ mà bộ lọc
`stale_scope: paths` chưa áp, và nếu khai vùng theo luật của `design.md` thì `pre-merge-check --base <gốc của khoảng>` không
nêu là cũ. Tập tính bằng `rang/va.mjs` và cổng của kit, trên cây của chính PR.

## Criteria

### (b) Ba phép nặng

- AC-1: Given lời chủ kho ở câu «ba phép nặng», When PR mở, Then các phép được xử lý đúng lối đã chọn:
  - (khuyên, K) E14 của `bo-kiem-chung-khi-dang-nhap` và E15 của `khung-luoi-va-ngan-chi-tiet` thôi chạy bộ trình duyệt tại
    máy. Chúng đọc việc `e2e-db` của GitHub trên đúng commit được ghim: xanh, chạy thật hay dùng lại một lượt cùng mã. E9 giữ
    nguyên.
  - (R) như K, và E9 lặp theo một biến môi trường, vắng thì 20 lần.
  - (N) không phép nào đổi.

  Với lối K và R, làn ghim của hai hồ sơ ấy từ nay phải chạy SAU khi GitHub chạy xong trên đúng bản (như #134 hôm qua phải
  chờ GitHub rồi mới chấm); đổi lại mỗi làn bớt khoảng 35 phút máy.

  Với mọi lối: ngoài `cmd` và `expected` của phép được đổi, không trường nào của hai hồ sơ ấy đổi. Mỗi hồ sơ bị đổi có đúng
  một dòng mới `type: fix` trong `decisions.jsonl`, nêu tên hàng này, phép được đổi và vì sao.
- AC-2: Given phép đọc CI của AC-1, When chạy trên dữ liệu CI thật và trên bản phá của chính dữ liệu ấy, Then dữ liệu thật
  xanh, và mỗi bản phá đỏ đúng thông điệp ghim: việc không xanh, chưa xong, thiếu việc, sai commit, lượt dùng lại có mã khác
  đầu nhánh.

### (d) Khai vùng tệp

- AC-3: Given tập miễn phí tính trên cây của PR, When PR khai vùng cho tập ấy, Then với mỗi hồ sơ của tập bộ lọc của kit áp
  (`staleByPaths` trả `apply: true`), và `pre-merge-check --base <gốc của khoảng>` không nêu hồ sơ nào của tập là cũ.
- AC-4: Given mọi mục vùng hàng thêm hay đổi, When so với luật khai của `design.md`, Then:
  - phép phán đoán chỉ nhận tệp trong `inputs` của nó;
  - phép gọi `rang/` chỉ nhận chính tệp ấy;
  - mục trỏ chỗ không còn được đổi đúng bảng đổi tên, hay bỏ khi chưa từng có;
  - không mục nào là `**`;
  - mọi mục được kit nhận (`phanLoaiMucPaths`).
- AC-5: Given `evals.yaml` của mọi hồ sơ chỉ được khai vùng (không thuộc AC-1), When so trong khoảng commit của PR, Then:
  - chỉ dòng `paths` đổi, theo byte và theo `parseEvals` của kit;
  - dòng nào không có mục phải đổi thì giữ nguyên từng byte, kể cả dấu nháy;
  - mỗi hồ sơ có đúng một dòng mới `type: fix` trong `decisions.jsonl`, nêu đã khai gì và vì sao, và không tệp nào khác dưới
    thư mục hồ sơ ấy đổi.
- AC-6: Given lời chủ kho ở câu «phép chạy cả bộ», When khai, Then các phép chạy cả bộ của hồ sơ trong tập theo đúng lời ấy:
  - (khuyên) vùng = hợp vùng các phép khác của chính hồ sơ;
  - (lối khác) để nguyên, và hồ sơ vào danh sách nợ.

  Sổ của hàng có dòng gate1 ghi lời chủ kho cho câu này. Không dòng «máy đi theo khuyến nghị» nào thay cho lời ấy.
- AC-7: Given cây của PR, When đọc `no.tsv`, Then mỗi hồ sơ mà bộ lọc còn chưa áp có đúng một dòng với lý do thuộc bốn loại:
  «vùng đã trôi từ ngày ký», «không ghim lại được», «theo câu phép chạy cả bộ», «phần (b) giữ nguyên vùng» (chỉ hai hồ sơ
  của AC-1, vì AC-1 cấm đổi vùng của chúng). Lý do được thử chứ không chỉ đọc, và không hồ sơ nào đã áp có dòng.
- AC-8: Given cây của PR, When chạy `rang/kiem-vung.mjs`, Then lệnh thoát 0, in số hồ sơ đọc được, số đã áp, số trong danh
  sách nợ. Chiều đỏ trên bản chép:
  - hồ sơ ngoài danh sách mất vùng → đỏ, gọi tên hồ sơ và phép;
  - tệp đích của một mục vùng đổi tên → đỏ, gọi tên mục;
  - đọc được 0 hồ sơ → đỏ;
  - hồ sơ trong danh sách đã đủ → chỉ in một dòng nhắc, thoát 0.
- AC-9: Given lời chủ kho ở câu «chỗ chạy phép chặn», When PR mở, Then phép chặn chạy đúng chỗ đã chọn, và máy không sửa
  tệp nào dưới `.github/workflows/`:
  - (khuyên) bước CI do chủ kho thêm: mô tả PR có sẵn đoạn bước (một bước trong việc `gate`, sau bước tải kit, không
    `continue-on-error`); khi ông đã thêm, phép đo thấy bước ấy và một lượt CI thật thấy nó chạy;
  - (lối khác 1) trong `make check`: một đích mới gọi phép kiểm, và trên máy không có kit thì in một dòng «không có kit — bỏ
    qua»;
  - (lối khác 2) chỉ trong lượt chấm và lượt ghim của hồ sơ này; `ci.yml` và `Makefile` không đổi.

### Chung

- AC-10: Given các phép của chính lát so «điều PR đổi», When chạy, Then chúng đọc khoảng commit cố định từ
  `rang/khoang.txt`, không đọc `origin/main` hay điểm rẽ của nhánh đang chạy. Một ca tự kiểm chạy chúng trên bản chép có thêm
  một commit sau đỉnh khoảng, commit ấy chạm vùng của chúng, và chúng vẫn xanh.

## Coverage

Trục: phần (b phép nặng · d vùng tệp) × loại tệp chạm (`evals.yaml` của hồ sơ đã ký · `rang/` của hồ sơ đã ký · `ci.yml` ·
tệp của chính lát) × chiều (xanh trên main · đỏ trên bản phá · không đổi ngoài điều đã quyết).

- `evals.yaml` đã ký → AC-1, AC-5, AC-6; `rang/` đã ký → AC-1 (`chay.sh` của khung lưới).
- `ci.yml` → AC-9; tệp của chính lát → AC-7, AC-8, AC-10.
- Đỏ trên bản phá → AC-2, AC-8; không đổi ngoài điều đã quyết → AC-1, AC-4, AC-5; xanh trên main → AC-3.
- Bài của chính lát hỏng khi kho đổi → AC-10.

## Out of scope

- Phần (a) luật chấm và (c) bài đo hỏng âm thầm: lát `luat-cham-va-bai-do-hong`.
- Thu hẹp vùng rộng có sẵn (`**`, `src/**`) của 45 hồ sơ, kể cả E12/E13 của `bo-kiem-chung-khi-dang-nhap`: việc này đổi nghĩa
  từng phép, để một hàng riêng.
- Ghim lại hồ sơ chỉ để khai vùng (lối A của bản 28/11).
- `ci.yml` dòng 39, 92 (bộ nặng bỏ qua PR nháp): việc của chủ kho.
- Sửa kit: dấu «đang ghim», ghim theo phép, các ghi chú K1–K5. Chủ kho mở riêng ở kho kit.
- Sửa `LUAT.md` của đợt: G ghi luật «làn ghim nào chạm hồ sơ trong danh sách nợ thì khai vùng cùng PR».

## Known limits

Chủ kho chọn «thu phạm vi» ngày 05/12 (lối 1 của thẻ sau lượt chấm thứ ba). Tiêu chí AC-3 giữ nguyên chữ; chỉ phép đo
chiều đỏ của nó ra khỏi lượt chấm:

- AC-3, bản phá của phép tập miễn phí (E3t, khai `status: not-run`): bản phá chọn hồ sơ để phá từ các hồ sơ được khai vùng
  trong khoảng, không từ tập miễn phí mà phép đo tự tính lại trên main. Sau làn ghim lại ngày 05/12 tập ấy chỉ còn 2 hồ sơ,
  hồ sơ bị phá không còn trong tập, nên phép đo vẫn xanh và bản phá đỏ sai chỗ (lượt 2 và 3). Chiều xanh của AC-3 vẫn được
  chấm bằng E3; chiều đỏ không còn bằng chứng máy trong lượt chấm này.

Cùng lần ký lại, AC-7 thêm lý do nợ thứ tư «phần (b) giữ nguyên vùng»: hồ sơ `khung-luoi-va-ngan-chi-tiet` được ghim lại
ngày 05/12 nên lý do «vùng đã trôi» không còn đúng, mà AC-1 cấm hàng này đổi vùng của nó.

## Notes

- Hạng T2, mức medium (mặc định của `governance/autonomy.yaml`): người gộp, máy không tự gộp. Máy không sửa
  `.github/workflows/` (tệp của người, G-2911-8). Lối «make check» của AC-9 đổi `Makefile` hay `mk/`: hai tệp ấy thuộc vùng T3
  và mức high, nên chọn lối ấy thì lát lên hạng T3.
- Đổi phép đã ký: AC-1 đổi cách đo của hai phép, từ «chạy tại máy» sang «đọc kết quả CI cùng commit». AC-6 đổi nghĩa phép chạy cả bộ, từ «cả kho xanh»
  thành «phần hàng ấy đổi vẫn xanh»: 18 phép ở 10 hồ sơ về lâu dài; trong lát này 4 phép ở 2 hồ sơ của tập miễn phí
  (`bien-do-sau-xoay-mat-khau`, `dat-khoa-cau-hoi-hien`), 8 hồ sơ kia ở danh sách nợ. Cả hai do chủ kho quyết ở cổng này.
- Ghim riêng sau khi làm: hai hồ sơ của AC-1, một lần, ước khoảng 40 phút máy với lối K (27 phút phép đo sau khi bớt hai phép
  nặng, cộng ba bộ chung 14 phút; số của làn 28/11). Chọn lối N thì không hồ sơ nào phải ghim. Hồ sơ của tập miễn phí vào diff
  mà không cũ.
- Với lối K, kết quả là của máy GitHub (Linux), không còn của máy chấm. Việc `e2e-db` hôm nay không nằm trong các việc bắt
  buộc để gộp; từ nay nó đỏ hay quá giờ thì chặn việc ghim hai hồ sơ này.
- Số đo trên main d14549be (sau VP11, `do-29-11.md`): 60 hồ sơ đã ký chưa hưởng bộ lọc; tập miễn phí 11 (lối hợp vùng) hay
  9 (để nguyên). Với hai tệp của #134: 5 trong 8 hồ sơ của VP11 đã thoát nếu có vùng tệp. Lúc làm, các lệnh tính lại trên main
  khi ấy.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-05:
  - Ngoài-1: Phép kiểm có thể tin một câu trả lời do máy tự viết như thể chủ kho cho phép sửa tệp CI. Hôm nay lời trong sổ là của chủ kho nên không sai, nhưng về sau có thể lọt.
  - Ngoài-2: Nếu công cụ kiểm tra gặp lỗi nội bộ, phép kiểm có thể báo nhầm là không hồ sơ nào bị cũ. Người dùng có thể tưởng đã an toàn trong khi chưa kiểm được gì.
  - Ngoài-3: Khi nhánh chưa cập nhật theo bản chính mới nhất, phép đọc kết quả CI có thể báo đỏ dù CI thật đã xanh. Người làm phải lấy bản chính về rồi chạy lại.
  - Ngoài-4: Nếu ai đó đổi câu thông báo trong CI, bài kiểm vẫn xanh dù bộ đọc không còn hiểu được câu mới. Phép đọc kết quả CI có thể âm thầm hỏng về sau.
  - Ngoài-6: Phép quét xác nhận không có chỗ nào đọc nhánh chính, nhưng chưa từng được thử xem có bắt được khi cài thật một chỗ như vậy. Có thể báo an toàn nhầm.
  - Ngoài-8: Bài kiểm chỉ xem vài chuỗi có mặt, chưa so đủ cả danh sách đầu vào của CI. Nếu bộ đọc bỏ sót dòng, khoá tính ra có thể lệch CI mà không ai thấy.
  - Ngoài-9: Sau này có người thêm một hồ sơ vào danh sách nợ với lý do tuỳ ý thì bước kiểm trên CI vẫn cho qua, dù hồ sơ đó thiếu vùng tệp. Chỉ ảnh hưởng độ chặt của lưới về sau, không ảnh hưởng người dùng cuối.
  - Ngoài-10: Nếu sau này ai đó sửa bộ đọc kết quả CI, phép đo của hai hồ sơ ấy không tự bị coi là cũ. Một lỗi trong bộ đọc có thể không bị phát hiện cho đến lần ghim lại kế tiếp.
  - Ngoài-12: Mã của hai công cụ kiểm dùng tên và chú thích tiếng Việt, trái quy ước viết bằng tiếng Anh của kho. Người dùng cuối không thấy gì.
  - Ngoài-13: Khi máy chấm thiếu một commit của nhánh chính, phép đo báo đỏ như thể đo ra lỗi thật, thay vì báo không chạy được. Người chấm có thể tưởng hồ sơ hỏng trong khi chỉ thiếu dữ liệu.
  - Ngoài-15: Kết quả kiểm việc bỏ một mục vùng tệp có thể khác nhau giữa các máy, tuỳ máy đó giữ những nhánh nào. Có thể gây báo đỏ nhầm trên máy khác.
  - Ngoài-16: Nếu ai đổi chữ trong dòng báo của CI, bài kiểm vẫn xanh nhưng bộ đọc thật có thể đọc hỏng. Phép đo hai hồ sơ có thể báo sai mà không ai hay.
  - Ngoài-17: Phép đo chỉ xác nhận bước kiểm đã được ghi vào cấu hình CI, chưa xác nhận bước đã chạy thật và thoát tốt. Cho đến khi có lượt CI thật, lưới này chưa được chứng minh chạy.
  - Ngoài-18: Một trường hợp báo đỏ của bước kiểm CI chưa có bài thử riêng, nên nếu nó hỏng thì có thể không ai thấy ngay. Người dùng cuối không bị ảnh hưởng.
  - Ngoài-19: Một nhánh báo đỏ của phép chặn thiếu vùng tệp chưa có bài thử riêng. Nếu nhánh đó hỏng, có thể không ai biết.
  - Ngoài-20: Bài kiểm chỉ xác nhận vài chuỗi có mặt, chưa chứng minh danh sách đọc ra trùng hệt danh sách CI dùng. Nếu hai danh sách lệch nhau, phép đo có thể coi hai lượt CI là cùng đầu vào khi chúng không phải.
