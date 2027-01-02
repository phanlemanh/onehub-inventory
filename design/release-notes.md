# Release notes

What changed in this repository's design system, newest first.

## 2027-01-01: rules changed: `decision:focus-follows-the-reopened-grid`

<!-- design-assembly: rule -->

- changed: the note of `decision:focus-follows-the-reopened-grid` says that a status pick now filters the grid that is open, so the button that keeps the keyboard is the same one; the rule itself, its source and its check stay
- why: row NQ-E: a pick that drew the grid anew threw away the words being typed in an open record
- answered by: Manh Phan, 2027-01-01, at the scope gate of giu-chu-khi-ho-so-dung-lai: «Duyệt như khuyên», that a picked status keeps the record and the words; the wording of the note is a machine's and no person has confirmed it
- screens to bring over: none; the inventory is brought over in the same row
- files: design/decisions.yaml

## 2026-12-31: upgraded to design-assembly 0.145.0

<!-- design-assembly: upgrade 0.142.0 -> 0.145.0 -->

- changed: the tool copy from 0.142.0 to 0.145.0
- why: the installed plugin is newer than the repository's copy of its tool
- screens to bring over: none
- tool files: 9
- checks added: ledger-shapes gains template-use
- rows added: none
- left to do: design/book-words.json lacks 2 word(s) of the book: brandLicenceFrom, cell
- plugin: design-assembly 0.145.0

## 2026-12-24: rule written: `structure:ConversationEntry/edit`

<!-- design-assembly: rule -->

- changed: `structure:ConversationEntry/edit` written: surface page, mode edit
- why: «duyệt; Cổng Đáng: làm» — Cổng Phạm vi hàng ZL-8a, bảng trạng thái của design.md: hai nút «Về căn đang bán», «Về việc mua» ngay dưới dòng tin chưa rõ phía
- screens to bring over: inbox

## 2026-12-25: rule written: `structure:OwnerReplyReading/edit`

<!-- design-assembly: rule -->

- changed: `structure:OwnerReplyReading/edit` written: surface page, mode edit
- why: «/acceptance-gate:approve tra-loi-thanh-ket-qua-goi duyệt; Hỏi-1: A»
- screens to bring over: company-zalo

## 2026-12-25: rule written: `structure:OwnerReplyRecord/create`

<!-- design-assembly: rule -->

- changed: `structure:OwnerReplyRecord/create` written: surface page, mode edit
- why: «/acceptance-gate:approve tra-loi-thanh-ket-qua-goi duyệt; Hỏi-1: A»
- screens to bring over: inbox

## 2026-12-25: rule written: `structure:OwnerReplySuggestion/create`

<!-- design-assembly: rule -->

- changed: `structure:OwnerReplySuggestion/create` written: surface page, mode edit
- why: «/acceptance-gate:approve tra-loi-thanh-ket-qua-goi duyệt; Hỏi-1: A»
- screens to bring over: inbox

## 2026-12-24: rule written: `structure:ConversationCard/create`, `structure:ConversationPhoto/create`

<!-- design-assembly: rule -->

- changed: `structure:ConversationCard/create` written: surface page, mode draft
- changed: `structure:ConversationPhoto/create` written: surface page, mode draft
- why: «/acceptance-gate:approve the-can-va-anh-chu-gui duyệt» — Cổng Phạm vi hàng ZL-7, trang có bản bấm được của thẻ căn và ảnh chủ nhà gửi trong Hộp thư
- screens to bring over: inbox

## 2026-12-28: rules changed: `decision:record-panel`, `decision:record-call-width`

<!-- design-assembly: rule -->

- changed: `decision:record-panel` says how a screen reaches the one record frame: `DataRegion` beside a grid, `ListRecord` beside a framed list; no screen or block builds a panel on the right of its own. `decision:record-call-width` no longer has a lower limit: from a window of 768 a call is recorded in the frame at every width of the work area
- why: Today opened its own dimmed sheet on the right since row 14, against decision 0024: the same job, recording a call, had two looks, two lists of answers and two ways to save, and a call recorded on Today never reached the unit's history. Now both places save one call of the unit, «no answer» included, which is a choice followed by «Lưu» as in the record
- answered by: Manh Phan, 2026-12-27: «Soát và sửa gốc dọn dẹp tránh tái phát bỏ các quyết định đã lỗi thời.», «Đưa Hôm nay về khung chung» and «các quyết định không có gì thay đổi, chỉ là điều chỉnh lại sai lệch về đúng»; the wording of the rows is a machine's and no person has confirmed it
- screens to bring over: none; today and inventory are brought over in the same row, and tests/behavior-guard.test.ts turns red on a panel built another way
- files: design/decisions.yaml, design/behaviors.md, design/patterns/trang-chu.md, design/patterns/danh-sach-khung.md, design/patterns/ho-so-can.md, design/screens/today.yaml, design/intake/danh-sach-mo-ho-so.yaml

