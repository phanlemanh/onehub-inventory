# Review findings — nap-tep-tach-o-nhieu-nghia (round 1)

## Trong hợp đồng

- **A split cell whose note has nowhere to go (note-no-field / note-too-long) loses its value, and its question can never be answered** — `src/modules/imports/table.ts:281` · high · AC: AC-2
  keepNoteWhole() always replaces each cell that adds to a note it cannot keep with asksAs(rule.whole). asksAs gives mark 'ask' and value null, and this happens after markValue, so the person's choice is never consulted. The question that questionsOf builds for that cell is a ValueBox keyed on the whole cell, `${j}|${fold(raw)}`. markTable looks the choice up under the split read part (valueKey(c.index, split.read)), and keepNoteWhole overwrites the cell again anyway, so no answer changes the cell. On Apply, writtenValueOf() returns null for this ask (only 'proposal-against' is exempt). Asks do not block Apply (canApply / writeBatch only check block), so the column's value is dropped without any error.  I confirmed this with a probe against markTable. A file with no note column, for a company with no «Ghi chú» field, has legal-status cells «Sổ hồng, chủ k nghe máy» and «Sổ hồng». The first cell comes back {mark:'ask', value:null, why:'note-no-field'}. After answering its question with key '1|so hong, chu k nghe may', it is still {mark:'ask', value:null, why:'note-no-field'}.  Before this change that free-text cell was a 'keep' with its text and was written to listing.legalStatus. Now the listing gets nothing. Only the raw text survives, in the import's kept-cells record, so the doc comment's «is kept as written» is not true for the listing.  This hits every file without a note column (noteHomeOf returns none: «waits on a labels PR»). It also hits every row whose note goes past TEXT_VALUE_LIMIT. The tests (nhap-tep-tach-o-ghi.test.ts:130, db test:284) assert only the why. They never check the value written or that an answer resolves the cell.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **New import rules (cell split, sale proposal, note destination) added to code with no ImportRun rule in ontology/**
  Người dùng thấy gì: Cách nạp tệp tách ô và đề xuất đổi trạng thái chạy đúng cho người dùng, nhưng các luật này chưa được ghi vào tài liệu mô hình nghiệp vụ của kho. Người dùng không thấy khác biệt.
  Căn cứ: Không ảnh hưởng gì tới dữ liệu hay thao tác của người dùng, chỉ làm tài liệu nghiệp vụ thiếu và có thể bổ sung sau với chi phí thấp.
  file: `ontology/entities/ImportRun.yaml`
  severity: medium
  Đề xuất: known-limits

- **Note-joining separator defined twice: table.ts hard-codes ", " instead of using NOTE_PARTS**
  Người dùng thấy gì: Hiện ghi chú vẫn được nối đúng. Nếu sau này ai đổi một chỗ mà quên chỗ kia, ghi chú có thể bị ghi dài hơn mức cho phép.
  Căn cứ: Hôm nay người dùng không gặp lỗi nào; rủi ro chỉ xuất hiện khi sửa mã sau này, nên ghi lại là đủ.
  file: `src/modules/imports/table.ts`
  severity: low
  Đề xuất: known-limits

- **E12 names an evidence command, `chay.sh anh`, that the record's script does not have**
  Người dùng thấy gì: Người chấm làm theo hướng dẫn sẽ không dựng lại được ảnh chụp màn hình bằng lệnh ghi; ảnh vẫn có thể sinh bằng lệnh khác. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Chỉ làm chậm việc kiểm lại bằng chứng, không mất dữ liệu và không đụng người dùng; sửa lại câu chữ là xong.
  file: `_acceptance/nap-tep-tach-o-nhieu-nghia/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Assertion âm-tính-một-mình: hai ca bản sao «inside a longer part» ở L2 qua dù không có ô bị che nào**
  Người dùng thấy gì: Một phép kiểm tra về ô trùng với ô chứa dữ liệu người có thể vẫn xanh dù luật bảo vệ bị bỏ. Hiện sản phẩm chạy đúng.
  Căn cứ: Chỉ giảm độ tin cậy của bài kiểm tra, chưa có sai sót với người dùng; rủi ro lộ dữ liệu người được các bài khác phủ một phần.
  file: `tests/nhap-tep-tach-o-du-lieu-nguoi.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Assert «chuỗi có mặt/vắng mặt» trong khi lời hứa E9 là QUAN HỆ giữa các giá trị**
  Người dùng thấy gì: Phép kiểm tra trạng thái khi chưa nhận đề xuất chỉ chắc chắn rằng không có tin nào bị ngừng, chưa chắc mọi trạng thái khác đều giữ nguyên. Chưa thấy lỗi thật.
  Căn cứ: Là chỗ hở của bài kiểm tra, không phải lỗi người dùng đã gặp; bổ sung sau khá rẻ.
  file: `tests/db/nhap-tep-tach-o.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Assertion âm-tính-một-mình thay cho quan hệ «giống bản chụp ở gốc nhánh» của E8**
  Người dùng thấy gì: Chưa có phép so sánh tự động xác nhận tệp không có ô nhiều nghĩa đọc ra y như trước. Nếu có thay đổi nhỏ ở các tệp này thì có thể lọt.
  Căn cứ: Chưa có bằng chứng người dùng bị đọc sai tệp; chỉ là thiếu lưới an toàn tự động, có thể bù bằng so sánh thủ công.
  file: `tests/db/nhap-tep-tach-o.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Assertion âm-tính-một-mình: «a doubt cell stays whole» không có đối chứng dương trên cột số**
  Người dùng thấy gì: Bài kiểm tra chưa chứng minh được rằng ô số thường vẫn tách bình thường. Sản phẩm không bị lỗi đã biết.
  Căn cứ: Hậu quả rất nhẹ, chỉ là độ phủ kiểm tra; chi phí thêm ca không đáng kể nhưng không đáng mở việc riêng.
  file: `tests/nhap-tep-tach-o.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Assert «chuỗi có mặt» (.first()) trong khi E7 hứa cho MỖI nhóm phần nào vào trường nào**
  Người dùng thấy gì: Bài kiểm tra trên trình duyệt chỉ chắc rằng có một nhóm hiện đúng dạng, chưa kiểm từng nhóm. Màn hình vẫn hiển thị đúng theo bài kiểm tra mức thấp hơn.
  Căn cứ: Người dùng không bị ảnh hưởng; đối chiếu từng nhóm đã có ở lớp kiểm tra khác nên rủi ro thấp.
  file: `tests/e2e-db/nhap-tep-tach-o.spec.ts`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 3/9 lỗi rơi vào file không bộ đo nào phủ (ontology/entities/ImportRun.yaml, _acceptance/nap-tep-tach-o-nhieu-nghia/evals.yaml, tests/nhap-tep-tach-o-du-lieu-nguoi.test.ts) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
