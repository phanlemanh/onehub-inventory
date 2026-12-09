## Trong hợp đồng

- **Hình dạng 3 (assert có mặt/exit thay vì QUAN HỆ): E14 không so <h> hồ sơ của vung-phu-kho với số hồ sơ có evals.yaml trong cây** — `_acceptance/nang-kit-3-7-0/rang/dot-and-scope.mjs:96` · medium · AC: AC-10
  evals.yaml E14 (dòng 133) hứa một quan hệ: dòng tóm tắt 'vung-phu-kho: <h> hồ sơ …' với h = số hồ sơ có evals.yaml trong cây, kể cả hồ sơ này khi chưa commit (147). Nhưng judge() (dòng 96-105) chỉ xét scope.status === 0. h không được so với slugsWithEvals(root).length. Dòng tóm tắt cũng không bắt buộc phải có: `scope.out.match(SUMMARY)?.[0] ?? "no summary line"` vẫn cho xanh khi thoát 0. Một vung-phu-kho chỉ quét một phần hồ sơ (bỏ qua --slug, chỉ đọc tệp đã track), hoặc thoát 0 mà không in gì, vẫn xanh. Lời hứa 'phủ mọi hồ sơ' không được đo. two-way E14 (c) chỉ đối chứng exit 0/1 trên một cây tạm có một hồ sơ, không chạm tới quan hệ đếm này.
- **Hình dạng 4 (âm tính một mình, không đối chứng dương): bộ đọc suites_from_ci và repin_scope chỉ thấy giá trị mặc định, chiều đỏ thì tiêm tay** — `_acceptance/nang-kit-3-7-0/rang/two-way.mjs:612` · medium · AC: AC-10
  Chiều xanh của E13 đòi `r.ciOn === false` (key-reads.mjs:98) và `r.repinScope === "full"` (key-reads.mjs:101). Đây đúng là giá trị mặc định docKhaiCi/docKhoa trả về khi khoá vắng hoặc configText rỗng/sai. Bài (g) (dòng 612-615) và (j) (dòng 634-641) không dựng cấu hình bật khoá rồi cho bộ đọc thật đọc. Chúng tiêm thẳng `{...real, ciOn: true}` / `{...real, repinScope: "diff"}` vào judge. Hai bài dùng cấu hình thật là (f) suites_from_ci dạng danh sách và (h) repin_scope: diff, nhưng cả hai dừng ở nhánh optIn (key-reads.mjs:94-97) trước khi tới ciOn/repinScope, nên kết quả `docKhaiCi(...).bat` / `docKhoa(...).repin_scope` của cấu hình bật không bao giờ được assert. Vì vậy nếu readAll truyền sai văn bản cấu hình (bộ đọc trả mặc định), phép đo vẫn xanh. Bài (i) (dòng 626-627) có đúng đối chứng dương này cho truoc-khi-day.mjs (`on.prePushOn === true`); (g) và (j) thiếu nó.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Stale 'patch not yet applied' statements remain after the owner's ci.yml commit**
  Người dùng thấy gì: Một số ghi chú trong hồ sơ nghiệm thu vẫn nói bản vá chưa được áp dụng, trong khi thực tế đã áp. Người đọc có thể hiểu nhầm trạng thái hiện tại, nhưng kết quả kiểm tra không bị ảnh hưởng.
  Căn cứ: Hậu quả nhẹ: chỉ gây hiểu nhầm khi đọc, không mất dữ liệu hay làm sai kết quả, và người dùng không bị ảnh hưởng.
  file: `_acceptance/nang-kit-3-7-0/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (đếm thay cho QUAN HỆ tập): E6 so số dòng OK với số contract.md, không so tập hồ sơ**
  Người dùng thấy gì: Phép kiểm cổng chỉ so số lượng hồ sơ được duyệt, không so đúng từng hồ sơ. Trong tình huống hiếm, một hồ sơ có thể bị bỏ sót mà phép kiểm vẫn báo đạt.
  Căn cứ: Khả năng xảy ra thấp và chỉ ảnh hưởng công cụ kiểm tra nội bộ, không ảnh hưởng người dùng cuối; có thể phát hiện lại ở các phép kiểm khác.
  file: `_acceptance/nang-kit-3-7-0/rang/gate-control.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 6 (đường dẫn ROOT cố định): settings.measure đọc tệp từ `root` nhưng lấy bản gốc từ repoRoot()**
  Người dùng thấy gì: Phép kiểm cấu hình có thể so sánh sai mốc khi chạy trên một bản sao khác của kho. Với cách chạy hiện nay thì chưa gây sai kết quả.
  Căn cứ: Hiện chưa gây ra sai lệch nào và người dùng không gặp; nếu có sai thì chạy lại là thấy ngay, nên có thể chấp nhận ghi lại.
  file: `_acceptance/nang-kit-3-7-0/rang/settings.mjs`
  severity: low
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
