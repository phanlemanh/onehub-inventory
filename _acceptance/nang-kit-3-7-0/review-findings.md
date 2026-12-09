# Review findings: nang-kit-3-7-0 (round 2)

## Trong hợp đồng

- **E14: phép so số hồ sơ quét là tự tham chiếu — vung-phu-kho.cjs in lại số cờ --slug được truyền, nên một lượt quét bỏ sót hồ sơ vẫn xanh** — `_acceptance/nang-kit-3-7-0/rang/dot-and-scope.mjs:105` · medium · AC: AC-10
  Bản sửa của lượt 2 thêm `if (Number(m[1]) !== want)` (dòng 105) với lời chú «a scan that skips records ... is not a measure». Nhưng trong measure() (dòng 120-124) cả danh sách truyền cho máy quét lẫn `want` đều lấy từ cùng một mảng `slugs = slugsWithEvals(root)`, còn con số trong dòng tổng kết của kit v3.7.0 là `slugs.length` của chính các cờ --slug nhận vào (plugins/acceptance-gate/scripts/vung-phu-kho.cjs: `const slugs = a.slug.length ? a.slug : ...` rồi in `${slugs.length} hồ sơ`), đếm TRƯỚC khi đọc tệp; hồ sơ không đọc được thì `catch { continue; }` và vẫn được đếm. Phép so vì thế là «số cờ truyền vào == số cờ truyền vào», không phải «số hồ sơ thật sự được quét == số hồ sơ có evals.yaml».  Đã chạy thử để xác nhận (kit v3.7.0 ở b80a7fe3, merge-base 4a94bd2e): - `vung-phu-kho.cjs --root . --base <mb> --slug nang-kit-3-7-0 --slug khong-co-ho-so-nay --slug cung-khong-co` in «vung-phu-kho: 3 hồ sơ · 0 eval mới phủ cả kho», thoát 0, dù hai trong ba hồ sơ không tồn tại. - Gọi judge() với scope của một lượt quét 147 slug trong đó 2 slug không đọc được (máy quét lặng lẽ bỏ qua) và want = 147: trả ok: true.  Hệ quả: mục trong hợp đồng của lượt 1 («một vung-phu-kho chỉ quét một phần hồ sơ vẫn xanh», AC-10) chưa được chữa ở đường đo thật; chỉ nhánh «thoát 0 mà không có dòng tổng kết» (dòng 103) là canh thật. Bài two-way E14 (f) (two-way.mjs dòng 730-741) đỏ được chỉ vì chính bài test truyền cho máy quét danh sách ngắn hơn (`input.slugs.slice(1)`) trong khi giữ `want` của danh sách đầy đủ — hai giá trị này không thể lệch nhau trong measure(), nên bài (f) chứng một chiều đỏ mà phép đo thật không bao giờ gặp. Lời ở evals.yaml E14 («<h> phải bằng số hồ sơ có evals.yaml trong cây») nhờ vậy đúng theo cách dựng chứ không phải do đo.  Trường hợp duy nhất phép so bắt được là máy quét bỏ qua hẳn cờ --slug và rơi về danh sách tệp git theo dõi trong lúc cây có hồ sơ chưa theo dõi; hiện cả 147 hồ sơ đều đã theo dõi nên ngay cả trường hợp đó cũng cho cùng con số.  Đã kiểm phần còn lại của vùng đổi: 60 bài test khớp con số ở evals.yaml E10 (E14 bảy bài); chạy riêng E13 (g), (j) và E14 (a)-(g) đều qua (pass 9, fail 0); đối chứng dương của E13 (g), (j) đọc bằng bộ đọc thật; evalsHash và hash của dot-and-scope.mjs, two-way.mjs trong s4-args.json khớp tệp trên đĩa. Không tìm thấy lỗi khác đủ chắc để báo. Chưa chạy cả bộ two-way 60 bài, make check hay e2e.
