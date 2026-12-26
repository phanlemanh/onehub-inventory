# Chiều đỏ của NQ-B trên `4477a819d`

- Hồ sơ: `_acceptance/canh-mot-khoi-mot-kieu`, phép E1, E2, E3 và `rang/o-go.mjs`.
- Sha: `4477a819dede741de9898bd1f06b3c45cae5c3f1` (`origin/nhap/nqb-r2`). Bản chép riêng, `git status` sạch trước và sau mỗi lượt.
- Máy Studio, Node v24.16.0, một luồng, `DATABASE_URL` rỗng. Lượt chính 26/12/2026 03:08:10 tới 03:21:35; lượt bổ sung 03:21:39 tới 03:23:31.
- Người chạy: phiên Soát. Phiên này không viết mã của hàng.
- Đây là chứng cứ phá thử, không phải lượt chấm và không thay `make check`.

## Kết quả

- `o-go.mjs`: thoát 0, «58 text boxes in 30 files; the table is right».
- Chưa phá: tám bộ dưới `tests/mot-khoi-mot-kieu/` đều xanh, 518 bài (price 84, frame 35, owner 58, page 131, message 54, contacts 75, cells 80, today 1).
- Phá: 25 lượt. 15 đỏ đúng câu, 3 đỏ bằng câu khác, 7 xanh.
- Mỗi câu đỏ mà `expected` của E1, E2, E3 hứa đều có ít nhất một phép đỏ đúng câu; chỗ hứa «A hoặc B» thì có A hoặc B.

| Lời hứa trong `expected` | Phép chứng minh | Bài |
|---|---|---|
| E1 «typed price lost on Thôi without asking» | E1 Thoi thang vao close | price |
| E1 «asked though nothing was typed» | E1 luon coi la da go | price |
| E1 «the sheet shows a price that is being replaced» | E1 bo moc moi | price |
| E2 «the owner's typing was forgotten by the record panel» | E2 mot cho nho | frame |
| E2 «typed owner lost when another edit began» | E2 Sua goi thang | owner |
| E2 «numbers revealed before the leave question» | E2 lay so truoc khi hoi | owner |
| E2 «typing lost when … opened over the record», bản nháp | E2 nhap ghi thang | page |
| E2 «typing lost when … opened over the record», ngăn gửi | E2 gui ghi thang frame | frame |
| E2 «takes keys while it saves» hoặc «typed while it saves» | E2 bo khoa o cuoc goi (câu đầu) | page |
| E2 «was written back over the new one» | E2 bo moc sua chu nha; E2 bo moc moi o sua lien he | owner, contacts |
| E2 «refused as someone else's change» | E2 bo so ban ghi moi o sua lien he | contacts |
| E2 «the fees change under a price that was sent» | E2 bo chot phim Alt+2 | page |
| E3 «the message was dropped though only a unit was copied» | E3 chep mot can la da giu | message |

## Từng phép

Cột câu đỏ lấy câu đầu khớp lời hứa; không có thì lấy câu đỏ đầu tiên. Kịch bản cắt câu ở 170 ký tự (220 ở `pha-nqb5.py`). Các câu đỏ đi kèm nằm trong hai bản ghi thô.

### `pha-nqb.py`

