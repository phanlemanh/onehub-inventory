# Review findings: adopt-app-frame-and-plugs (round 3)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E8 and E7 declare `paths` narrower than the files they measure, while the repo uses `paths` to decide staleness and re-runs**
  Người dùng thấy gì: Nếu sau này có người sửa một số tệp liên quan khung ứng dụng, hai phép đo có thể không tự chạy lại và vẫn báo xanh theo kết quả cũ. Người dùng cuối không thấy gì khác ngay lúc này.
  Căn cứ: Chỉ ảnh hưởng các lần sửa sau, không làm sai kết quả hiện tại; không chạm dữ liệu hay người dùng, và khai lại phạm vi sau này rất rẻ.
  file: `_acceptance/adopt-app-frame-and-plugs/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **The contract's Context and Coverage no longer describe the branch: two test files changed with no row and no criterion**
  Người dùng thấy gì: Hồ sơ nói không có gì khác đổi, nhưng thực tế có hai tệp kiểm thử cũng được sửa. Người quyết định có thể hiểu thiếu phạm vi thay đổi, còn sản phẩm đang chạy không bị ảnh hưởng.
  Căn cứ: Không đụng tới người dùng hay dữ liệu, chỉ làm mô tả hồ sơ lệch; ghi thêm một dòng giải thích là đủ và rất rẻ.
  file: `_acceptance/adopt-app-frame-and-plugs/contract.md`
  severity: low
  Đề xuất: known-limits

- **E7 paths hep hon pham vi phep do 'shape now': tep doi ngoai ma tran khong lam E7 chay lai, mau xanh cu duoc mang sang**
  Người dùng thấy gì: Nếu sau này có người thêm tệp ngoài danh sách cho phép, phép kiểm có thể không chạy lại và để lọt thay đổi ngoài phạm vi. Hiện tại kết quả đúng.
  Căn cứ: Rủi ro chỉ phát sinh ở các lần sửa tiếp theo, không làm người dùng mất dữ liệu; cách khắc phục đơn giản nhưng không cần cho lần giao này.
  file: `_acceptance/adopt-app-frame-and-plugs/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **E1 (make check) khai paths thieu phan lon tools/**, mk/**, ontology/**, package.json: ban sua o do khong lam make check chay lai**
  Người dùng thấy gì: Một lần sửa sau này ở phần công cụ hoặc cấu hình có thể được coi là đã qua kiểm tra tổng mà không chạy lại. Hiện tại bản giao vẫn đã được kiểm đúng.
  Căn cứ: Chỉ có nguy cơ ở các lần sửa sau và vẫn còn các lớp kiểm khác chạy lại; không ảnh hưởng dữ liệu người dùng, sửa rẻ khi cần.
  file: `_acceptance/adopt-app-frame-and-plugs/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert chuỗi có mặt thay vì quan hệ): phép đo slots/AC-2 chỉ khớp TÊN «AppShell», không đo AppShell được dựng là thành phần của app-shell.tsx**
  Người dùng thấy gì: Phép kiểm trang khung có thể vẫn báo xanh nếu ai đó thay thành phần khung bằng một thành phần khác cùng tên. Màn hình người dùng hiện tại không bị ảnh hưởng.
  Căn cứ: Là kẽ hở của công cụ kiểm tra, cần có người cố ý hoặc vô ý đổi cấu trúc mới lộ ra; không mất dữ liệu và người dùng không gặp lỗi ngay.
  file: `_acceptance/adopt-app-frame-and-plugs/rang/kiem.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert chuỗi có mặt thay vì quan hệ): phép đo rules/AC-4 vẫn xanh khi câu kế tiếp rút lại lệnh, hoặc khi kỹ năng bị gắn sai việc**
  Người dùng thấy gì: Quy tắc cho tác tử dựng màn có thể bị sửa sai nghĩa mà phép kiểm vẫn báo xanh. Người dùng không thấy tác động trực tiếp.
  Căn cứ: Nhẹ, chỉ xảy ra khi có người sửa luật sau này; luật vẫn đọc được và sửa lại được, không chạm dữ liệu.
  file: `_acceptance/adopt-app-frame-and-plugs/rang/kiem.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): bài «every fault kiem.mjs can say was seen» gộp mọi nhãn thành «bất kỳ», nên hai câu lỗi của «shape now» chưa từng đỏ vẫn được tính là đã thấy**
  Người dùng thấy gì: Hai thông báo lỗi trong phép kiểm danh sách tệp chưa từng được chứng minh là hiện ra khi có lỗi. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Rủi ro rất thấp vì cùng đoạn mã đã được thử qua ca khác; sửa tốn công hơn nhiều so với hậu quả.
  file: `_acceptance/adopt-app-frame-and-plugs/rang/hai-chieu.mjs`
  severity: low
  Đề xuất: wont-fix

## Chưa adversarial-verify (refuter chết)

Không có.

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