## 2026-12-24: rule written: `structure:Conversation/unlockConversation`

<!-- design-assembly: rule -->

- changed: `structure:Conversation/unlockConversation` written: surface dialog, mode edit
- why: «ZL-3 và ZL-5: có làm, duyệt phạm vi, không đổi câu nào» — Cổng Phạm vi hàng ZL-3, bảng trạng thái của design.md: nút đứng ở chỗ nút gửi mở hộp gọi xác nhận
- screens to bring over: inbox

## 2026-12-24: rule written: `structure:Conversation/saveSenderAsContact`

<!-- design-assembly: rule -->

- changed: `structure:Conversation/saveSenderAsContact` written: surface dialog, mode edit
- why: «ZL-3 và ZL-5: có làm, duyệt phạm vi, không đổi câu nào» — Cổng Phạm vi hàng ZL-3, bảng trạng thái của design.md: hộp hai ô tên và số ở cuộc của người lạ
- screens to bring over: inbox

## 2026-12-24: rule written: `structure:Conversation/assignConversation`

<!-- design-assembly: rule -->

- changed: `structure:Conversation/assignConversation` written: surface page, mode edit
- why: «ZL-3 và ZL-5: có làm, duyệt phạm vi, không đổi câu nào» — Cổng Phạm vi hàng ZL-3, bảng trạng thái của design.md: ô người phụ trách ở đầu cuộc trò chuyện
- screens to bring over: inbox

## 2026-12-25: rule written: `decision:type-tabs-are-the-type-filter`

<!-- design-assembly: rule -->

- changed: `decision:type-tabs-are-the-type-filter` written: the type tabs of the inventory are the filter of its type column seen another way; a tab only takes columns away, a saved view keeps its own, and a narrow line turns the tabs into one button, then gives the room to the status button
- why: row BHH2 (the-loai-hinh-bang-hang), after the owner's picture and words of 2026-12-25
- answered by: Manh Phan approved the scope at the scope gate of BHH2 on 2026-12-25; the wording of the row is a machine's and no person has confirmed it
- screens to bring over: none
- files: design/decisions.yaml, design/behaviors.md, design/screens/inventory.yaml

## 2026-12-24: rule written: `decision:one-answer-one-look`

<!-- design-assembly: rule -->

- changed: `decision:one-answer-one-look` written: the chosen answer of every «choose one» group has a soft fill and a ✓, never the look of the button that saves; one block draws it, src/components/candidate/choice-button.tsx
- why: row NQ-C of docs/plan/lo-trinh.json, the scope gate of 2026-12-24
- answered by: approved by Manh Phan at the scope gate of don-mot-khoi-mot-kieu on 2026-12-24
- screens to bring over: none
- files: design/decisions.yaml

## 2026-12-24: rule written: `decision:one-block-one-look`

<!-- design-assembly: rule -->

- changed: `decision:one-block-one-look` written: a shared block looks and behaves the same on every screen; a screen that needs it otherwise is declared with its reason, or is a debt with the row that repays it; five tests read the whole product instead of a list of screens kept by hand
- why: row NQ-B (canh-mot-khoi-mot-kieu), after the consistency report of 2026-12-19; the checks read a hand-written list of buttons, so a new screen that differed left them green
- answered by: Manh Phan approved the scope at the scope gate of NQ-B on 2026-12-24; the wording of the row is a machine's and no person has confirmed it
- screens to bring over: members, fee schedule, admin log, contacts, import and the unit record of the inventory, by row NQ-C
- files: design/decisions.yaml, design/behaviors.md

## 2026-12-24: rule written: `structure:MessagingRelation/sendFriendInvitation`

<!-- design-assembly: rule -->

- changed: `structure:MessagingRelation/sendFriendInvitation` written: surface panel, mode draft
- why: «Kiểm lại chúng ta có 2 nơi có thể thực hiện invite đó là trên bảng liên hệ và Liên hệ ở bảng hàng hoặc nơi có liên hệ.»; «Duyệt bốn lối khuyên» — Cổng Phạm vi hàng ZL-4, thiết kế ghi ô lời chào mở ngay tại chỗ trong hồ sơ, không thêm màn, ngăn hay hộp thoại
- screens to bring over: contacts

