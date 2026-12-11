# Review findings: chep-cho-khach (round 3)

## Trong hợp đồng

- **Cached photo files keep the file name of their old position after a unit is removed** — `src/modules/sharing/ui/copy-panel.tsx:723` · low · AC: AC-3
  `loadPhotos(x.id, i + 1)` passes the unit's position at the time of loading, and `sharePhotoFiles` writes it into the file name (`can-${position}-anh-${i+1}.jpg`). The files are cached in `photos.current` by unit id for the whole opening (`if (photos.current.has(x.id)) return;`). So after the person removes a unit with «×», the units below it move up one place but still share or download files named by their old place: the unit now at place 2 sends `can-3-anh-*.jpg`. This breaks the rule in public-unit.ts that photos are 'named by place'.
- **Shape 3 (presence instead of relation): E1 promises the page's copy text EQUALS the redaction rule's text, but no test measures inventorySendInput** — `_acceptance/chep-cho-khach/evals.yaml:10` · high · AC: AC-1
  E1's expected text promises 'inventorySendInput trả cho mỗi căn chuỗi chép bằng đúng chuỗi luật ẩn dựng (quan hệ bằng nhau, không chứa-chuỗi)', with the red case 'dựng chữ từ GridRow thay vì luật ẩn → copy text not built by the redaction rule'. The runner (rang/chay.sh E1) only runs tests/chep-cho-khach-luat-an.test.ts -t "luật ẩn", and that file calls only publicUnit/publicUnitText on a hand-built Listing. No file under tests/ imports or calls inventorySendInput (grep for 'inventorySendInput' and 'copy text not built' finds nothing). The red message is never emitted anywhere. So the equality between what src/app/(app)/inventory-send-input.ts gives the panel and what the redaction rule builds is not measured at all. That link joins the rule to the screen, and it is the SP-4 point.
