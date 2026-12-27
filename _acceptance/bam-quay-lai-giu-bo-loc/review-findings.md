# Review findings: bam-quay-lai-giu-bo-loc (round 1)

## Trong hợp đồng

- **Addresses the grid wrote are never cleared when the filter returns to its start before the router draws, so a later navigation is taken for the grid's own and the list no longer matches the address** — `src/modules/listings/ui/grid-visit.tsx:119` · medium · AC: AC-10
  The old hook emptied `own` as soon as its last entry equalled the visit's address (`if (now.own.length > 0 && now.own.at(-1) === now.at) now = { ...now, own: [] }`). The new code dropped that and only trims `own` when `at !== now.at`.  Failure: the grid is open at `?status=Active`. The person drops the filter and picks it again before the router has drawn the intermediate address. The same happens when a text filter is cleared and the same text retyped while key presses keep dropping the router's drawing, which is the situation the reducer comment describes. `own` becomes [PLAIN, Active] while the router only ever shows Active, which equals `now.at`, so both entries stay for the rest of the visit. The person then presses the 'Bảng hàng' navigation entry: PLAIN is found in the stale `own`, `now.at` is set to PLAIN, `moved` is false and only `read` is updated. No new visit is drawn and nothing typed is asked about. The list stays filtered by Active while the address names no filter, which breaks AC-10. Any other later navigation or Back to a stale intermediate address fails the same way.  Reproduced in a scratch copy with the harness of tests/bam-quay-lai/visit.test.tsx: open(A); write(''); write(A); show(A); go('', {}) gives drawn = 1, expected 2. The same case passes with the grid-visit.tsx of base 7d4b0776e, so this is a regression of this diff. A control where the router draws between the two writes passes on both. The trigger needs two opposite filter changes within one pending router transition, so it is timing dependent. The existing test 'a filter typed and taken away fast, the router late with the first' shows why `own` is kept, but nothing expires the leftover entries.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **paths của E7 và E8 thiếu tệp mà chính phép đo phụ thuộc (second-press.ts, pending-address.test.ts)**
  Người dùng thấy gì: Người dùng không thấy khác gì. Về sau, nếu phần chống bấm đúp bị đổi, hai kết quả kiểm có thể không được đánh dấu phải chạy lại và bị tin là vẫn đúng.
  Căn cứ: Không ảnh hưởng sản phẩm đang dùng và không mất hay lộ dữ liệu; rủi ro chỉ là tin vào một kết quả kiểm cũ, bổ sung sau rất rẻ.
  file: `_acceptance/bam-quay-lai-giu-bo-loc/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (điểm-case rỗng): ca «the first read that works, after one that failed» không hề có lần đọc hỏng**
  Người dùng thấy gì: Người dùng chưa gặp gì. Việc lọc đúng dự án sau khi tải lại một lần đọc hỏng chỉ còn một bài kiểm canh, nên nếu sau này hỏng thì dễ lọt hơn.
  Căn cứ: Hành vi vẫn còn một bài kiểm khác canh, không mất dữ liệu, và người dùng tải lại trang được; sửa bài kiểm sau cũng rẻ.
  file: `tests/bam-quay-lai/visit.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (ô ma trận không phân biệt được): loại «a keeper» lọc ra đủ mọi căn, bằng lúc không lọc**
  Người dùng thấy gì: Người dùng chưa gặp gì. Nếu sau này lọc theo người giữ bị mất khi quay lại, bài kiểm này sẽ không phát hiện.
  Căn cứ: Chưa thấy lỗi nào ở sản phẩm, không mất hay lộ dữ liệu; đổi dữ liệu mẫu của bài kiểm sau này là việc nhỏ.
  file: `tests/bam-quay-lai/page.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (ô ma trận trùng ô khác): ca «building» bấm mục thứ hai của cột, không khẳng định đó là toà**
  Người dùng thấy gì: Người dùng chưa gặp gì. Trường hợp lọc theo một toà rồi quay lại có thể chưa thật sự được kiểm, nên nếu hỏng thì không ai hay trước khi phát hành.
  Căn cứ: Lọc theo toà và theo dự án cùng một kiểu bộ lọc, không mất dữ liệu, tải lại được; siết bài kiểm sau này rẻ.
  file: `tests/e2e-db/bam-quay-lai.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, thiếu ma trận): WAYS_OUT ghi «Every way out» nhưng thiếu đường, không có phép đếm**
  Người dùng thấy gì: Người dùng chưa gặp gì. Một số đường rời hồ sơ đang gõ dở chưa được kiểm, nên nếu đường nào bắt đầu làm mất chữ chưa lưu thì có thể không bị phát hiện.
  Căn cứ: Hậu quả nếu xảy ra là mất chữ chưa lưu và phải gõ lại, nhưng chưa có lỗi nào được chỉ ra; bổ sung ca kiểm sau này được.
  file: `tests/e2e-db/bam-quay-lai.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5: E3 hứa «bài đếm đúng số ca» và «đúng ca của vế ấy đỏ, ca khác xanh», nhưng không bước nào đo hai điều đó**
  Người dùng thấy gì: Người dùng không thấy khác gì. Hồ sơ nói đã đếm đủ số trường hợp lọc và đã chứng minh mỗi lỗi chỉ làm đỏ đúng bài của nó, nhưng hai điều này chưa được đo.
  Căn cứ: Không ảnh hưởng sản phẩm và không đụng dữ liệu; người ký chỉ cần biết hai lời hứa ấy chưa có bằng chứng.
  file: `_acceptance/bam-quay-lai-giu-bo-loc/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5: E5(b) khai ca 360 «gõ ghi chú rồi ghi cuộc gọi», nhưng cả hai khổ chạy cùng một kịch bản gõ SAU khi ghi**
  Người dùng thấy gì: Người dùng chưa gặp gì. Trường hợp đang gõ dở rồi mới ghi cuộc gọi trên điện thoại chưa được kiểm, cũng chưa kiểm cuộc gọi chỉ được ghi đúng một lần.
  Căn cứ: Nếu hỏng thì người dùng có thể mất chữ đang gõ hoặc thấy cuộc gọi ghi hai lần, nhưng chưa có lỗi nào được chỉ ra; thêm ca kiểm sau này được.
  file: `tests/e2e-db/bam-quay-lai.spec.ts`
  severity: medium
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/8 lỗi rơi vào file không bộ đo nào phủ (_acceptance/bam-quay-lai-giu-bo-loc/evals.yaml) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