## 2026-12-24: rule written: `structure:Conversation/findOwnerOnZalo`

<!-- design-assembly: rule -->

- changed: `structure:Conversation/findOwnerOnZalo` written: surface page, mode edit
- why: «Duyệt trang mới» — Cổng Phạm vi hàng ZL-2, trang có bản mẫu ba vùng chủ kho chọn cùng ngày («Chốt như vậy»)
- screens to bring over: inbox

## 2026-12-24: rule written: `structure:ConversationEntry/create`

<!-- design-assembly: rule -->

- changed: `structure:ConversationEntry/create` written: surface page, mode draft
- why: «Duyệt trang mới» — Cổng Phạm vi hàng ZL-2, trang có bản mẫu ba vùng chủ kho chọn cùng ngày («Chốt như vậy»)
- screens to bring over: inbox

## 2026-12-24: rule written: `structure:ConversationEntry/view`

<!-- design-assembly: rule -->

- changed: `structure:ConversationEntry/view` written: surface page, mode read
- why: «Duyệt trang mới» — Cổng Phạm vi hàng ZL-2, trang có bản mẫu ba vùng chủ kho chọn cùng ngày («Chốt như vậy»)
- screens to bring over: inbox

## 2026-12-24: rule written: `structure:Conversation/edit`

<!-- design-assembly: rule -->

- changed: `structure:Conversation/edit` written: surface page, mode edit
- why: «Duyệt trang mới» — Cổng Phạm vi hàng ZL-2, trang có bản mẫu ba vùng chủ kho chọn cùng ngày («Chốt như vậy»)
- screens to bring over: inbox

## 2026-12-24: rule written: `structure:Conversation/view`

<!-- design-assembly: rule -->

- changed: `structure:Conversation/view` written: surface page, mode read
- why: «Duyệt trang mới» — Cổng Phạm vi hàng ZL-2, trang có bản mẫu ba vùng chủ kho chọn cùng ngày («Chốt như vậy»)
- screens to bring over: inbox

## 2026-12-23: rule written: `structure:PendingSubdivision/linkPendingSubdivision`, `structure:PendingSubdivision/unlinkPendingSubdivision`

<!-- design-assembly: rule -->

- changed: `structure:PendingSubdivision/linkPendingSubdivision` and `structure:PendingSubdivision/unlinkPendingSubdivision` written: a project the company made is linked to a catalog project, and the link taken back, in a dialog opened by the row's own button on the company layer screen; the list is read again after the save
- why: row DT-11 (danh-muc-du-an-vnre); a company had to tick and assign its units one page at a time to bring them to a catalog project
- answered by: Manh Phan, at the scope gate of DT-11 on 2026-12-22 (Hỏi-2)
- screens to bring over: none, only the company layer screen lists these projects
- files: design/structure.yaml

## 2026-12-22: rule written: `structure:MessagingChannel/remove`

<!-- design-assembly: rule -->

- changed: `structure:MessagingChannel/remove` written: surface dialog, mode edit
- why: «Cổng Đáng: làm · duyệt, nhận cả năm khuyến nghị — Cổng Phạm vi hàng ZL-1, hợp đồng AC-6: bấm «Ngắt» thì hộp hỏi lại»
- screens to bring over: company-zalo

## 2026-12-22: rule written: `structure:MessagingChannel/create`

<!-- design-assembly: rule -->

- changed: `structure:MessagingChannel/create` written: surface dialog, mode edit
- why: «Cổng Đáng: làm · duyệt, nhận cả năm khuyến nghị — Cổng Phạm vi hàng ZL-1, Hỏi-2 lối A: mã hiện trong hộp»
- screens to bring over: company-zalo

## 2026-12-22: rule written: `structure:MessagingChannel/view`

<!-- design-assembly: rule -->

- changed: `structure:MessagingChannel/view` written: surface page, mode read
- why: «Cổng Đáng: làm · duyệt, nhận cả năm khuyến nghị — Cổng Phạm vi hàng ZL-1, Hỏi-2 lối A: các hàng cài đặt trong trang riêng»
- screens to bring over: company-zalo

## 2026-12-22: rule written: `decision:group-name-of-an-empty-cell`

<!-- design-assembly: rule -->