- **Shape 2 (hand-written fixture in the reader's shape): panel tests feed copyText and notSendable by hand, never through customerCopies or inventorySendInput** — `tests/chep-cho-khach-ngan.test.tsx:19` · medium · AC: AC-10
  The UNITS and NOT_SENDABLE fixtures (lines 19-34) are typed straight into the panel's InventorySendProps shape, with copyText strings like '[Tòa A] · [Dự án]\nTầng trung\nGiá 3,2 tỷ'. The real writer (publicUnitText) produces 'Toà [Toà A] · Dự án [Dự án B]' and 'Giá chào 3,2 tỷ'. tests/gui-link-chia-se.test.tsx:19 (TEXT) and tests/inventory-gui-link.test.tsx:21-26 ('Căn hộ · 2 PN · 70 m²') do the same. E10 calls the panel layer 'chữ bằng đúng chữ luật ẩn dựng' and 'cũng là phép đo ý trang khách của them-can E1'. But the panel never receives data built by the writer (customerCopies → inventorySendInput). Whether an unsendable unit is classified, and what text it carries, is decided by the fixture, not by the rule. Nothing round-trips from writer to panel.
- **Shape 4 (negative assertion alone): the E10 clipboard check looks for unit codes that the copy text can never contain** — `tests/chep-cho-khach-ngan.test.tsx:138` · medium · AC: AC-10
  unsendableProblems() looks for '0905' and '1210' in boxTexts + copied + shared. The copy text never carries a unit code: the unit number is internal, T.u1–u3 contain none, and the unsendable units x1/x2 have no copyText at all. So if an unsendable unit leaked into the clipboard, the leak would show as an empty or 'undefined' entry, never as '0905', and the check stays green. The break case (line 264) passes only because it pushes the literal '0905' by hand, a string the real fault cannot produce. In the 'không gửi được' test, boxes and share have equality checks (lines 252, 256), but the clipboard after «Chép tất cả» is checked only by this vacuous negative. E10 promises 'bộ nhớ tạm giả sau «Chép tất cả» … bằng đúng chữ của hai căn còn lại (quan hệ bằng nhau)'. The same pattern is at tests/inventory-gui-link.test.tsx:153: expect(copied[0]).not.toContain("0905").
- **Shape 4 (negative assertion alone): the E11 44 px check passes when no phone button is found** — `tests/e2e/chep-cho-khach.spec.ts:183` · medium · AC: AC-9
  phoneButtons() collects only the buttons whose accessible name exactly equals COPY_COPY.share, copyOne or copyAll ({ exact: true }). Then phoneButtonProblems() reports only the found buttons that are under 44 px. Nothing checks that any button was found per state, for example that out.length > 0 or that a count matches the cards. If a label changes (a counter, an aria-label) or the role locator matches nothing, the list is empty and 'phone button under 44 px' can never fire. E11 (and AC-9's machine check) would go green without measuring a single button. The break test (line 440) feeds a hand-built list, so it does not show the live locator actually finds buttons.
- **Shape 1 (measures the registry, not the output): E8 'its address still opens' is checked through file existence and a line in design/screens.yaml** — `tests/chep-cho-khach-trinh-don.test.ts:38` · low · AC: AC-8
  E8 promises '/sent vẫn trả trang'. The test 'the Sent screen keeps its page and its register row: its address still opens' only checks that src/app/(app)/sent/page.tsx exists and that design/screens.yaml matches /route: \/sent\n(?:.*\n){3}\s+status: built/. Neither is the route's output: the registry line is a document that no renderer reads, and the file existing does not show the route answers. The real request to /sent is in tests/e2e-db/mot-cho-cai-dat.spec.ts, but chay.sh E8 does not run it.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Luật ẩn mới (9 trường công khai, ba nấc tầng 1–10/11–20/21+) có trong mã nhưng không có trong ontology**
  Người dùng thấy gì: Luật chọn phần nào của căn được gửi cho khách và cách chia nấc tầng chưa được ghi vào sổ định nghĩa nghiệp vụ. Khách không bị ảnh hưởng, chỉ khó tra cứu và dễ lệch về sau.
  Căn cứ: Không ảnh hưởng người dùng hiện tại, không lộ dữ liệu, và bổ sung tài liệu sau này rẻ.
  file: `src/modules/sharing/public-unit.ts`
  severity: medium
  Đề xuất: known-limits

- **Vòng đời ShareLink vẫn ghi «thêm: co createShareLink» dù không còn màn nào tạo link**
  Người dùng thấy gì: Bảng mô tả vòng đời vẫn ghi là có thể tạo link dù sản phẩm không còn cho tạo. Người dùng không thấy gì khác, chỉ tài liệu nội bộ lệch với thực tế.
  Căn cứ: Chỉ là sai lệch tài liệu, không gây lỗi hay lộ dữ liệu, sửa sau rất rẻ.
  file: `ontology/entities/ShareLink.yaml`
  severity: low
  Đề xuất: known-limits

- **Ngăn chép tạo URL tạm cho ảnh (object URL) mà không bao giờ giải phóng**
  Người dùng thấy gì: Mở ngăn gửi nhiều lần trên cùng một trang làm bộ nhớ trang tăng dần, nhất là trên điện thoại, có thể thấy máy chậm.
  Căn cứ: Không mất hay lộ dữ liệu và tải lại trang là hết, chỉ ảnh hưởng khi dùng lâu.
  file: `src/modules/sharing/ui/copy-panel.tsx`
  severity: low
  Đề xuất: known-limits

- **Every failure of the share sheet is treated as the person cancelling: no message, no fallback**
  Người dùng thấy gì: Khi điện thoại từ chối chia sẻ vì lý do khác ngoài việc người dùng tự huỷ, bấm «Gửi» không có phản hồi nào và không có lối chép thay thế. Người dùng không biết vì sao không gửi được.
  Căn cứ: Người dùng bị kẹt không thông báo, nhưng không mất hay lộ dữ liệu và còn nút «Chép» để thay thế.
  file: `src/modules/sharing/ui/copy-panel.tsx`
  severity: medium
  Đề xuất: new-contract

- **Object URLs of loaded photos are never released**
  Người dùng thấy gì: Mỗi lần mở ngăn gửi, ảnh của các lần trước vẫn nằm trong bộ nhớ đến khi tải lại trang, có thể làm trang nặng dần.
  Căn cứ: Không mất hay lộ dữ liệu, tải lại trang là hết, chỉ đáng kể khi dùng rất lâu trên máy yếu.
  file: `src/modules/sharing/ui/copy-panel.tsx`
  severity: low
  Đề xuất: known-limits

- **Sample company: shared photos ignore changes made to the photos on the page**
  Người dùng thấy gì: Ở công ty mẫu, ảnh vừa chuyển sang nội bộ vẫn hiện và vẫn được gửi kèm. Chỉ là dữ liệu mẫu, công ty thật không bị ảnh hưởng.
  Căn cứ: Chỉ ảnh hưởng dữ liệu mẫu, không lộ dữ liệu thật.
  file: `src/modules/listings/ui/photos/sample-source.ts`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/12 lỗi rơi vào file không bộ đo nào phủ (src/modules/listings/ui/photos/sample-source.ts, _acceptance/chep-cho-khach/evals.yaml) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
