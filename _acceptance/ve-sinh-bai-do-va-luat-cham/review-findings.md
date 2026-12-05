# Review findings: ve-sinh-bai-do-va-luat-cham (round 3)

## Trong hợp đồng

- **Hình dạng 4 (khẳng định âm tính một mình, không đối chứng dương): E10 --tu-kiem-neo coi «vẫn xanh» là bằng chứng E1 tôn trọng neo, và phép quét không có ca gài sẵn** — `_acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs:325` · medium · AC: AC-10
  (a) Commit thêm sau đỉnh chỉ chạm `_acceptance/<hồ sơ nợ>/evals.yaml` và `tools/e2e_templates/settle.ts` (dòng 326-327). Nhưng phepNang() (E1) chỉ đọc `_acceptance/bo-kiem-chung-khi-dang-nhap/` và `_acceptance/khung-luoi-va-ngan-chi-tiet/` (kiem-vung.mjs dòng 454-490). Commit ấy vì vậy nằm ngoài vùng E1 đọc: E1 vẫn xanh dù có đọc neo đỉnh hay không. Phép đối chứng «bỏ neo thì đỏ» chỉ có cho E5 (dòng 342-347). E1 và E3 không có ca dương nào chứng tỏ chúng sẽ thấy commit sau đỉnh nếu không neo. (b) Phép quét tĩnh `origin/main`, `merge-base`, `@{u}` (dòng 306-315) chỉ khẳng định «0 phép đọc». Không có ca nào gài sẵn một dòng vi phạm để thấy bộ quét đỏ được. Kết quả «0» không phân biệt được «không vi phạm» với «bộ quét không bắt được». Ví dụ, đối số tách rời `"origin", "main"` trong mảng execFileSync sẽ lọt qua `code.includes("origin/main")`.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **A required CI check now runs code from one acceptance record's folder, which the repo's own config treats as not run by CI**
  Người dùng thấy gì: Một bước kiểm tra bắt buộc trên mỗi PR dựa vào mã nằm trong thư mục hồ sơ nghiệm thu. Nếu sau này hồ sơ ấy bị dọn hay lưu trữ thì kiểm tra tự động sẽ đỏ, nhưng người dùng cuối không thấy gì.
  Căn cứ: Chỉ ảnh hưởng đội làm việc khi dọn kho về sau, không mất dữ liệu, và lúc đó có thể chuyển chỗ rồi chạy lại nên ghi lại là đủ.
  file: `.github/workflows/ci.yml`
  severity: medium
  Đề xuất: known-limits

- **New tooling run by CI and unit tests uses Vietnamese identifiers, comments and log lines**
  Người dùng thấy gì: Công cụ kiểm tra dùng tên và dòng báo bằng tiếng Việt thay vì tiếng Anh theo quy ước. Người dùng cuối không bị ảnh hưởng, chỉ người đọc mã thấy không đồng nhất.
  Căn cứ: Chỉ là chuyện quy ước đặt tên, không ảnh hưởng người dùng hay dữ liệu, và đổi tên hàng loạt tốn công hơn nhiều so với lợi ích.
  file: `_acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs`
  severity: low
  Đề xuất: wont-fix

- **doc-ci.mjs crashes unhandled when the reused run's commit is not in the local clone, unlike the main path, which fetches it**
  Người dùng thấy gì: Khi máy chấm chưa có bản mã mà lượt CI đã dùng, phép đo báo lỗi đỏ thay vì báo không đo được. Người dùng cuối không thấy gì, chỉ người chấm có thể bị báo đỏ nhầm.
  Căn cứ: Chỉ gây báo đỏ nhầm cho người chấm, tự hết khi lấy mã về máy và chạy lại, không mất dữ liệu.
  file: `_acceptance/ve-sinh-bai-do-va-luat-cham/rang/doc-ci.mjs`
  severity: low
  Đề xuất: known-limits

- **doc-ci: the fetch fallback for a missing main commit can never run; the script crashes and exits 1 (red) instead of fetching or exiting 2**
  Người dùng thấy gì: Nếu máy chấm chưa lấy bản mã mới nhất của nhánh chính, hai phép đo sẽ báo đỏ dù thực ra chỉ là chưa đo được. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Hậu quả nhẹ và tự gỡ được bằng cách lấy mã về rồi chạy lại, không mất dữ liệu nào.
  file: `_acceptance/ve-sinh-bai-do-va-luat-cham/rang/doc-ci.mjs`
  severity: medium
  Đề xuất: known-limits

- **doc-ci: a failed `playwright --list` leaves a registered git worktree behind, because process.exit skips the finally**
  Người dùng thấy gì: Khi phép đo lỗi giữa chừng, nó để lại một thư mục làm việc tạm trong kho. Người dùng cuối không thấy gì, chỉ danh sách thư mục của người làm bị rối.
  Căn cứ: Chỉ để lại rác nhỏ trên máy người chấm, không mất dữ liệu và người dùng cuối không bị ảnh hưởng, xoá tay được.
  file: `_acceptance/ve-sinh-bai-do-va-luat-cham/rang/doc-ci.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét cả lớp nhưng ma trận không trọn): E9t nói «một lần cho mỗi dòng đỏ của lối ci-may» mà thiếu bản phá cho một dòng đỏ E9 đã liệt kê**
  Người dùng thấy gì: Một trường hợp báo đỏ về chỗ chạy phép chặn chưa có bài thử riêng để chứng minh nó đỏ đúng. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Chỉ làm bộ kiểm tra kém chặt ở một nhánh hiếm, không mất dữ liệu và người dùng cuối không thấy gì.
  file: `_acceptance/ve-sinh-bai-do-va-luat-cham/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (khẳng định «chuỗi có mặt» khi lời hứa là quan hệ bằng nhau): bài đọc E2E_DB_NOT_INPUTS của ci.yml thật chỉ kiểm hai chuỗi con**
  Người dùng thấy gì: Bài thử chỉ kiểm hai mục trong danh sách tệp mà CI dùng, nên nếu bộ đọc bỏ sót các mục sau thì bài vẫn xanh. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Chỉ làm bài thử lỏng hơn mức cần, không ảnh hưởng người dùng, và sai lệch sẽ lộ ra khi phép đo chạy thật.
  file: `tests/doc-ci.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc, không đi vòng từ bên viết): dòng nhật ký «not run: no input changed from main» và khoá «cùng đầu vào» đều dựng tay**
  Người dùng thấy gì: Bài thử dùng dòng nhật ký viết tay, nên nếu chữ trong cấu hình CI đổi thì bài vẫn xanh còn phép đo thật có thể không khớp nữa. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Chỉ là điểm yếu của bài thử, lộ ra ngay khi chạy trên dữ liệu thật và không làm mất dữ liệu.
  file: `_acceptance/ve-sinh-bai-do-va-luat-cham/rang/doc-ci.mjs`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/9 lỗi rơi vào file không bộ đo nào phủ (_acceptance/ve-sinh-bai-do-va-luat-cham/evals.yaml, tests/doc-ci.test.ts) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