| Phép | Bài | Kết quả | Khẳng định đỏ (đúng câu) | Câu đỏ, nguyên văn |
|---|---|---|---|---|
| E1 Thoi thang vao close | `price.test.tsx` | đỏ đúng câu | 6 (2) | `AssertionError: typed price lost on Thôi without asking: expected null not to be null` |
| E1 luon coi la da go | `price.test.tsx` | đỏ đúng câu | 12 (6) | `AssertionError: asked though nothing was typed: expected <div data-open data-nested …(9)>…(2)</div> to be null` |
| E1 bo moc moi | `price.test.tsx` | đỏ đúng câu | 7 (5) | `AssertionError: the sheet shows a price that is being replaced: expected '3.200.000.000' to be '3.300.000.000' // Object.is equality` |
| E2 mot cho nho | `frame.test.tsx` | đỏ đúng câu | 5 (1) | `AssertionError: the owner's typing was forgotten by the record panel: expected [] to have a length of 1 but got +0` |
| E2 Sua goi thang | `owner.test.tsx` | đỏ đúng câu | 13 (1) | `AssertionError: typed owner lost when another edit began: expected null not to be null` |
| E2 lay so truoc khi hoi | `owner.test.tsx` | đỏ đúng câu | 4 (2) | `AssertionError: numbers revealed before the leave question: expected 1 to be +0 // Object.is equality` |
| E2 nhap ghi thang | `page.test.tsx` | đỏ đúng câu | 3 (3) | `AssertionError: typing lost when Thêm căn opened over the record: expected [] to have a length of 1 but got +0` |
| E2 gui ghi thang | `page.test.tsx` | xanh | 0 (0) | – |
| E3 chep mot can la da giu | `message.test.tsx` | đỏ đúng câu | 1 (1) | `AssertionError: the message was dropped though only a unit was copied: expected null not to be null` |
| E3 giu lai loi nhan | `message.test.tsx` | đỏ đúng câu | 1 (1) | `AssertionError: asked again about a dropped message: expected <div data-open …(10)>…(2)</div> to be null` |

### `pha-nqb2.py`

| Phép | Bài | Kết quả | Khẳng định đỏ (đúng câu) | Câu đỏ, nguyên văn |
|---|---|---|---|---|
| E2 gui ghi thang owner | `owner.test.tsx` | xanh | 0 (0) | – |
| E2 gui ghi thang frame | `frame.test.tsx` | đỏ đúng câu | 1 (1) | `AssertionError: typing lost when openSendAddress opened over the record: expected [] to have a length of 1 but got +0` |
| E2 gui ghi thang contacts | `contacts.test.tsx` | xanh | 0 (0) | – |
| E2 gui ghi thang cells | `cells.test.tsx` | xanh | 0 (0) | – |
| E2 startSend thang | `page.test.tsx` | xanh | 0 (0) | – |
| E2 startSend thang | `owner.test.tsx` | xanh | 0 (0) | – |
| E3 startSend thang | `message.test.tsx` | đỏ câu khác | 1 (0) | `TypeError: Cannot read properties of null (reading 'value')` |
| E2 bo khoa ten | `page.test.tsx` | xanh | 0 (0) | – |
| E2 bo khoa ten owner | `owner.test.tsx` | đỏ câu khác | 1 (0) | `AssertionError: typed after «Lưu», lost when it was answered: expected false to be true // Object.is equality` |
| E2 bo moc sua chu nha | `owner.test.tsx` | đỏ đúng câu | 5 (1) | `AssertionError: the old name was written back over the new one: expected { fullName: '[Tên] Chủ 01', …(1) } to deeply equal { fullName: '[Tên] đã gửi', …(1) }` |

### `pha-nqb5.py` (bổ sung, cho ba câu mà hai kịch bản đầu chưa chứng minh hay mới chứng minh ở một nơi)

| Phép | Bài | Kết quả | Khẳng định đỏ (đúng câu) | Câu đỏ, nguyên văn |
|---|---|---|---|---|
| E2 bo chot phim Alt+2 | `page.test.tsx` | đỏ đúng câu | 3 (1) | `AssertionError: the fees change under a price that was sent: expected 'Excluded' to be 'Included' // Object.is equality` |
| E2 bo khoa o cuoc goi | `page.test.tsx` | đỏ đúng câu | 3 (3) | `AssertionError: takes keys while it saves: what is typed there now is lost when it is answered: expected [ 'price', 'note' ] to deeply equal []` |
| E2 bo moc moi o sua lien he | `contacts.test.tsx` | đỏ đúng câu | 4 (1) | `AssertionError: the old name was written back over the new one: expected { …(6) } to match object { fullName: '[Tên] Sửa một', …(1) }` |
| E2 bo so ban ghi moi o sua lien he | `contacts.test.tsx` | đỏ đúng câu | 1 (1) | `AssertionError: refused as someone else's change: expected <div …(3)><p></p>` |
| E2 bo so ban ghi moi o sua chu nha | `owner.test.tsx` | đỏ câu khác | 1 (0) | `AssertionError: expected [ 3, 3 ] to deeply equal [ 3, 4 ]` |

