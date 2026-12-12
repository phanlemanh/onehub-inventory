# Review findings — luat-cham-va-bai-do-hong (round 7)

## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Trang luật chấm nói đổi luật là mức high, chủ kho gộp, nhưng thẻ tự quyết xếp trang này mức low, tự gộp (r6)**
  Người dùng thấy gì: Một người sửa hay bỏ một luật chấm trên trang này có thể được gộp tự động khi kiểm tra xanh, dù trang tự nói là chủ kho phải gộp. Luật chấm có thể đổi mà chủ kho không hay biết.
  Căn cứ: Không mất dữ liệu và chưa ai gặp, nhưng lời hứa trên trang sai với thực tế; sửa phải đi qua một PR riêng của chủ kho nên không nằm trong lát này.
  file: `wiki/decisions/0056-luat-cham-bai-do.md`
  severity: medium
  Đề xuất: new-contract

- **The lane test passes acceptance commands that still fall back to another lane's database (r6)**
  Người dùng thấy gì: Nhiều lệnh chạy bài cơ sở dữ liệu của bộ nghiệm thu vẫn tự rơi sang cơ sở dữ liệu của làn khác nếu người chạy quên đặt làn. Bài kiểm báo xanh dù vậy.
  Căn cứ: Chỉ ảnh hưởng người vận hành chạy nhầm làn chứ không chạm dữ liệu người dùng, hợp đồng đã giao phần này cho một hàng sau, và chạy lại là gỡ được.
  file: `tests/db-helpers-lane.test.ts`
  severity: medium
  Đề xuất: known-limits

- **When the half-upgraded database cannot be built, the real error is replaced by a misleading message (r6)**
  Người dùng thấy gì: Khi bộ kiểm không dựng được cơ sở dữ liệu thử, nó in ra dòng báo là đã qua thay vì nói lỗi thật. Người chấm khó biết vì sao phép đo đỏ.
  Căn cứ: Kết quả cuối vẫn đỏ nên không cho qua nhầm, chỉ làm chẩn đoán chậm hơn; người dùng không bị ảnh hưởng.
  file: `_acceptance/migration-vai-chu-khong-sieu-cap/rang/kiem.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm-tính-một-mình): chỗ (v) của c4 kiểm «môi trường thật không ra đĩa» nhưng phép kiểm không thể đỏ (r6)**
  Người dùng thấy gì: Một phép đo hứa bảo đảm giá trị môi trường thật của máy không bị ghi ra đĩa, nhưng nó không bao giờ đỏ được. Nếu mã ghi nhầm thì phép đo vẫn báo an toàn.
  Căn cứ: Nếu rò thật thì có thể lộ thông tin máy, nhưng phép đo này chỉ là lớp bảo đảm thêm và các lớp che giá trị vẫn đang chạy; nên ghi rõ giới hạn và xếp việc đo thật cho hàng sau.
  file: `_acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm-tính-một-mình): nửa L4 của ca pha-plan-mang-env là phép lặp lại chính bên ghi (r6)**
  Người dùng thấy gì: Một nửa phép kiểm về việc giá trị thật của máy không ra đĩa chỉ đọc lại những gì chính bên ghi đã che, nên nó không đo được gì thêm.
  Căn cứ: Không có dữ liệu nào bị lộ trong thực tế hiện tại, và bên ghi đã che giá trị; thiếu là độ tin cậy của phép đo chứ không phải lỗi người dùng thấy.
  file: `_acceptance/dat-khoa-cau-hoi-hien/rang/kiem.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm-tính-một-mình): tu-kiem của ci.mjs không đi qua headRule/stateFor, tức đường mã đo thật dùng (r6)**
  Người dùng thấy gì: Chỗ vừa nới (bỏ so đầu nhánh khi PR đã gộp) chưa có ca thử nào giữ. Nếu sau này nó hỏng thì việc kiểm có thể không đỏ.
  Căn cứ: Chỉ là khoảng trống của bộ tự kiểm, không ảnh hưởng người dùng và dễ bổ sung sau khi cần.
  file: `_acceptance/dat-khoa-cau-hoi-hien/rang/ci.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm-tính-một-mình): hai bản phá lane-mac-dinh-n và lane-bai-db-mac-dinh chỉ ghim «exit 1», không có đối chứng chưa phá (r6)**
  Người dùng thấy gì: Hai ca thử cố ý làm hỏng chỉ cho biết bài kiểm đỏ, không cho biết đỏ đúng vì chỗ cấy lỗi. Nên có thể đỏ vì lý do khác mà vẫn được tính là đạt.
  Căn cứ: Làm giảm độ tin cậy của phép đo nhưng không gây mất dữ liệu hay lỗi cho người dùng, và thêm đối chứng sau là việc rẻ.
  file: `_acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert «chuỗi có mặt» trong khi lời hứa là quan hệ): bài kiểm config.yaml nhận cả lệnh có lane mặc định (r6)**
  Người dùng thấy gì: Bài kiểm chỉ xem có chữ khai làn hay không, nên lệnh khai làn mặc định sang làn khác vẫn qua. Người chạy từ phiên chưa đặt làn có thể chạm nhầm cơ sở dữ liệu của làn khác.
  Căn cứ: Chỉ ảnh hưởng người vận hành, không đụng dữ liệu người dùng, và hợp đồng đã giao phần này cho hàng quét lại sau.
  file: `tests/db-helpers-lane.test.ts`
  severity: medium
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
