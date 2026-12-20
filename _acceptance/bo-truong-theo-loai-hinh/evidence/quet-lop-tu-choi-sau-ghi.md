# Quét lớp «từ chối sau khi đã ghi» trên các cửa ghi của DT-7 (0056 L3, S4 lượt 4)

Phát hiện lượt 4: cửa thêm trả 400 «unit-attribute» khi đã tạo và ghi một căn chờ khớp cho mã gõ tay. `withCompany`
(`src/modules/identity/with-company.ts`) commit khi hàm trả một kết quả, chỉ hoàn lại khi hàm ném lỗi. Vì vậy mọi lời từ
chối trả về sau một lần ghi đều để lại bản ghi thừa.

Lớp lỗi: một cửa ghi của DT-7 trả lời từ chối sau khi đã ghi một dòng, trong cùng giao dịch, và không hoàn lại dòng ấy.

Lệnh tìm lại:

- Các cửa ghi mà DT-7 chạm:
  `git diff --name-only $(git merge-base HEAD origin/main) -- 'src/**' | grep -v test | xargs grep -lE "insert into|update [a-z_]+ set|delete from"`
  ra `src/modules/listings/create.ts` (`setTypedValues`, gọi từ cửa thêm). Ghép thêm `src/modules/listings/add-listing.ts`,
  tệp gọi nó.
- Các lời từ chối và các lần ghi của cửa thêm:
  `grep -nE 'kind: "(invalid|not-found|conflict|forbidden)"|return \{ invalid|savepoint|throw new|await (pendingOf|createListing|setTypedValues|createListingFrom)' src/modules/listings/add-listing.ts`

Cửa sửa hồ sơ (`save-door.ts`, `listings-http.ts`) không đổi trong DT-7, nên không nằm trong lớp này.

## Cửa thêm `addListing` (`src/modules/listings/add-listing.ts`), theo thứ tự chạy

| Dòng | Lời từ chối hay lần ghi | Có ghi gì trước nó? | Kết luận |
| --- | --- | --- | --- |
| 127 | `forbidden` (người giữ khác mình khi phạm vi own) | không | đúng |
| 129 | `invalid price` | không | đúng |
| 132 | `invalid unit-attribute`, mới ở lượt 4: kiểm giá trị gõ trước mọi lần ghi | không | đúng, đây là chỗ sửa |
| 134 | `invalid keeper` | không, `keeperName` chỉ đọc | đúng |
| 142, 147 | `not-found` (căn danh mục, căn chờ theo id) | không, chỉ đọc | đúng |
| 85–100 | `pendingOf` tạo căn chờ cho mã gõ tay trong savepoint riêng; tạo hỏng thì hoàn lại savepoint rồi mới trả `invalid` | savepoint được hoàn lại | đúng |
| 151 | `invalid` từ `pendingOf` | không còn gì: savepoint đã hoàn lại | đúng |
| 160 | `invalid unit-attribute` sau khi `pendingOf` có thể đã tạo căn chờ | **có**: căn chờ mới | **lỗi lượt 4**. Nay không tới được, vì phép kiểm giống hệt (`typedAttributesFit`) đã chạy ở dòng 132; giữ lại làm lưới đỡ |
| 165 | `conflict` (đã có lần chào mở trên nơi ấy) | chỉ khi `pendingOf` trả một căn chờ có sẵn, không ghi; căn chờ vừa tạo thì chưa có lần chào nào | đúng |
| 187–196 | tạo lần chào và `setTypedValues` trong savepoint; đụng khoá một-lần-chào-mở thì hoàn lại rồi **ném** `OpenRace` | ném lỗi nên `withCompany` hoàn lại cả giao dịch, căn chờ gồm luôn | đúng |
| 243 | `conflict` do bắt `OpenRace` ở tay nắm cửa | giao dịch đã hoàn lại | đúng |

## Kết quả

Một chỗ thuộc lớp, ở dòng 160, đã sửa ở lượt này. Mọi lời từ chối khác hoặc đứng trước lần ghi đầu tiên, hoặc đi qua
savepoint được hoàn lại, hoặc ném lỗi để cả giao dịch hoàn lại.

Ca đỏ trước, xanh sau:

- Đơn vị: `src/modules/listings/add-listing-attributes.test.ts`, ca «refuses a wrong value on a unit typed by hand before
  making the unit». Trước khi sửa, bài nhận `[savepoint add_pending_unit, insert …]`; sau khi sửa, không câu ghi nào.
- Postgres: `tests/db/bo-truong-theo-loai-hinh.db.test.ts`, ca E5 «a wrong typed value on a code typed by hand: 400,
  and no pending unit is left behind».

Kết quả chạy ở `evidence/do-ca-do-luot-4.txt`.