- changed: `decision:group-name-of-an-empty-cell` written: while the inventory is grouped by building, a unit in no building stands in the group of its complex, else of its project; the name is in the column after the building's, with the count, and the building cell says «—»
- why: row DT-9 (ma-can-khong-co-day); low-rise projects without rows put all their units into one group «Chưa ghi»
- answered by: Manh Phan, at the scope gate of DT-9 on 2026-12-22 (Hỏi-3)
- screens to bring over: none, only the inventory grid groups by building; the other grids keep «Chưa ghi»
- files: design/decisions.yaml

## 2026-12-22: rule written: `decision:grid-toolbar-one-look`

<!-- design-assembly: rule -->

- changed: `decision:grid-toolbar-one-look` written: every grid has one toolbar line, what narrows the rows on the left, how they are shown on the right (Góc nhìn, Hiển thị, Toàn màn hình); columns and grouping are ticked in «Hiển thị» only
- why: row BH-7 (luoi-mot-kieu-dong-cong-cu); the owner saw one grid say «Hiển thị» and another «Cột», now on the left, now on the right
- answered by: Manh Phan, at the scope gate of BH-7 on 2026-12-19
- screens to bring over: none, all eight grids take it from the shared frame
- files: design/decisions.yaml

## 2026-12-21: rule written: `decision:focus-follows-the-reopened-grid`

<!-- design-assembly: rule -->

- changed: `decision:focus-follows-the-reopened-grid` written: when a status pick reopens the grid, the new status button gets the keyboard once the new grid stands, never on an animation frame
- why: the escape of 2026-12-20 in design/escapes.md: on a slow machine focus went to the button of the grid about to be removed, and the user had to Tab again from the top
- answered by: no answer on the decision sheet yet; a machine proposal of the record tieu-diem-ve-nut-trang-thai, shown on its Gate 2 card
- screens to bring over: none, only the inventory grid has the status button
- files: design/decisions.yaml

## 2026-12-19: rule written: `structure:Listing/changeListAgent`

<!-- design-assembly: rule -->

- changed: `structure:Listing/changeListAgent` written: surface dialog, mode edit
- why: «Giữ cả hai»
- screens to bring over: inventory

## 2026-12-19: rule written: `structure:Listing/claimListing`

<!-- design-assembly: rule -->

- changed: `structure:Listing/claimListing` written: surface inline, mode edit
- why: «Giữ cả hai»
- screens to bring over: inventory

## 2026-12-20: rule written: `decision:red-control-words`

<!-- design-assembly: rule -->

- changed: `decision:red-control-words` written: the words of a red button and of a red item in a «…» menu take `--destructive-foreground`
- why: the library's red on its own tint read 4.05:1 at rest and 3.47:1 under the pointer, under the 4.5:1 of `color-contrast`
- answered by: no answer on the decision sheet yet; a machine proposal on the batch supervisor's word (G-1912-106), shown on the Gate 2 card of ngan-goi-hoi-truoc-khi-bo, whose decisions.jsonl keeps what was answered there
- screens to bring over: none, one rule in `src/app/globals.css` reaches every screen
- files: design/decisions.yaml

## 2026-12-19: answers on the decision sheet

<!-- design-assembly: answers -->

- changed: second-column-only-places kept; left-column-one-look kept
- why: the owner's answers on the decision sheet
- answered by: Manh Phan
- files: design/decisions.yaml
- plugin: design-assembly 0.143.1

## 2026-12-19: rules changed: `decision:left-column-one-look`, `decision:second-column-only-places`

