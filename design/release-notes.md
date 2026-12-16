# Release notes

What changed in this repository's design system, newest first.

## 2026-12-15: rule written: `structure:PendingUnit/assignPendingUnitProject`

<!-- design-assembly: rule -->

- changed: `structure:PendingUnit/assignPendingUnitProject` written: surface dialog, mode edit
- why: «Giữ khuyến nghị — hàng chờ screens-layout-pendingunit-assignpendingunitproj»
- screens to bring over: company-layer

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
