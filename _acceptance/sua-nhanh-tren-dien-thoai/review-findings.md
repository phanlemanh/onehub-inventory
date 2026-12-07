# Review findings: sua-nhanh-tren-dien-thoai (round 1)

## Trong hợp đồng

- **A failed Closed/Withdrawn move from the phone quick edit is swallowed: no message reaches the person** — `src/modules/listings/ui/record-parts/quick-edit.tsx:259` · high · AC: AC-6
  When a move needs more input (Closed, Withdrawn), `pick` closes the bottom sheet and opens row 4's StatusNeedsDialog. Its `onSave` does `void moveTo(edit.value, edit)`. `NeedsDialog.submit` then calls `onClose()` straight away (listing-cell-edit.tsx:648), so the dialog is gone too. `moveTo` -> `save` writes through `writeSafely` before `runDoorChange` is reached. On any failure (refused / offline / conflict / expired / fault), `save` returns the outcome at line 110 without calling `runDoorChange`'s `sayFailure`. `moveTo` turns that into a sentence and returns it, and `void` throws it away. The sheet and the dialog are both closed, so no screen shows `quick-edit-error` and no toast appears. The person is told nothing and believes the listing moved to Closed/Withdrawn when it did not. This path differs from the existing pattern it says it copies: on the grid the same dialog's `onSave` goes through `save` in use-listing-cell-edit.tsx, where `runDoorChange({ write: ..., failed })` reports every failure (and the cell rolls back). It also breaks the rule that errors are never silently swallowed. The tests (tests/sua-nhanh-tren-dien-thoai.test.tsx ~l.340-390, e2e AC-4) only cover the success path of the needs dialog, so nothing catches it. Suggested fix: when `moveTo` returns a failure sentence on this path, show it through `notifyResult`, or let `runDoorChange` do the real write, as the grid does.
- **Status move through row 4's dialog (Closed/Withdrawn) fails silently on the phone quick edit** — `src/modules/listings/ui/record-parts/quick-edit.tsx:286` · high · AC: AC-6
  For a move that needs more (Closed, Withdrawn), `pick` closes the bottom sheet and opens StatusNeedsDialog. The dialog's onSave is `void moveTo(edit.value, edit)`, and NeedsDialog calls `onClose()` right after onSave (listing-cell-edit.tsx:640-648). When the write fails (refused, offline, conflict, expired, fault), `save()` returns the outcome early without calling runDoorChange, so no notice is raised. `moveTo` then returns `failedSentence(...)`, and the caller drops it because of the `void`. By then the sheet and the dialog are both closed, so nothing on screen shows the error: the person thinks the listing is Closed or Withdrawn, and it is not. The grid's own dialog path (`onSave={(row, edit) => void save(row, edit)}` in use-listing-cell-edit.tsx) goes through its save, which reports failures. The phone path needs to report the failure too, for example by calling runDoorChange with the real write so sayFailure runs, or by sending the sentence to notifyResult. The tests only cover the success path of the Closed/Withdrawn dialog (tests/sua-nhanh-tren-dien-thoai.test.tsx:346-387).
- **Shape 4 (negative assertion with no positive control): the AC-8 'no reload' check cannot fail** — `tests/e2e/sua-nhanh-tren-dien-thoai.spec.ts:297` · high · AC: AC-8
  Lines 297 and 302-304 compare performance.getEntriesByType("navigation").length before and after the save. A document has exactly one PerformanceNavigationTiming entry. After a reload, page.evaluate runs in the new document and still gets 1, so the check is always 1 === 1. No step shows this check turning red when the page really does reload, and no message is pinned to it. So the AC-8 promise 'with no reload' (E8 says 'đếm sự kiện load = 0 sau khi mở trang') is not measured. To measure it, mark the window (for example window.__mark = 1) before the save and assert the mark is still there afterwards, or count load events.
- **Shape 5 (claims to sweep the threshold class but has one point case): E2 has no table of price pairs on both sides of the threshold** — `tests/sua-nhanh-tren-dien-thoai.test.tsx:157` · high · AC: AC-2
  E2 promises a table, written in the test beforehand, of (old, new) price pairs on both sides of the threshold: exactly at the threshold, threshold + 1 đồng, a drop beyond the threshold, and a lease. The expected answer for each pair is to come from the repo's real priceAsksAgain, and the test is to count that it ran as many pairs as the table has rows, with the red message 'pair <cũ>→<mới>: sheet asked <a>, row 4 rule says <b>'. The describe block «price asks again» (from line 157) has only one asking pair (3.2 tỷ → 5 tỷ, line 181). The one non-asking pair (3.2 → 3.3 tỷ) sits in AC-1. Nothing tests the boundary, nothing calls priceAsksAgain, and nothing counts the pairs. A threshold hand-written into the slot that differs from PRICE_SWING_ASK (for example 0.25 or 0.5) would still pass, because 5 tỷ is far above it.
