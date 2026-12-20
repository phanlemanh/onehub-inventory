# Review findings: bo-truong-theo-loai-hinh (round 5)

## Trong hợp đồng

- **Call-mode head still shows completeness over a fixed 5, so the count is wrong under the per-kind rule (AC-7)** — `src/modules/listings/ui/record-parts/call-mode-copy.ts:26` · high · AC: AC-7
  This diff changes `completeness()` in src/modules/listings/record.ts so that `need` depends on the kind: 5 listing parts plus the kind's counted fields (Apartment 9, LowRise 9, Land 7), or 6 with `propertySubType` when no kind is known. `callHead()` (call-mode-rules.ts:78-87) gets `parts.have` and `parts.missing` from that rule but drops `parts.need`, because `CallHeadFacts.completeness` is `{ done, missing }`. The head text in call-mode.tsx:326-329 goes through `M.head.parts(done, missing)`, and that still writes `${done}/5` (call-mode-copy.ts:26-27). Results: a complete apartment shows «9/5»; a listing missing only the floor shows «8/5 · thiếu Tầng»; a unit with no kind and 4 of 5 listing parts shows «4/5 · thiếu Loại hình, ...» when the real count is 4/6. The record's «Mức đủ thông tin» bar uses `done.have/done.need` (listing-record-full.tsx:570), so the two places that count completeness disagree. AC-7 requires «cùng một luật ở mọi chỗ hồ sơ đếm». No test checks the head text: tests/bo-truong-theo-loai-hinh-du.test.ts:179 only compares `callHead(...).completeness`, which has no denominator. Fix: carry `need` in `CallHeadFacts.completeness` and pass it to `M.head.parts`.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Rule unit-subtype-guess says 'stack' (Trục) but means the building (Toà/Dãy), and the code takes that name too**
  Người dùng thấy gì: Người đọc tài liệu luật có thể hiểu nhầm máy đoán loại hình theo «Trục» thay vì theo dãy của toà. Màn hình và kết quả cho người dùng vẫn đúng theo dãy.
  Căn cứ: Không ảnh hưởng người dùng cuối vì máy vẫn đoán đúng theo dãy; chỉ gây hiểu nhầm cho người sau đọc luật, sửa rẻ và không mất dữ liệu.
  file: `ontology/entities/Unit.yaml`
  severity: medium
  Đề xuất: known-limits

- **An add refused with why 'unit-attribute' is shown as a wrong unit code**
  Người dùng thấy gì: Hiếm khi một giá trị căn đã gõ bị từ chối, nhưng lúc đó màn báo «mã căn sai» dưới ô mã căn thay vì chỉ ra giá trị nào sai. Người dùng sẽ bối rối nhưng vẫn thử lại được.
  Căn cứ: Chỉ xảy ra khi kiểm tra phía màn hình và phía máy chủ lệch nhau nên rất hiếm; không mất dữ liệu, người dùng gõ lại được, sửa nhỏ.
  file: `src/modules/listings/ui/record-parts/draft-submit.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): vế «propertyType khớp Loại hình» của E1 so dữ liệu bài tự viết với chính bảng TYPE_OF của bài**
  Người dùng thấy gì: Bài kiểm tra có thể vẫn báo xanh dù hệ thống ghi sai loại tài sản đi kèm Loại hình của căn. Người dùng chưa thấy lỗi nào, chỉ là một lớp bảo vệ yếu hơn vẻ ngoài.
  Căn cứ: Chưa có lỗi nào xảy ra với người dùng, chỉ là phép kiểm tra yếu; bổ sung sau không mất dữ liệu và không ảnh hưởng ngày ra mắt.
  file: `tests/bo-truong-theo-loai-hinh-man.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): E8 khẳng định «loại hình null trên tồn kho» bằng toBeUndefined qua optional chaining, nên vẫn xanh khi không có dòng căn nào**
  Người dùng thấy gì: Nếu một căn thêm tay mà chưa rõ loại hình biến mất khỏi Bảng hàng, bài kiểm tra này vẫn không báo đỏ. Người dùng khi đó sẽ không thấy căn vừa thêm.
  Căn cứ: Hiện chưa có dấu hiệu căn bị mất; nếu xảy ra, người dùng thêm lại được và dữ liệu đã lưu không hỏng, còn sửa bài kiểm tra thì rẻ và làm sau được.
  file: `tests/db/bo-truong-theo-loai-hinh.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính không ghim thông điệp): ca E6 bản nháp tuyên «giá trị sai nằm dưới ô của nó» nhưng chỉ kiểm ok === false**
  Người dùng thấy gì: Khi gõ giá trị sai vào một ô trong bản nháp, bài kiểm tra chỉ biết là bản nháp bị từ chối, chưa chắc lời báo nằm đúng dưới ô sai. Người dùng có thể gặp lời báo sai chỗ mà bài không bắt được.
  Căn cứ: Hậu quả nhẹ: người dùng vẫn thấy bản nháp bị chặn và sửa lại được ngay, không mất dữ liệu.
  file: `tests/bo-truong-theo-loai-hinh-man.test.tsx`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
