# Review findings: bang-hang-loc-nguoi-giu (round 1)

## Trong hợp đồng

- **Phép đo «chữ của ô» của E11 gọi cellText, không phải columnCellText mà lưới nay dùng** — `tests/support/luoi-khac-quan-sat.ts:69` · medium · AC: AC-10
  observeGrids ghi `cells: values.map((v) => cellText(column.kind, v))`. Hàng này không đổi cellText. Nó thêm columnCellText(column, value) và chuyển chép ô (meta.cellEdit.format), danh sách lọc, gộp nhóm, chip sang hàm mới; ô vẽ thì rẽ nhánh theo column.valueLabels. Vì vậy phần `cells` so một hàm không đổi với chính nó, và vẫn xanh dù columnCellText đổi chữ của cột không khai nhãn. Với cột kiểu text, person, money, area, count, date thì filterOptions trả rỗng và chip không đi qua columnCellText, nên không phần nào của bảng bắt được lỗi. AC-10 còn đòi lối sắp xếp giữ nguyên, sortRows cũng đã đổi trong hàng này, nhưng observeGrids không quan sát sortRows hay groupRows. Cần đọc ô qua columnCellText(column, v) và thêm thứ tự sắp xếp vào bảng.
- **Trang đọc lỗi rồi «Tải lại»: lọc theo người giữ trên địa chỉ bị bỏ hẳn vì bảng nhãn lúc ấy rỗng** — `src/modules/listings/ui/filter-address.ts:88` · low · AC: AC-4
  `readValue` bỏ mọi mã không có trong `column.valueLabels`. Bảng nhãn ấy do `keeperLabels(listings, …)` ở page.tsx:318 dựng từ dữ liệu của chính lần đọc đó. Khi `source.kind === "unreadable"`, `data` là null và `listings = []`, nên bảng chỉ còn `nobody`. Trang vẫn dựng `InventoryGrid` ở trạng thái lỗi và vẫn truyền `addressFilters`.  `InventoryGrid` đọc địa chỉ đúng một lần lúc gắn: `const [fromAddress] = useState(() => readFilterAddress(...))` (inventory-grid.tsx:307). Nút thử lại chỉ gọi `router.refresh()`, và `key` (JSON của `filters`) không đổi, nên state được giữ nguyên.  Kịch bản: mở `/inventory?filter=Listing.listAgentKey:<mã Q>` đúng lúc đọc cơ sở dữ liệu lỗi, rồi bấm thử lại và đọc được. Mã Q lúc này hợp lệ, nhưng lọc đã bị bỏ từ lần đầu. Bảng hiện mọi căn kèm ghi chú «không áp được», dù Q vẫn đang giữ căn. Điều này trái AC-4: chỉ mã của người không còn giữ căn nào mới bị bỏ. Lọc ở các cột khác không gặp lỗi này vì chúng không phụ thuộc dữ liệu của hàng.
- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): ca 'dia-chi-khong-mang-ten' chạy rỗng ở 8/11 kiểu cột** — `tests/bang-hang-loc-nguoi-giu.test.ts:219` · high · AC: AC-5
  E3 và AC-5 hứa «quét mọi kiểu cột của bộ ghi địa chỉ ... không giá trị filter= nào chứa một tên, bất kể kiểu cột». Vòng lặp lấy `picked = filterOptions(column, rows)` (dòng 221), nhưng filterOptions trả [] cho mọi kiểu không thuộc chế độ «values» (src/components/candidate/data-region.tsx:880). Tôi đã chạy lại đúng phép quét này: money, area, count, date, datetime, person, phone, text đều ghi ra `[]`, nên vòng `for (const value of written.getAll("filter"))` không chạy assert nào. Chỉ status, boolean, select có giá trị, và ở đó giá trị luôn là mã do fixture đưa vào. Cũng trên các cột ấy, khi bộ lọc là chữ gõ «[Tên] P» thì bộ ghi trả `Listing.listAgentKey:[Tên] P` ở 10/11 kiểu (chỉ person bị chặn). Ca này không thấy điều đó. Bỏ chốt `column.kind === "person"` ở filter-address.ts:38 thì ca vẫn xanh. `expect(swept).toBe(kinds.length)` (dòng 232) chỉ đếm số vòng lặp, không đếm số kiểu thật sự có giá trị được xét. Đối chứng ở dòng 234-244 chỉ phủ kiểu select.