- **Shape 5 (claims to sweep all roles but has only a hand-written list): E7 lacks the half that reads every ontology role from the permission table** — `tests/sua-nhanh-tren-dien-thoai.test.tsx:530` · medium · AC: AC-7
  E7 promises two things. First, the hand-written 4-role table, with a count of exactly 4. Second, for every role in the ontology, the price block and the badge are buttons if and only if the role has updateListing in the generated permission table, with roles read from the repo's permission function and no hand-written list. The 'permitted roles' block has only TABLE (line 530) with 4 hand-written roles. Nothing iterates over the ontology's roles, nothing reads the permission table, and the count of 4 is never asserted. A new role, or a wrong permission for any role outside these 4, would not be caught.
- **Shape 3 (presence asserted where the promise is a relation): withdrawnReason toBeTruthy and closeDate matched only by format** — `tests/sua-nhanh-tren-dien-thoai.test.tsx:388` · medium · AC: AC-4
  E4 promises that the save 'gửi withdrawnReason đã chọn' and 'closeDate đúng giá trị đã điền', which is a relation between the value chosen in the dialog and the value written. Line 388 only asserts withdrawnReason toBeTruthy(), so any reason would pass, including one other than the radio clicked. The test does not read the chosen radio's value to compare. Line 370 only matches closeDate against /^\d{4}-\d{2}-\d{2}$/, never against the date the dialog shows or fills in. A slot that sends the wrong reason or the wrong date would still be green.
- **Shape 3 (status asserted where the promise is a relation) and shape 2 (hand-written DB row): the 'real PATCH' round only checks for a 200** — `tests/sua-nhanh-tren-dien-thoai.test.tsx:371` · medium · AC: AC-4
  E4 promises that the sheet's changes go through the real httpSaveDoor to the real handler and that 'bản ghi đọc lại mang đúng giá trị đã điền'. In realDoor() (lines 266-336), the fake client answers every select with a listing row written by hand in the reader's snake_case shape (line 284 and nearby). It answers every update with { rows: [], rowCount: 1 } and never records the update's params. customCheck is also stubbed to always ok (line 326). The assertions at lines 371 and 389 are only answers toEqual([200]). Unlike listings-http.test.ts, which inspects the update params, nothing compares the values the handler wrote with the close price or reason that was filled in, and no record is read back. The price path (field listPrice) never goes through the real door either, although E4 names it.
- **Shape 5 (a matrix axis that measures nothing): the sale/lease dimension of the 24 AC-3 cases checks no label** — `tests/sua-nhanh-tren-dien-thoai.test.tsx:254` · low · AC: AC-3
  E3 promises that each case lists the right steps 'nhãn bằng nhãn của bảng nhãn theo loại giao dịch'. The loop at line 241 doubles the matrix over tx (sale/lease). For statuses that are not locked, though, line 254 compares only options(), the data-status-option keys, against nextStatuses(from), and that does not depend on tx. The visible label of each step (statusLabel(s, tx)) is never asserted. So half of the 24 cases repeat the same measurement, and a sale/lease label mix-up would pass.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Status sheet has no in-flight guard, so a second tap sends a second write built on the stale status**
  Người dùng thấy gì: If someone taps a status option twice quickly on the phone, two changes can be sent, and Undo may then restore the wrong status. The person can see the result and fix it by hand.
  Căn cứ: It needs a fast double tap and is rare. Nothing is lost, because the person can see the status and correct it, so ship it and record the limit.
  file: `src/modules/listings/ui/record-parts/quick-edit.tsx`
  severity: medium
  Đề xuất: known-limits

- **Shape 5 (claims a written-ahead matrix with a count but has only point cases): E1, E8 and E9 never assert 'bài đếm đúng N'**
  Người dùng thấy gì: The automatic checks do not prove they ran every planned size and step combination. A combination could be skipped without anyone noticing.
  Căn cứ: The product behaves as intended, and this only affects how complete the checks are. It can be fixed later at low cost with no effect on users.
  file: `tests/e2e/sua-nhanh-tren-dien-thoai.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 (negative assertion with no positive control in the same run): the AC-1 Thôi/Esc/outside test asserts only that nothing was saved**
  Người dùng thấy gì: The check that closing the sheet saves nothing could in theory pass without measuring anything if the sample save log broke. The product itself behaves correctly.
  Căn cứ: The risk is small, because another test in the same file already proves the save log works. Fixing it adds little protection for users.
  file: `tests/e2e/sua-nhanh-tren-dien-thoai.spec.ts`
  severity: low
  Đề xuất: wont-fix

- **Shape 2 (expected value hand-written in the reader's format): the 'Hiểu là' line is compared with a hand-built string**
  Người dùng thấy gì: If the wording of the "Hiểu là" line changes later, this check could drift from the real sentence. Today the person sees the correct sentence.
  Căn cứ: The impact is low, because a wording change would make the check fail visibly and be fixed then. The fix costs more than the risk.
  file: `tests/e2e/sua-nhanh-tren-dien-thoai.spec.ts`
  severity: low
  Đề xuất: wont-fix

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
