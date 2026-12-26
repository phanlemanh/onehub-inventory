---
type: evidence
title: Chiều đỏ của AC-11, chạy trên 8b03d37ca
---

# Chiều đỏ của AC-11

Ngày 26/12/2026. Mỗi dòng trả lại một lỗi trên bản chép sạch rồi chạy bài của nó, bằng `python3 -I rang/faults.py`. Cả 33 phép đỏ đúng câu.
Số đầu tên phép là dòng của bảng «Mười một dòng của câu 2»; dấu «-» là chỗ nhận thêm.

Lượt đầu trên `8b03d37ca` có 32 phép đỏ, một phép không ai canh: đồng nghiệp sửa xen giữa hai lần lưu của mình. Đã thêm một ca, rồi chạy lại
riêng phép ấy trên cây có ca mới; dòng của nó dưới đây là lượt chạy lại.

| Phép phá | Bài | Câu đỏ |
| --- | --- | --- |
| 1 a box takes words while it saves | 1 failed, 43 passed (44) | changed after it was sent: lost, or not what was saved |
| 3 a late answer closes the box typed in | 1 failed, 43 passed (44) | typed in the box open now |
| 3 a late refusal is drawn in the next box | 1 failed, 43 passed (44) | expected '' to match /\[Tên\].*Thử lại sau/ |
| 4 a box opened again forgets what was sent | 8 failed, 36 passed (44) | the old name stood over the one just sent |
| 5 the edit goes with the right to see the owner | 2 failed, 17 passed, 45 skipped (64) | typed owner lost with the right to see it |
| 5 what the server showed stays on the screen | 2 failed, 17 passed, 45 skipped (64) | read from the server, and the right is gone |
| 6 the grid's cell starts from its row | 8 failed, 4 passed, 5 skipped (17) | the cell shows a price that is being replaced |
| 6 the contact's name starts from its row | 2 failed, 16 passed, 79 skipped (97) | the cell shows a name that is being replaced |
| 6 a save that went through is forgotten | 3 failed, 1 passed (4) | a save that went through was forgotten |
| 7 the project seen is not sent | 12 failed, 2 passed, 189 skipped (203) | the server cannot tell that a colleague changed it through the other listing |
| 7 the project read since stands for the one seen | 1 failed, 13 passed, 189 skipped (203) | written over a project the person never saw |
| 8 only what was typed since is sent | 7 failed, 12 passed, 184 skipped (203) | a box that showed 77 when «Lưu» was pressed was never saved |
| 8 the boxes counted on go when both fail | 2 failed, 201 skipped (203) | said to be still there, and gone |
| 9 «Hoàn tác» is not among the edits on their way | 2 failed, 7 passed, 8 skipped (17) | the cell starts from the price being taken back |
| 9 the record does not hear of it | 2 failed, 6 passed, 9 skipped (17) | the record starts from the price being taken back |
| 10 the catalog's value: undo past the edit ahead | 1 failed, 16 skipped (17) | two steps back |
| 11 the status on a phone: undo past the move ahead | 1 failed, 16 skipped (17) | «Hoàn tác» is not offered |
| 6 a contact's second save refused: its form keeps the version before the first | 2 failed, 95 skipped (97) | refused as someone else's change |
| 6 an owner's second save refused: its box keeps the version before the first | 1 failed, 63 skipped (64) | refused as someone else's change |
| 8 the unit's first price, its save failed, is taken for kept | 2 failed, 201 skipped (203) | the first price, shown when «Lưu» was pressed, was never saved |
| - the price read against itself while it saves | 1 failed, 202 skipped (203) | compared with itself |
| - the call mode's price read against itself while it saves | 1 failed, 202 skipped (203) | compared with itself |
| - the room of the error goes with it | 1 failed, 9 skipped (10) | the dialog shrinks and «Thôi» moves to where «Thử lại» was |
| 6 a contact's record takes the version of a save in the cell, and its own old name with it | 2 failed, 95 skipped (97) | the old name was written back |
| 6 the name changed in both goes through unasked | 1 failed, 96 skipped (97) | expected [ 'rename', 'update' ] to deeply equal [ 'rename' ] |
| 6 someone else's change between is taken for one's own | 1 failed, 9 passed, 88 skipped (98) | a colleague's number was written over |
| 6 a price nobody typed is sent | 4 failed, 13 skipped (17) | a price nobody typed was sent again |
| - the box of a status that ends the listing opens empty | 2 failed, 5 passed, 10 skipped (17) | an empty box |
| - the status list of a phone changes under the finger | 1 failed, 16 skipped (17) | the list changed under the finger |
| - an undo of a name that fails does not say why | 4 failed, 2 passed, 91 skipped (97) | another reason was given |
| 4 the options made from a save on its way are met as someone else's | 2 failed, 3 passed, 39 skipped (44) | expected { …(2) } to deeply equal { …(2) } |
| 4 the options made from a save that failed say they were kept | 2 failed, 3 passed, 39 skipped (44) | expected { …(2) } to deeply equal { …(2) } |
| 1 the options take words while they are saved | 4 failed, 40 passed (44) | changed after it was sent: lost, or not what was saved |

## Trên trình duyệt thật

`tests/e2e/hop-giu-cho-cau-bao.spec.ts` ở 360 và 1440, trên `8b03d37ca`: đạt 2 trên 2 (sáu ca còn lại bỏ qua theo thiết kế của bài). Bỏ phần giữ
chỗ của câu báo thì đỏ cả hai: «the buttons moved as the error went».

## Trên Postgres

`tests/db/du-an-cho-khop.db.test.ts` ở `fc88a8d5e`: 51 đạt. Với cách tra dự án cũ, ca «the project seen is gone since» đỏ: năm dự án thay vì ba.

## Ba phép thêm, trên 667e930e3

Ngày 26/12/2026, sau lượt soát phần ghép Thuế phí. Cả ba đỏ đúng câu; hai phép cũ của hồ sơ Liên hệ chạy lại trên mã mới cũng đỏ. Tổng
cộng 36 phép.

| Phép phá | Bài | Câu đỏ |
| --- | --- | --- |
| - a late refusal puts the refused words over theirs | 1 failed, 1 passed (46) | the late answer put the old words back |
| - the turn of a save left behind writes in the edit open now | 1 failed (99) | typing lost when the earlier save's turn came |
| - a paste is weighed against what is being replaced | 4 failed (21) | the pasted value is counted as no change |