- **Hình dạng 5 (tuyên quét lớp, thiếu ma trận toàn phần): 'luoi-khac-giu-nguyen' bỏ sót cột của Bảng hàng và lưới Liên hệ** — `tests/support/luoi-khac-quan-sat.ts:18` · high · AC: AC-10
  E11 và AC-10 hứa so «cột cũ của Bảng hàng, lưới Liên hệ, một cột trường riêng» trước và sau thay đổi. Bảng hàng ở đây gọi `inventoryColumns(headers)` không có fees, details, moreAttributes, nên chỉ ra 9 cột. Thiếu Về tay, Điều kiện phí và bốn cột chi tiết. Trong đó `Listing.feeInclusion`, `Listing.furnished`, `Listing.occupantType` là kiểu select, đúng nhóm lọc chọn giá trị mà hàng này sửa. Lưới Liên hệ là danh sách chép tay 5 cột (dòng 25-31), còn `columnsOf` thật ở src/modules/contacts/ui/contacts-grid.tsx:157-166 có 7 cột: thiếu `custom.phone` và `custom.ownerOf`. Vì chép tay, lưới thật đổi thì bài không biết. `expect(Object.keys(now).length).toBe(15)` (bang-hang-loc-nguoi-giu.test.ts:40) ghim đúng con số của tập thiếu, nên trông như đã đủ.
- **Hình dạng 1 (đo thứ không phải đầu ra): 'luoi-khac-giu-nguyen' đo cellText, trong khi lưới nay đi qua columnCellText** — `tests/support/luoi-khac-quan-sat.ts:69` · medium · AC: AC-10
  Trường `cells` lấy từ `cellText(column.kind, v)`. Diff không sửa hàm này, và nó không nhận `column` nên không thể biết tới `valueLabels`. Thứ diff đổi là `columnCellText(column, v)`: lưới nay dùng nó cho chữ chép của ô (data-region.tsx, quanh dòng 1741), nhãn danh sách lọc và nhãn nhóm (groupRows). Nếu nhánh không có nhãn của columnCellText hỏng, `cells` vẫn bằng bảng gốc. Chỉ các cột select/status còn thấy được lỗi, gián tiếp qua `options`; cột text, person, money, area, count, date, datetime thì không. AC-10 còn hứa «sắp xếp» y như trước và diff có sửa sortRows, groupRows, nhưng observeGrids không quan sát hai hàm ấy. Thông điệp đỏ mà E11 ghim, «luoi-khac-giu-nguyen: <lưới> › <cột> đổi <thuộc tính>», không được in ở đâu: assert chỉ dùng `key` làm thông điệp, và không có bản phá thử nào trong ca.
- **Hình dạng 4 (assertion âm tính một mình): 'chip không hiện mã' không thể đỏ** — `tests/bang-hang-loc-nguoi-giu.test.ts:210` · medium · AC: AC-4
  `expect(GRID_COPY.strip.unapplied(read.dropped)).not.toContain(gone)`. `unapplied` là hàm chỉ nhận một số (`(count: number) => `${count} bộ lọc trong đường dẫn không áp được ở đây``, grid-copy.ts:74). Bài truyền vào số 1, nên kết quả không bao giờ chứa được một UUID, dù dải lọc thật vẽ gì. E3 hứa «chip của dải lọc nói «không áp được» mà không hiện mã», nhưng ca không có assert dương nào cho chữ «không áp được» và không vẽ dải lọc với cột người giữ. Ca jsdom «a keeper no label knows» cũng không bù được, vì nó truyền bộ lọc thẳng vào prop chứ không đi qua lối bị bỏ và đếm của địa chỉ.
- **Hình dạng 1 (đo đầu vào thay vì đầu ra): 'dan-qua-cot-nguoi-giu' không chạm hộp xem trước** — `tests/bang-hang-loc-nguoi-giu.test.ts:145` · medium · AC: AC-9
  AC-9 hứa giá trị dán vào cột người giữ bị bỏ và hộp xem trước nói bỏ cột ấy. Tên ca là «the keeper column in a paste is a column the preview leaves out by name». Assert duy nhất (dòng 155) chỉ xem `pasteColumnsOf` trả `{ field, header }` không có `custom`, tức là dữ liệu đưa vào hộp xem trước. Việc bỏ cột và nêu tên do `pasteTable`, `matchColumns` và `skippedColumns` của module imports quyết định; đây là các hàm thuần mà src/modules/imports/mark.test.ts:97-105 đã gọi được. Không bài nào của imports, them-can-tren-luoi hay hàng này đưa `Listing.listAgentKey` qua các hàm ấy. Nếu bên imports ghi cột này hoặc không nêu tên nó, E1 vẫn xanh. Phần «nên hộp xem trước bỏ nó theo tên» trong expected của E1 là suy luận, không phải phép đo.