- changed: `decision:left-column-one-look` added: every left column has one look (group heads in capitals by style, an icon or a dot before each first-level entry on the head's edge, no counts); `decision:second-column-only-places` widened: the left column is the screen's main division and its places are the main way in
- why: row BH-3 (cot-trai-mot-kieu), built from the owner's trial 8caf16d1 signed at its scope gate
- who answered: waiting on the decision sheet, answered by the owner at the evidence gate of cot-trai-mot-kieu
- screens to bring over: inventory, contacts, settings

## 2026-12-18: rule written: `structure:Member/remove`

<!-- design-assembly: rule -->

- changed: `structure:Member/remove` written: surface dialog, mode edit
- why: «Đồng ý»
- screens to bring over: members

## 2026-12-12: upgraded to design-assembly 0.142.0

<!-- design-assembly: upgrade 0.140.2 -> 0.142.0 -->

- changed: the tool copy from 0.140.2 to 0.142.0
- why: the installed plugin is newer than the repository's copy of its tool
- screens to bring over: none
- tool files: 1
- checks added: none
- rows added: none
- left to do: design/book-words.json lacks 2 word(s) of the book: brandLicenceFrom, cell
- plugin: design-assembly 0.142.0

## 2026-12-15: rule written: `structure:PendingUnit/assignPendingUnitProject`

<!-- design-assembly: rule -->

- changed: `structure:PendingUnit/assignPendingUnitProject` written: surface dialog, mode edit
- why: «Giữ khuyến nghị — hàng chờ screens-layout-pendingunit-assignpendingunitproj»
- screens to bring over: company-layer

## 2026-12-12: answers on the decision sheet

<!-- design-assembly: answers -->

- changed: plug-foundations kept; plug-content kept; plug-accessibility-report kept
- why: the owner's answers on the decision sheet
- answered by: Phan Le Manh
- files: design/decisions.yaml
- plugin: design-assembly 0.140.2

## 2026-12-12: plugs chosen for three sockets, and the app frame kept

- changed: decision:plug-foundations chooses tokens (the plugin's own plug, as before); decision:plug-content chooses ux-copy; decision:plug-accessibility-report chooses axe
- changed: design/patterns/app-frame.md reads the running AppShell (src/components/templates/app-shell.tsx) as the frame's source
- why: the plugs step of adopt 0.140.2 asked the three sockets where a measured outside plug is here; the frame page closes the frame part of P3
- answered by: Phan Le Manh on 2026-12-12, each as recommended (files of design/answers/ of that day)
- screens to bring over: none; from now on a screen built or changed declares whether ux-copy reviewed its words (.claude/rules/design-assembly.md)
- plugin: design-assembly 0.140.2

## 2026-12-14: rule written: `structure:Contact/eraseContactPersonalData`

<!-- design-assembly: rule -->

- changed: `structure:Contact/eraseContactPersonalData` written: surface dialog, mode edit
- why: «Hỏi-12: khuyến nghị; Hỏi-13: khuyến nghị; Hỏi-14: khuyến nghị»
- screens to bring over: contacts

## 2026-12-14: rule written: `structure:MemberHandover/view`

<!-- design-assembly: rule -->

- changed: `structure:MemberHandover/view` written: surface page, mode read
- why: «Giữ khuyến nghị»
- screens to bring over: handover

## 2026-12-14: rule written: `structure:MemberHandover/edit`

<!-- design-assembly: rule -->

- changed: `structure:MemberHandover/edit` written: surface dialog, mode edit
- why: «Giữ cả ba»
- screens to bring over: handover

## 2026-12-14: rule written: `structure:MemberHandover/create`

<!-- design-assembly: rule -->

- changed: `structure:MemberHandover/create` written: surface dialog, mode draft
- why: «Giữ cả ba»
- screens to bring over: handover

## 2026-12-14: rule written: `structure:Member/edit`

<!-- design-assembly: rule -->

- changed: `structure:Member/edit` written: surface dialog, mode edit
- why: «Giữ cả ba»
- screens to bring over: members

## 2026-12-12: rule written: `structure:OwnerCall/create`

<!-- design-assembly: rule -->

- changed: `structure:OwnerCall/create` written: surface in-parent, mode edit
- why: «Đồng ý»
- screens to bring over: inventory

## 2026-12-12: rule written: `decision:record-call-width`

<!-- design-assembly: rule -->

- changed: `decision:record-call-width` written: in the call mode the unit record is as wide as the least of 768, three fifths of the work area and the work area less 480, never under 320; the call mode opens only from a work area of 800
- why: «Chọn A» (the owner at the scope gate of row 14a ghi-cuoc-goi, 2026-12-11)
- answered by: Phan Le Manh
- screens to bring over: inventory

## 2026-12-11: upgraded to design-assembly 0.140.2

<!-- design-assembly: before-notes 0.1.0 -> 0.112.0 -->
<!-- design-assembly: upgrade 0.112.0 -> 0.140.2 -->

- changed: the tool copy from 0.112.0 to 0.140.2
- why: the installed plugin is newer than the repository's copy of its tool
- screens to bring over: none
- 9 upgrade step(s) came before the release notes
- tool files: 40
- checks added: ledger-shapes gains release-notes
- rows added: none
- left to do: design/book-words.json lacks 2 word(s) of the book: brandLicenceFrom, cell
- plugin: design-assembly 0.140.2