- **Hình dạng 1 (đo CHỈ DẪN thay vì ĐẦU RA): E14 so <h> của vung-phu-kho với chính số --slug nó vừa truyền vào** — `_acceptance/nang-kit-3-7-0/rang/dot-and-scope.mjs:105` · medium · AC: AC-10
  Bản sửa vòng này thêm quan hệ `Number(m[1]) !== want` (dot-and-scope.mjs:105), nhưng hai vế cùng một nguồn. measure() (dòng 120-124) lấy `slugs = slugsWithEvals(root)`, truyền từng slug thành `--slug` cho lượt quét (runScope, dòng 72), rồi đặt `want: slugs.length`. Còn con số <h> trong dòng tổng kết của kit v3.7.0 là số đối số nhận vào, không phải số hồ sơ đã đọc: plugins/acceptance-gate/scripts/vung-phu-kho.cjs:71 `const slugs = a.slug.length ? a.slug : [...]`, dòng 81 `try { text = fs.readFileSync(...) } catch { continue; }` (hồ sơ không đọc được bị bỏ qua lặng lẽ), dòng 84 in `${slugs.length} hồ sơ`. Vậy phép so là N (số --slug đã truyền) với N (slugs.length): trên đường measure() thật nhánh đỏ ở dòng 105 không thể xảy ra, và một lượt quét bỏ qua hay không đọc được evals.yaml của một hồ sơ vẫn in đúng N và xanh. Lời hứa ở evals.yaml:133 («<h> phải bằng số hồ sơ có evals.yaml trong cây», quét mọi hồ sơ) vì thế đo lời dặn truyền vào, không đo việc lượt quét đã phủ từng hồ sơ.  Bài hai chiều mới E14 (f) (two-way.mjs:730-741) xác nhận đúng điều này: nó không làm lượt quét bỏ sót hồ sơ nào, nó chỉ truyền ít `--slug` hơn (`slugs: input.slugs.slice(1)`, dòng 735) trong khi giữ `want` cũ, tức tạo chiều đỏ bằng cách đổi chỉ dẫn. Tên bài («the real scan leaves out one record with an evals.yaml») và chiều đỏ tương ứng trong evals.yaml:133 («lượt quét thật bỏ một hồ sơ có evals.yaml») nói quá điều được chứng.  Căn cứ là đọc mã của kit trong bản kéo v3.7.0 (b80a7fe3) ở os.tmpdir(); tôi định chạy thử vung-phu-kho.cjs với một --slug không tồn tại để thấy nó vẫn được đếm, nhưng lệnh bị từ chối quyền nên chưa có lượt chạy xác nhận.  Các phần còn lại của vòng sửa không thấy hình dạng nào: E13 (g) và (j) (two-way.mjs:612-621, 640-651) nay có đối chứng dương từ bộ đọc thật trên cấu hình bật khoá và đưa chính giá trị đó vào judge; E14 (g) (dòng 743-749) có đối chứng dương và thông điệp ghim; số bài trong two-way.mjs là 60, khớp 'pass 60' của E10.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E13 (i) still injects a typed `prePushOn: true`, while the new E13 text in evals.yaml says all three reader tests pass the real reader's value and none is typed by hand**
  Người dùng thấy gì: Một câu mô tả trong hồ sơ nói hơi quá so với cách một bài kiểm tra được viết, nhưng kết quả kiểm tra vẫn đúng. Người dùng không thấy ảnh hưởng nào.
  Căn cứ: Hậu quả gần như bằng không vì kết quả đo không đổi, và nếu có sai lệch thì lần chạy sau sẽ lộ ra ngay; sửa thì phải ghi lại hồ sơ nên tốn hơn lợi ích.
  file: `_acceptance/nang-kit-3-7-0/rang/two-way.mjs`
  severity: low
  Đề xuất: wont-fix

- **Stale 'patch not yet applied' statements remain after the owner's ci.yml commit (r1 · tệp đã đổi)**
  Người dùng thấy gì: Một số ghi chú trong hồ sơ nghiệm thu vẫn nói bản vá chưa được áp dụng, trong khi thực tế đã áp. Người đọc có thể hiểu nhầm trạng thái hiện tại, nhưng kết quả kiểm tra không bị ảnh hưởng.
  Căn cứ: Hậu quả nhẹ: chỉ gây hiểu nhầm khi đọc, không mất dữ liệu hay làm sai kết quả, và người dùng không bị ảnh hưởng.
  file: `_acceptance/nang-kit-3-7-0/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (đếm thay cho QUAN HỆ tập): E6 so số dòng OK với số contract.md, không so tập hồ sơ (r1)**
  Người dùng thấy gì: Phép kiểm cổng chỉ so số lượng hồ sơ được duyệt, không so đúng từng hồ sơ. Trong tình huống hiếm, một hồ sơ có thể bị bỏ sót mà phép kiểm vẫn báo đạt.
  Căn cứ: Khả năng xảy ra thấp và chỉ ảnh hưởng công cụ kiểm tra nội bộ, không ảnh hưởng người dùng cuối; có thể phát hiện lại ở các phép kiểm khác.
  file: `_acceptance/nang-kit-3-7-0/rang/gate-control.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 6 (đường dẫn ROOT cố định): settings.measure đọc tệp từ `root` nhưng lấy bản gốc từ repoRoot() (r1)**
  Người dùng thấy gì: Phép kiểm cấu hình có thể so sánh sai mốc khi chạy trên một bản sao khác của kho. Với cách chạy hiện nay thì chưa gây sai kết quả.
  Căn cứ: Hiện chưa gây ra sai lệch nào và người dùng không gặp; nếu có sai thì chạy lại là thấy ngay, nên có thể chấp nhận ghi lại.
  file: `_acceptance/nang-kit-3-7-0/rang/settings.mjs`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
