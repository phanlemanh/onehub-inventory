## Trong hợp đồng

- **doc-ci rejects reused CI runs that differ only in docs or wiki, so it goes red on nearly every branch tip**
  AC: AC-2
  file: `_acceptance/ve-sinh-bai-do-va-luat-cham/rang/doc-ci.mjs:56`
  severity: high
  source: bugs
  detail: When CI reuses an earlier run, `sameCode` checks that the reused commit and the measured commit have the same code. It runs `git diff --quiet` with only three exclusions: `_acceptance`, `PRODUCT-MAP.md` and `LO-TRINH.html`. CI decides when to reuse with `tools/ci_inputs.py` and `HEAVY_NOT_INPUTS="docs/** wiki/** *.md _acceptance/** LO-TRINH.html"` (ci.yml:21). So CI reuses `e2e-db` across commits that change only `docs/`, `wiki/` or root `*.md` files, and doc-ci then reports «lượt dùng lại ở <sha> có mã khác đầu nhánh» and exits 1. This is concrete on this branch: 01796ab2 and HEAD a7437eeb have the same CI key (`sha256:1fd392d0…` for both), but the diff with doc-ci's exclusions still lists `docs/superpowers/plans/…` and `wiki/log/…`. AGENTS.md has every task end with `make log` (a `wiki/log/` commit), so the last commit is usually docs-only. That makes E14 of bo-kiem-chung-khi-dang-nhap and E15 of khung-luoi-va-ngan-chi-tiet red at the pinned commit, even though the suite it checks is green. Also, `sameCode` catches every git error (for example a reused commit missing locally) and reports it as «mã khác» rather than exit 2.
  rationale: AC-2 đòi dữ liệu CI thật phải xanh; finding cho thấy trên nhánh này lượt dùng lại hợp lệ bị báo đỏ vì khác docs hoặc wiki.

- **The pinned range is not actually pinned: some modes read the moving working tree, and the tu-kiem-neo test hides this**
  AC: AC-10
  file: `_acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs:175`
  severity: medium
  source: bugs
  detail: AC-10 says the slice's own checks measure a fixed commit range from khoang.txt, but several reads ignore the range end (`dinh`) and use the current working tree: `mienPhi` checks `apply` with `const h = doc();` (line 175), not `doc(ROOT, dinh)`; `no()` reads `readNo()` (no.tsv) from the working tree but compares it with `doc(ROOT, dinh)`; `phepNang` reads `chay.sh` from `ROOT` (line 412), not from `dinh`. The committed khoang.txt also leaves `dinh` empty, so it falls back to HEAD. The no.tsv rule says a later PR that touches a listed record declares its paths and removes the line. After that: with `dinh` empty, `--chi-paths` counts that record and demands exactly one new fix line naming this slug, so it goes red; after `dinh` is pinned, `--no` reads the edited no.tsv against the old tree («thiếu dòng nợ»), and `--mien-phi` reads the edited evals. `kiem.mjs --tu-kiem-neo` (E10) does not catch this. On its copy it first writes `dinh` itself (line 62), and its later commit touches only a debt record and settle.ts, so it never checks the committed khoang.txt or the working-tree reads. E10 is green, but the checks can still break as the repo moves on.
  rationale: AC-10 đòi phép của lát đọc khoảng commit cố định; finding chỉ ra đỉnh khoảng để trống và vài lần đọc theo cây làm việc đang đổi.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E14 (bo-kiem-chung-khi-dang-nhap) silently drops the signed per-file test-count guard, which the owner was never shown**
  Người dùng thấy gì: Nếu ai đó xoá hoặc bỏ qua một bài kiểm thử đăng nhập, bộ kiểm chứng vẫn báo xanh. Chủ kho chưa được hỏi riêng về việc bỏ lớp bảo vệ này.
  Căn cứ: Hậu quả là một lớp canh mất thầm lặng chứ không làm hỏng dữ liệu người dùng; nên hỏi chủ kho thành một câu riêng, sửa sau không đắt.
  file: `_acceptance/bo-kiem-chung-khi-dang-nhap/evals.yaml`
  severity: high
  Đề xuất: new-contract

- **The check meant to block on CI also turns red for any unsigned record, not only signed ones**
  Người dùng thấy gì: Khi bước chặn được thêm vào CI, hồ sơ nháp của hàng kế tiếp có thể làm cổng đỏ dù chưa ký, và người làm phải khai vùng cho xong mới qua.
  Căn cứ: Chỉ gây vướng cho người làm, không ảnh hưởng người dùng cuối, và gỡ được ngay khi khai vùng; sửa lúc nào cũng rẻ.
  file: `_acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs`
  severity: medium
  Đề xuất: known-limits

- **doc-ci --tu-kiem prints DO and still exits 0 when the flaky break cannot be built**
  Người dùng thấy gì: Phép tự kiểm có thể báo xanh dù ca thử về việc chạy chập chờn không được dựng, nên lỗi ở phần này có thể không ai thấy.
  Căn cứ: Chỉ ảnh hưởng độ tin cậy của công cụ kiểm nội bộ, không chạm người dùng, và chỉ xảy ra khi nhật ký thật thiếu dòng tổng kết.
  file: `_acceptance/ve-sinh-bai-do-va-luat-cham/rang/doc-ci.mjs`
  severity: medium
  Đề xuất: known-limits