## Lượt xanh, và lượt đỏ bằng câu khác

- «E2 gui ghi thang» xanh ở page, owner, contacts, cells; `frame.test.tsx` bắt đúng câu. `chay.sh owner` chạy cả năm bộ ấy, nên phép E2 đỏ.
- «startSend thang» xanh ở page, owner và ở message đỏ bằng `TypeError` của chính bài, không phải bằng một lời khẳng định. Không tính là chứng minh. Đọc mã thì đây là lớp hỏi thứ hai: `openPickAddress` chính là `openSendAddress` (`row-pick.tsx:14`), tự hỏi trước khi mở, nên gỡ lớp ngoài thì vẫn hỏi.
- «E2 bo khoa ten» (ô tên chủ nhà) xanh ở page, đỏ ở owner bằng «typed after «Lưu», lost when it was answered». Khoá có bài giữ, nhưng câu khác hai câu `expected` hứa cho «bỏ khoá ở một nơi».
- «E2 bo so ban ghi moi o sua chu nha» đỏ bằng `expected [ 3, 3 ] to deeply equal [ 3, 4 ]`: bài thấy số bản cũ được gửi, nhưng khẳng định đỏ không mang câu hứa. Cùng lỗi ấy ở sửa liên hệ thì đỏ đúng câu.
- Đính chính: ở `3d0012501` tôi từng báo «bỏ mốc khi sửa chủ nhà» đỏ bằng câu khác câu hứa. Trên sha này nó đỏ năm khẳng định, một trong số đó đúng câu hứa. Báo cáo cũ chỉ lấy câu đỏ đầu tiên.

## Mười bảy chỗ đã phá ở `efe9d8f22` (không chạy lại trên `4477a819d`)

`src` của hai sha giống hệt nhau. Kết quả ở `pha-nqb3.txt` và `pha-nqb4.txt`, kịch bản `pha-nqb3.py` và `pha-nqb4.py`.

- 15 chỗ có bài đỏ bằng một lời khẳng định.
- «quiet read not kept» đỏ bằng `TypeError` của bài, không bằng lời khẳng định.
- «failed call not put back» xanh ở page và today: chưa bài nào giữ. Đã báo mức nhẹ; giám sát quyết chưa thêm bài.
- «layer no reread» lần đầu hỏng vì bản phá sai cú pháp; lượt đúng ở `pha-nqb4.txt`, đỏ bằng lời khẳng định.

## Chưa làm

- E4 (trình duyệt), E5 tới E14, `make check`.
- Bốn tệp mà `chay.sh` chạy thêm cho E1 tới E3: `tests/sua-nhanh-tren-dien-thoai.test.tsx`, `src/modules/contacts/ui/owner-part.test.tsx`, `tests/chep-cho-khach-ngan.test.tsx`, `tests/inventory-gui-link.test.tsx`.
- «Bỏ khoá ở một nơi» mới phá ở cuộc gọi màn rộng và ô tên chủ nhà, chưa phá lại từng nơi còn lại trên sha này.

## Chạy lại

Ở gốc một cây chép riêng, sạch, đúng sha, có `node_modules`:

```bash
node _acceptance/canh-mot-khoi-mot-kieu/rang/o-go.mjs
python3 -I <thư mục kịch bản>/pha-nqb.py
python3 -I <thư mục kịch bản>/pha-nqb2.py
python3 -I <thư mục kịch bản>/pha-nqb5.py
```

Kịch bản sửa tệp trong `src` rồi trả lại nguyên. Đừng chạy ở cây đang làm việc, và đừng chạy hai kịch bản cùng lúc trên một cây.
