# Thiết kế: PR phát hành tự động không chạy lại e2e-db khi không đổi đầu vào nào

Ngày: 2026-12-02 · Hồ sơ: `_acceptance/e2e-db-release-pr/` · Hạng: T2 · Mặt: CI

## Bài toán

PR 167 (gộp 02/12, abd7e67e) cho việc `e2e-db` trên pull request dùng lại lượt xanh khi PR chỉ đổi tệp trong
`E2E_DB_NOT_INPUTS`. Phiên phân tích CI đo 250 lượt và thấy PR phát hành tự động
(`release-please--branches--main--components--onehub-inventory`) là chỗ sót lớn nhất: PR ấy chỉ đổi
`.release-please-manifest.json` và `CHANGELOG.md`, nhưng tệp thứ nhất không có trong danh sách nên khoá đổi và việc chạy
trọn.

Đo lại 02/12 (`rang/do.py`, 22 lượt từ 28/11, 956 phút `e2e-db`):

| Cách                                                          | Lượt bỏ được                                             |
| ------------------------------------------------------------- | -------------------------------------------------------- |
| Danh sách hiện tại                                            | 0/22 — khoá khác main                                    |
| Thêm `.release-please-manifest.json` vào danh sách            | khoá trùng main 22/22, nhưng **0/22** lượt dùng lại được |
| Thêm như trên, và so khoá với chính commit main mà PR gộp vào | 22/22                                                    |

Vì sao dòng hai vẫn là 0: «dùng lại lượt xanh» cần lượt `e2e-db` của main trên cùng commit đã xong và đã lưu khoá.
Đo trên 22 lượt (`rang/thoi-diem.py`): release-please cập nhật PR 14–38 phút sau mỗi lần gộp; `e2e-db` của PR tìm lượt
xanh 4–9 phút sau đó (chờ `quick`); lượt `e2e-db` của main (39–60 phút) còn cần thêm 12–35 phút nữa mới xong. PR luôn
tìm trước khi main xong. Phiên phân tích đo thêm 9 lượt (378 phút) ở các PR khác cũng trượt vì cùng lý do.

## Hai phần

### Phần 1 — danh sách (máy quyết, theo số đo)

Thêm vào `E2E_DB_NOT_INPUTS`:

- `.release-please-manifest.json` — chỉ `release.yml` và `.repo-setup.json` nhắc tới nó; không mã nào `make ci-db` chạy đọc.
- `.repo-setup.json` — chỗ duy nhất trong mã `make ci-db` chạy nhắc tới nó là `tools/repo_ontology.py`
  `find_repo_root`, chỉ xét tệp có hay không, và đứng sau phép xét `ontology/` (thư mục luôn có ở gốc kho).

Giữ là đầu vào (đo được là `make ci-db` đọc):

- `.gitignore` — Tailwind 4 (`@tailwindcss/postcss` cho `src/app/globals.css`) bỏ qua tệp mà `.gitignore` nêu khi dò lớp
  CSS. Đo bằng `rang/gitignore.mjs`: hai tệp, mỗi tệp một lớp; thêm một tệp vào `.gitignore` thì bộ dò còn thấy một lớp.
  Đổi `.gitignore` đổi CSS mà bài kiểm ảnh đo.
- `tools/deploy/**` — `tests/db/mat-khau-vai-dang-nhap.db.test.ts` và `tests/db/vai-dang-nhap-thu.db.test.ts` nạp
  `tools/deploy/len-ban.mjs`.

Phần 1 một mình: PR phát hành vẫn chạy trọn (0 phút bớt). Nó đúng và vô hại, và là điều kiện cần của phần 2.

### Phần 2 — so với main mà PR gộp vào (câu hỏi cho chủ kho: Hỏi-1)

Việc `e2e-db` trên PR thêm một bước, sau bước tìm lượt xanh và chỉ khi bước ấy trượt:

1. Đọc cha thứ nhất của commit mà CI lấy về — commit gộp thử của PR. Cha ấy là main mà PR đang gộp vào. Không dùng
   `github.event.pull_request.base.sha`: giá trị ấy có thể cũ hơn main mà commit gộp thử chứa.