- **AC-4 measure lets an entry be dropped whenever it is missing at the base, not only when it never existed**
  Người dùng thấy gì: Phép đo có thể cho qua một mục vùng bị bỏ nhầm, nhưng hiện chưa có mục nào như vậy.
  Căn cứ: Chưa có dữ liệu sai thật, không ảnh hưởng người dùng, và nếu sau này xảy ra thì dễ phát hiện khi xem lại hồ sơ.
  file: `_acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs`
  severity: low
  Đề xuất: known-limits

- **E8 points to a red side 'E16t' that does not exist (it is E8t)**
  Người dùng thấy gì: Một dòng mô tả trong hồ sơ nghiệm thu trỏ nhầm tên bài kiểm, người đọc có thể mất thời gian tìm.
  Căn cứ: Chỉ là lỗi chữ trong tài liệu, không ảnh hưởng hành vi, và sửa bất cứ lúc nào cũng được.
  file: `_acceptance/ve-sinh-bai-do-va-luat-cham/evals.yaml`
  severity: low
  Đề xuất: wont-fix

- **doc-ci --tu-kiem drops the flaky break without failing and still exits 0**
  Người dùng thấy gì: Phép tự kiểm có thể báo xanh dù ca thử về việc chạy chập chờn bị bỏ qua mà không ai biết.
  Căn cứ: Chỉ làm yếu một công cụ kiểm nội bộ, không chạm người dùng cuối, và chỉ xảy ra khi nhật ký thiếu dòng tổng kết.
  file: `_acceptance/ve-sinh-bai-do-va-luat-cham/rang/doc-ci.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): các chế độ E1, E3–E7, E9 của kiem-vung.mjs không có bản phá nào cho «chiều đỏ» đã hứa**
  Người dùng thấy gì: Nhiều điều kiện báo đỏ của bộ kiểm vùng chưa từng được thử trên đồ hỏng, nên nếu viết sai thì vẫn xanh mà không ai biết.
  Căn cứ: Rủi ro là bộ kiểm im lặng khi lẽ ra phải báo, người dùng cuối không thấy ngay; thêm ca thử sau này khá rẻ nên đáng làm thành việc riêng.
  file: `_acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs`
  severity: medium
  Đề xuất: new-contract

- **Hình dạng 5 (tuyên quét cả lớp nhưng chỉ có vài ca): doc-ci.mjs nói «mỗi dòng đỏ được ghim bởi một bản phá» nhưng thiếu ca**
  Người dùng thấy gì: Một số lý do báo đỏ khi đọc kết quả CI chưa được thử trên đồ hỏng, nên chưa chắc chúng in đúng câu.
  Căn cứ: Chỉ làm yếu độ chắc của công cụ kiểm nội bộ, không chạm dữ liệu hay người dùng, và bổ sung ca thử sau này rẻ.
  file: `_acceptance/ve-sinh-bai-do-va-luat-cham/rang/doc-ci.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): --tu-kiem-neo chỉ đòi «vẫn xanh» sau commit sau đỉnh, không có đối chứng khoảng không neo**
  Người dùng thấy gì: Ca tự kiểm việc neo khoảng commit chưa chứng minh được là nó phân biệt khoảng có neo với không neo.
  Căn cứ: Chỉ làm yếu một ca thử nội bộ, không ảnh hưởng người dùng, và có thể bổ sung sau với chi phí thấp.
  file: `_acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 1 (đo chỉ dẫn thay vì đầu ra): cho-chay xanh khi buoc-ci.md có dòng soạn sẵn, không đo bước CI chạy thật**
  Người dùng thấy gì: Phép đo chỗ chạy phép chặn mới xem văn bản hướng dẫn, chưa chứng minh bước chặn chạy thật trong CI.
  Căn cứ: Bước CI còn chờ chủ kho thêm và lượt CI thật sẽ lộ ngay nếu thiếu, nên hậu quả nhẹ và tự thấy được.
  file: `_acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, danh sách điểm viết tay): --tu-kiem-neo quét «chính rang/» bằng danh sách 4 tệp**
  Người dùng thấy gì: Ba tệp công cụ không nằm trong phép quét cấm dùng nhánh chính, nên nếu chúng dùng nhầm thì không bị bắt.
  Căn cứ: Chỉ là khe hở nhỏ của công cụ nội bộ, không chạm người dùng, và thêm tệp vào danh sách quét rất rẻ.
  file: `_acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (thiếu phần tử): E7 nói «mọi lý do đúng» nhưng bỏ hồ sơ nợ thuộc phần (b) khỏi phép thử lý do**
  Người dùng thấy gì: Lý do nợ của một hồ sơ chưa được thử bằng cổng, dù dòng xanh nói mọi lý do đều đúng.
  Căn cứ: Chỉ một hồ sơ bị bỏ sót trong phép thử, không chạm người dùng, và bổ sung sau rất rẻ.
  file: `_acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
