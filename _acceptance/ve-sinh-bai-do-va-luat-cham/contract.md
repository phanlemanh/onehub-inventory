---
schema_version: 1
feature: Vệ sinh bài đo và luật chấm — ba luật chấm và luật thước vào kho, bớt phép nặng chạy lại trong làn ghim, sửa bài đo hỏng âm thầm theo bảng cả lớp, khai vùng tệp cho hồ sơ đã ký
slug: ve-sinh-bai-do-va-luat-cham
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [config]
status: draft
approved_by:
approved_at:
design_doc: _acceptance/ve-sinh-bai-do-va-luat-cham/design.md
---

# Acceptance Contract: ve-sinh-bai-do-va-luat-cham

## Context

Gói đề xuất sửa 28/11 (`.acceptance-runs/dieu-phoi-nen/goi-de-xuat-sua-2026-11-28.md`, mục A2–A8) được chủ kho «Duyệt gói»
(LUAT G-2811-109). Hàng này làm bốn phần (a)–(d) của gói, theo `design.md`. Lời duyệt gói không thay cổng này: đổi phép đã
ký và luật vào kho được quyết ở đây.

«Hồ sơ đã ký» = hồ sơ có `status: signed-off` hay `machine-cleared` trên main lúc làm. «Main lúc làm» = main sau khi VP11
(#136) gộp. «Tập miễn phí» như hợp đồng 28/11: hồ sơ mà bộ lọc `stale_scope: paths` chưa áp, và nếu khai vùng theo luật của
`design.md` thì `pre-merge-check --base <gốc của khoảng>` không nêu là cũ. Tập này tính bằng `rang/va.mjs` và cổng của kit.

## Criteria

### (a) Luật chấm

- AC-1: Given cây của PR và lời chủ kho ở câu «luật thứ tư», When đọc trang quyết định `wiki/decisions/*-luat-cham-bai-do.md`,
  Then trang có đúng các luật của `design.md`: L1–L3, cộng L4 nếu chủ kho chọn đưa vào. Mỗi luật có gốc (hàng, vòng), giá đo
  được và cách người chấm áp. Trang qua kiểm định dạng của kho (`make ontology`).
- AC-2: Given `AGENTS.md`, When đọc trên cây và so trong khoảng commit của PR (`rang/khoang.txt`), Then:
  - trên cây có đúng một dòng trỏ trang của AC-1;
  - trong khoảng ấy, PR chỉ thêm đúng dòng đó, không đổi dòng nào khác.

### (b) Ba phép nặng

- AC-3: Given lời chủ kho ở câu «ba phép nặng», When PR mở, Then các phép được xử lý đúng lối đã chọn:
  - (khuyên, K) E14 của `bo-kiem-chung-khi-dang-nhap` và E15 của `khung-luoi-va-ngan-chi-tiet` thôi chạy bộ trình duyệt tại
    máy. Chúng đọc việc `e2e-db` của GitHub trên đúng commit được ghim: xanh, chạy thật hay dùng lại một lượt cùng mã. E9 giữ
    nguyên.
  - (R) như K, và E9 lặp theo một biến môi trường, vắng thì 20 lần.
  - (N) không phép nào đổi.

  Với mọi lối: ngoài `cmd` và `expected` của phép được đổi, không trường nào của hai hồ sơ ấy đổi.
- AC-4: Given phép đọc CI của AC-3, When chạy trên dữ liệu CI thật và trên bản phá của chính dữ liệu ấy, Then dữ liệu thật
  xanh, và mỗi bản phá đỏ đúng thông điệp ghim: việc không xanh, chưa xong, thiếu việc, sai commit, lượt dùng lại có mã khác
  đầu nhánh.

### (c) Bài đo hỏng âm thầm

- AC-5: Given main lúc làm, When chạy lệnh quét ba lớp C1 (thước điểm-rẽ-nhánh), C2 (bài đọc kho đang sống) và C5 (mặc định
  rơi sang dãy khác), Then:
  - `bang-lop.tsv` có đúng một dòng cho mỗi phép lệnh quét thấy, với hồ sơ, phép, lớp, phán «hỏng» hay «ổn» kèm căn cứ;
  - bảng được commit trước commit sửa đầu tiên của hàng;
  - số «hỏng» đạt sàn theo đo của giám sát (C1 ≥ 12 hồ sơ, C2 ≥ 4 hồ sơ), hoặc bảng có dòng đối chiếu nói vì sao khác;
  - trên bản chép có cấy một phép mang mỗi dáng của mỗi lớp, lệnh quét thấy từng phép cấy;
  - mỗi phép «hỏng» đã được neo khoảng commit cố định hay điều kiện bất biến, và còn xanh trên main.

  C3 và C4 không có lệnh quét: hàng chỉ sửa các chỗ đã gom (AC-6, AC-7).
- AC-6: Given `migration-vai-chu-khong-sieu-cap` (C3), When đếm migration, Then các số tệp lấy từ cây, không viết cứng: trên
  bản chép có thêm một migration giả, phép vẫn xanh và in số mới; bản phá viết cứng số cũ thì đỏ.
- AC-7: Given năm chỗ của lớp C4, When chạy lượt đỏ của mỗi chỗ, Then mỗi lượt đỏ đi qua đúng đường của lỗi thật:
  - (i) ca `cach-ly-dich` của #135 đỏ trên CSDL nâng cấp dở;
  - (ii) VP11: số ô so màu in ra bằng số ô so thật, không còn ô so lưới với chính nó;
  - (iii) ca đỏ «vẽ lại ổ khoá» đọc một ổ khoá thật hiện lại trên trang, qua bộ đọc trang;
  - (iv) E8 của VP11 có lượt đỏ đã hứa: ghi một giá trị chưa hiểu thì bài đỏ;
  - (v) ca phá của #134 đưa biến mồi vào môi trường và để đúng đường mã thật ghi ra, không ghi thẳng vào tệp.
- AC-8: Given `tests/db/helpers.ts` (C5), When chạy với `DB_PORT` mà thiếu `DB_LANE`, Then lệnh dừng trước khi gọi
  `migrate.sh`, với câu nói tên biến thiếu. Một bài kiểm cho điều ấy, và mọi chỗ gọi trong kho đã đặt `DB_LANE`.
- AC-9: Given mọi hồ sơ đã ký mà hàng sửa, When so trong khoảng commit của PR, Then:
  - với hồ sơ của (b) và (c): không phép nào bị bỏ; số và thứ tự phép giữ nguyên; không kỳ vọng nào bị hạ ngoài đổi đã quyết
    ở AC-3. Vế cuối do một phép phán đoán đọc tệp diff mà phép máy sinh ra, kèm một tệp diff mồi có cấy một chỗ nới mà hội đồng
    phải gọi đúng tên;
  - với mọi hồ sơ của (b), (c) và (d): đúng một dòng mới `type: fix` trong `decisions.jsonl`, nêu tên hàng này, các phép được
    đổi và vì sao.
- AC-10: Given main lúc làm, When chạy E4, E6, E7 của `design-assembly-adopt-checks`, Then cả ba xanh. Bảng lớp ghi chúng là
  «đã sửa ở #136».

### (d) Khai vùng tệp

- AC-11: Given main lúc làm và tập miễn phí tính trên đó, When PR khai vùng cho tập ấy, Then với mỗi hồ sơ của tập bộ lọc của
  kit áp (`staleByPaths` trả `apply: true`), và `pre-merge-check --base <gốc của khoảng>` không nêu hồ sơ nào của tập là cũ.
- AC-12: Given mọi mục vùng hàng thêm hay đổi, When so với luật khai của `design.md` (bản 28/11), Then:
  - phép phán đoán chỉ nhận tệp trong `inputs` của nó;
  - phép gọi `rang/` chỉ nhận chính tệp ấy;
  - mục trỏ chỗ không còn được đổi đúng bảng đổi tên, hay bỏ khi chưa từng có;
  - không mục nào là `**`;
  - mọi mục được kit nhận (`phanLoaiMucPaths`).
- AC-13: Given `evals.yaml` của mọi hồ sơ chỉ được khai vùng (không thuộc b hay c), When so trong khoảng commit của PR, Then
  chỉ dòng `paths` đổi, theo byte và theo `parseEvals` của kit. Dòng nào không có mục phải đổi thì giữ nguyên từng byte, kể cả
  dấu nháy. Hồ sơ của (b), (c) được so ở AC-9.
- AC-14: Given lời chủ kho ở câu «phép chạy cả bộ», When khai, Then các phép chạy cả bộ của hồ sơ trong tập theo đúng lời ấy:
  - (khuyên) vùng = hợp vùng các phép khác của chính hồ sơ;
  - (lối khác) để nguyên, và hồ sơ vào danh sách nợ.

  Sổ của hàng có dòng gate1 ghi lời chủ kho cho câu này. Không dòng «máy đi theo khuyến nghị» nào thay cho lời ấy.
- AC-15: Given cây của PR, When đọc `no.tsv`, Then mỗi hồ sơ mà bộ lọc còn chưa áp có đúng một dòng với lý do thuộc ba loại:
  «vùng đã trôi từ ngày ký», «không ghim lại được», «theo câu phép chạy cả bộ». Lý do được thử chứ không chỉ đọc, và không hồ
  sơ nào đã áp có dòng.
- AC-16: Given cây của PR, When chạy `rang/kiem-vung.mjs`, Then lệnh thoát 0, in số hồ sơ đọc được, số đã áp, số trong danh
  sách nợ. Chiều đỏ trên bản chép:
  - hồ sơ ngoài danh sách mất vùng → đỏ, gọi tên hồ sơ và phép;
  - tệp đích của một mục vùng đổi tên → đỏ, gọi tên mục;
  - đọc được 0 hồ sơ → đỏ;
  - hồ sơ trong danh sách đã đủ → chỉ in một dòng nhắc, thoát 0.
- AC-17: Given lời chủ kho ở câu «chỗ chạy phép chặn», When PR mở, Then phép chặn chạy đúng chỗ đã chọn:
  - (khuyên) một bước trong việc `gate` của `.github/workflows/ci.yml`, sau bước tải kit, không `continue-on-error`, có một
    lượt CI thật thấy bước ấy chạy;
  - (lối khác) chỉ trong lượt chấm và lượt ghim của hồ sơ này, và `ci.yml` không đổi.

### Chung

- AC-18: Given các phép của chính hàng so «điều PR đổi», When chạy, Then chúng đọc khoảng commit cố định từ
  `rang/khoang.txt`, không đọc `origin/main` hay điểm rẽ của nhánh đang chạy. Một ca tự kiểm chạy chúng trên bản chép có thêm
  một commit sau đỉnh khoảng, commit ấy chạm vùng của chúng, và chúng vẫn xanh.

## Coverage

Trục: phần (a luật · b phép nặng · c bài đo hỏng · d vùng tệp) × loại tệp chạm (trang wiki · hướng dẫn kho · `evals.yaml`
của hồ sơ đã ký · `rang/` của hồ sơ đã ký · bài kiểm của kho · `ci.yml`) × chiều (xanh trên main · đỏ trên bản phá · không
nới).

- Trang wiki → AC-1; hướng dẫn kho → AC-2.
- `evals.yaml` đã ký → AC-3, AC-9, AC-13, AC-14.
- `rang/` đã ký → AC-5, AC-6, AC-7(i, v).
- Bài kiểm của kho → AC-7(ii–iv), AC-8.
- `ci.yml` → AC-17.
- Đỏ trên bản phá → AC-4, AC-6, AC-7, AC-16; không nới → AC-9, AC-13; xanh trên main → AC-5, AC-10, AC-11.
- Bài của chính hàng hỏng khi kho đổi → AC-18.

## Out of scope

- Thu hẹp vùng rộng có sẵn (`**`, `src/**`) của 45 hồ sơ, kể cả E12/E13 của `bo-kiem-chung-khi-dang-nhap`: việc này đổi nghĩa
  từng phép, để một hàng riêng.
- Ghim lại hồ sơ chỉ để khai vùng (lối A của bản 28/11).
- `ci.yml` dòng 39, 92 (bộ nặng bỏ qua PR nháp): việc của chủ kho.
- Sửa kit: dấu «đang ghim», ghim theo phép, ba ghi chú K1–K3. Chủ kho mở riêng ở kho kit.
- Sửa `LUAT.md` của đợt: G ghi luật «làn ghim nào chạm hồ sơ trong danh sách nợ thì khai vùng cùng PR».

## Notes

- Hạng T2. PR chạm `AGENTS.md` (mức high) nên chủ kho gộp. Nếu chọn bước CI ở AC-17, PR đổi thêm `.github/workflows/ci.yml`,
  cũng do chủ kho gộp. Máy không tự gộp PR này.
- Đổi phép đã ký: AC-3 đổi cách đo của hai phép, từ «chạy tại máy» sang «đọc kết quả CI cùng commit». AC-14 đổi nghĩa 18 phép
  chạy cả bộ ở 10 hồ sơ, từ «cả kho xanh» thành «phần hàng ấy đổi vẫn xanh». Cả hai do chủ kho quyết ở cổng này.
- Sửa ở AC-5–AC-8 chỉ siết hay neo. Phép nào phải nới để xanh thì dừng và hỏi, không sửa.
- Mỗi hồ sơ đã ký bị sửa phải ghim riêng. Làn ghim của hàng chạy lúc máy rảnh, hàng lộ trình được máy trước.
- Số đo trên main d14549be (sau VP11): 60 hồ sơ đã ký chưa hưởng bộ lọc; tập miễn phí 11 (lối hợp vùng) hay 9 (để nguyên);
  khoảng 16 hồ sơ phải ghim riêng ở (b)(c), khoảng 2–2,5 giờ máy. Lúc làm, các lệnh tính lại trên main khi ấy.
