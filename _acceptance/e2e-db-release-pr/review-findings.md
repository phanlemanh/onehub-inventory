# Review findings: e2e-db-release-pr (round 1)

## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The e2e-db job header comment still says a skipped pull request always reuses a green run**
  Người dùng thấy gì: Người đọc tệp CI có thể tưởng ô e2e-db xanh trên một PR luôn là một lượt kiểm thật đã xanh. Thực ra nay có trường hợp ô xanh chỉ nghĩa là không đổi gì so với main.
  Căn cứ: Chỉ là chú thích lệch, không làm mất hay sai dữ liệu của ai; phần chú thích của bước mới đã nói đúng và hợp đồng đã ghi điều này ở mục Notes, nên sửa sau cũng rẻ.
  file: `.github/workflows/ci.yml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay theo khuôn bên đọc): PH-5 tự ghép KEY thay vì lấy đầu ra của bước khoá trong ci.yml**
  Người dùng thấy gì: Nếu sau này ai đổi cách đặt tên khoá ở bước tính khoá, bài kiểm vẫn xanh trong khi trên CI thật bước so với main không bao giờ báo trùng. Hậu quả là PR phát hành chạy lại trọn như trước, tốn phút CI chứ không sai kết quả.
  Căn cứ: Nếu lệch thì chỉ mất phần tiết kiệm phút CI, không mất dữ liệu và không cho lọt PR chưa kiểm; lượt CI đầu tiên của PR phát hành sẽ lộ ra ngay, và sửa sau cũng rẻ.
  file: `tests/ci-yml-patch.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 1 (đo chỉ dẫn thay vì đầu ra): do.py tự đặt «bước main bỏ được» bằng số khoá trùng, nên phép kiểm ấy không thể đỏ**
  Người dùng thấy gì: Con số số lượt bỏ được trong báo cáo đo là suy từ khoá trùng, chưa phải kết quả chạy bước thật. Nếu bước thật gặp lỗi lấy commit cha thì số phút tiết kiệm thật sẽ thấp hơn con số báo.
  Căn cứ: Chỉ lệch ước lượng số phút tiết kiệm trong báo cáo, không ảnh hưởng người dùng cuối hay dữ liệu; ca không lấy được commit main đã có bài kiểm riêng ở phần chạy đoạn lệnh thật.
  file: `_acceptance/e2e-db-release-pr/rang/do.py`
  severity: medium
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