- **Hình dạng 5 (tuyên quét bốn khổ, có khổ không đo gì): 'ma-thang-le' trả về sớm trên điện thoại mà vẫn được đếm đạt** — `tests/e2e/ma-can-khong-cat.spec.ts:25` · low · AC: AC-8
  E12 hứa «ca 'ma-thang-le' trên Bảng hàng, Liên hệ, Đã gửi ở bốn khổ: mã đứng thẳng lề ..., viền tiêu điểm ..., vùng bấm ...», và chay.sh ghim 12 ca đạt (3 lưới × 4 khổ). Dòng `if (isPhone(page) && (await links.count()) === 0) return;` kết thúc ca trước mọi phép đo. Bảng hàng ở 360 và 414 luôn vẽ thẻ (nó truyền `phoneList`), nên ít nhất 2 trong 12 ca xanh mà không đo gì. Chú thích đầu tệp nói lưới thẻ «is counted as such», nhưng ca không assert có thẻ, không đánh dấu skip và không in ra gì; dem-ca.mjs đếm chúng như ca đã đo. Nếu Liên hệ hay Đã gửi mất liên kết mã trên điện thoại mà còn thẻ, ca cũng xanh theo cùng lối.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E11 khai sai tệp trong paths: lệnh chạy .test.ts nhưng paths ghi .test.tsx, thiếu cả bảng gốc và bộ quan sát**
  Người dùng thấy gì: Sau này nếu có người sửa phần kiểm tra các lưới khác, kết quả xanh cũ vẫn bị coi là còn đúng. Người dùng không thấy gì khác ngay hôm nay.
  Căn cứ: Chỉ ảnh hưởng độ tin cậy của lần chấm sau, không đổi gì người dùng thấy, sửa sau rẻ.
  file: `_acceptance/bang-hang-loc-nguoi-giu/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Đổi hành vi Bảng hàng nhưng không có mục wiki/log**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng. Chỉ là lịch sử thay đổi của hàng này chưa được ghi lại cho người làm sau.
  Căn cứ: Không mất dữ liệu, không ảnh hưởng người dùng, bổ sung mục ghi sổ bất cứ lúc nào.
  file: `src/modules/listings/ui/inventory-rows.ts`
  severity: medium
  Đề xuất: known-limits

- **Tên người xem mẫu bị chép lại thay vì dùng SAMPLE_VIEWER đã có**
  Người dùng thấy gì: Chỉ ở bảng mẫu: nếu sau này đổi tên một bên, cùng một người mẫu có thể hiện hai tên ở hai màn.
  Căn cứ: Chỉ là dữ liệu mẫu, không chạm dữ liệu thật, hậu quả rất nhẹ.
  file: `src/modules/listings/sample.ts`
  severity: low
  Đề xuất: wont-fix

- **Chú thích ghi sai chỗ đứng của cột người giữ**
  Người dùng thấy gì: Người dùng không thấy gì; chỉ có một dòng chú thích nội bộ nói sai vị trí cột.
  Căn cứ: Chữ chú thích, không đổi hành vi, sửa lúc nào cũng được.
  file: `tests/loc-loi-thuong.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Xung đột khi ghi ô không cập nhật ô người giữ: hàng hiện giá và trạng thái mới nhưng người giữ cũ, và vẫn nằm trong lọc «Chưa ai giữ»**
  Người dùng thấy gì: Khi hai người cùng đụng một căn, bảng có thể vẫn ghi «Chưa ai giữ» cho căn vừa có người nhận, cho tới khi tải lại trang.
  Căn cứ: Hậu quả nhẹ và chỉ gặp khi hai người sửa cùng lúc; tải lại trang là hết, không mất dữ liệu.
  file: `src/modules/listings/ui/use-listing-cell-edit.tsx`
  severity: medium
  Đề xuất: known-limits

- **`paths` của E6 không gồm tệp mà E6 thật sự chấm, nên sửa ô lọc không làm bằng chứng E6 hoá cũ**
  Người dùng thấy gì: Sau này nếu ô lọc lại bị cắt chữ, kết quả xanh cũ có thể che mất lỗi đó.
  Căn cứ: Chỉ làm yếu việc phát hiện lỗi về sau, người dùng hôm nay không thấy khác, sửa rẻ.
  file: `_acceptance/bang-hang-loc-nguoi-giu/evals.yaml`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/14 lỗi rơi vào file không bộ đo nào phủ (_acceptance/bang-hang-loc-nguoi-giu/evals.yaml) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
