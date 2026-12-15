# Review findings: du-lieu-thu (round 4)

## Trong hợp đồng

- **Guide still says 18a is not merged yet, which contradicts AC-10 and its own section 13** — `docs/van-hanh/du-lieu-thu.md:73` · low · AC: AC-10
  Line 73 says «Vì vậy Đầu chủ do chủ kho mời lúc đầu chưa giữ hàng nào. Khi 18a gộp, việc bàn giao hàng ở mục 13 sẽ chuyển hàng sang cho người ấy». 18a (#315) is already merged on main (088f0cd36 Merge pull request #315). Section 13 of the same guide also describes the handover as something the owner can do now. AC-10 requires that 14b and 18a are described from the real screens and wait for no PR. The `huong-dan` group in rang/chay.sh only searches sections '### 7. ' and '### 13. ' for 'chờ PR', so it cannot catch this stale wording in the «Đăng nhập từng vai» part. Fix: rewrite the sentence in the present tense (the Trưởng nhóm hands over in section 13), and widen the check to the whole page.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **design.md (the contract's design_doc) still says 14b and 18a wait for #306 and #315, and E11 refers to a check that no longer exists**
  Người dùng thấy gì: A reader of the design note sees an old description saying two features still wait for other changes, which no longer matches the guide. The owner's trial data and the guide itself are not affected.
  Căn cứ: Only an internal note is out of date, nothing the owner or testers see is wrong, and it can be corrected any time at almost no cost.
  file: `_acceptance/du-lieu-thu/design.md`
  severity: low
  Đề xuất: known-limits

- **Re-run fails halfway on a row level security error after the guide's own step 'đổi vai của một người mẫu' (section 11)**
  Người dùng thấy gì: If the owner changes a trial person's role as the guide suggests and then loads again, the load stops partway with a technical permission error instead of a clear message. Part of the data is already loaded, and nothing is lost or duplicated.
  Căn cứ: The owner sees a confusing error but no data is lost or leaked, and loading again after restoring the role works, so it can be noted as a limit and fixed later.
  file: `tests/db/du-lieu-thu.ts`
  severity: medium
  Đề xuất: known-limits

- **Several grading groups would pass with zero test cases if a name filter stops matching**
  Người dùng thấy gì: If a test is renamed in future, some checks could report green while running nothing. Today they all run, so users see no difference.
  Căn cứ: Nothing is wrong for users now and the risk only appears after a future rename, so it is a cheap note to keep rather than urgent work.
  file: `_acceptance/du-lieu-thu/rang/chay.sh`
  severity: low
  Đề xuất: known-limits

- **Shape 5 (claims to sweep a whole class but checks only part of it): the personal-data check says it covers every row the load writes, but it reads only the plan, while loadTrialData writes more text outside the plan**
  Người dùng thấy gì: The automatic check for real-looking names and phone numbers does not read some of the text the load writes, such as call notes and labels. A real name put there by mistake in future would not be caught.
  Căn cứ: Today those texts are fixed placeholders, so no real personal data is exposed now; the gap only matters if someone later edits them, and it can be closed later.
  file: `tests/du-lieu-thu.test.ts`
  severity: medium
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