2. Lấy riêng commit ấy (`git fetch --depth=1`), tính khoá của nó bằng đúng danh sách và đúng công cụ.
3. Khoá bằng khoá của PR (PR không đổi đầu vào nào của `e2e-db` so với main ấy) → các bước nặng không chạy; dòng tóm
   tắt nói đúng sự thật: «e2e-db not run: no input changed from main <sha>; see the e2e-db run of main for that commit.»
   Không ghi và không lưu «lượt xanh» (`.heavy-ok`): chưa lượt nào xanh, lưu là tạo bằng chứng giả cho PR sau.
4. Không đọc được commit ấy, hay khoá khác → chạy trọn như hôm nay. Ngờ thì chạy.
5. PR đổi `.github/workflows/ci.yml` → bước này không bỏ qua. Danh sách `E2E_DB_NOT_INPUTS` nằm trong chính tệp ấy: nếu
   PR nới danh sách (thêm `src/**`) và đổi `src/a.ts`, so hai cây bằng danh sách của PR sẽ thấy trùng và bỏ qua nhầm. Đo
   ngày 02/12 trên kho tạm: đường dùng lại lượt xanh hôm nay vẫn chạy ở ca này (khoá của main tính bằng danh sách cũ),
   bước so với main không có chốt này thì bỏ qua. PR đổi tệp CI vẫn được dùng lại lượt xanh như hôm nay.

Không đổi: main luôn chạy trọn sau mỗi lần gộp (bước mới chỉ có ở `pull_request`); PR nháp vẫn bỏ qua; đường dùng lại
lượt xanh sẵn có giữ nguyên; `quick`, `gate`, `check`, `e2e`, `concurrency`, trần 90 phút.

Ô `e2e-db` xanh trên PR hôm nay nghĩa là «đã có một lượt xanh với đúng đầu vào này». Sau phần 2, ô ấy còn có thể nghĩa là
«không đổi đầu vào nào so với main; lượt main của commit ấy kiểm» — kể cả khi lượt main ấy còn đang chạy, sau này đỏ,
hoặc bị lần gộp kế huỷ. Đây là đổi luật CI, nên là câu hỏi cho chủ kho (Hỏi-1), không phải máy quyết.

- Khuyên: làm. Bớt ~950 phút máy mỗi 5 ngày ở PR phát hành, cộng một phần của 378 phút ở PR khác. Ô `e2e-db` trên PR vốn
  không chặn gộp (`check` chỉ chờ `quick`), và mọi đầu vào vẫn được kiểm trên main.
- Lối khác (a): chờ lượt main xong rồi dùng lại lượt xanh — giữ nghĩa cũ của ô và PR vẫn chạy khi main đỏ; giá: máy CI
  đứng chờ 12–35 phút mỗi lượt (bớt khoảng một nửa thay vì gần hết), cần thêm một bước hỏi GitHub về lượt main.
- Lối khác (b): chỉ làm phần 1 — giá: PR phát hành tiếp tục chạy trọn mỗi lần main đổi (~190 phút máy mỗi ngày đo được).

## Đo thế nào

- Bài ghim `tests/ci-yml-patch.test.ts` thêm các khối «(PH-n)»: ma trận tệp × khoá có thêm sáu dòng; hình của bước mới;
  điều kiện của các bước nặng; và chạy thật đoạn lệnh của bước mới, rút từ chính `ci.yml`, trên kho git tạm có commit gộp
  (sáu ca viết trước, gồm ca main đã tiến xa hơn `base.sha`, ca không đọc được main và ca PR nới danh sách).
- `rang/gitignore.mjs` (Tailwind đọc `.gitignore`), `rang/repo-setup.py` (chỗ duy nhất nhắc `.repo-setup.json`),
  `rang/do.py` (22 lượt thật), `rang/thoi-diem.py` (giờ của từng lượt), `rang/same.py` (ci.yml chỉ đổi đúng các dòng viết trước), và lệnh ghi vết của hồ sơ
  `e2e-db-narrow-on-pr` chạy với danh sách mới.

## Ngoài phạm vi

- Cho bước mới chờ lượt main xong rồi dùng lại lượt xanh — là lối khác (a) của Hỏi-1; chỉ làm khi chủ kho chọn nó.
- Bỏ CI trên PR phát hành bằng điều kiện theo tên nhánh — buộc vào một nhánh, không phủ 9 lượt PR khác.
- Sửa `tools/ci_inputs.py` (tệp repo-setup quản), đổi `HEAVY_NOT_INPUTS` hay việc `e2e`.
