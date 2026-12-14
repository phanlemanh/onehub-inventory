# Review findings: cach-ly-don-nhan-dai (round 1)

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **chay.sh leaves its Postgres container, the record lock and the temp db/ copy behind when it is stopped by SIGTERM**
  Người dùng thấy gì: If a grading run of this record is stopped from outside, a throwaway database container and a lock can stay on the machine. Later runs then wait up to half an hour or need a manual clean-up.
  Căn cứ: Impact is limited to the grading machine, nothing is lost for users, and the leftover is removable by hand or by waiting.
  file: `_acceptance/cach-ly-don-nhan-dai/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **EXIT trap is set before the lock is taken and removes the lock without checking it is this run's (G-0712-33 shape)**
  Người dùng thấy gì: A mistaken or overlapping grading run can delete the lock of another run that is in progress, so two runs may overlap. Each run uses its own database, so results stay correct.
  Căn cứ: Mild consequence, limited to the grading machine, no user data affected, and a rerun fixes any confusion.
  file: `_acceptance/cach-ly-don-nhan-dai/rang/chay.sh`
  severity: low
  Đề xuất: known-limits

- **chay.sh has no TERM/INT trap, so a killed eval leaves its Postgres container, temp copy and lock behind**
  Người dùng thấy gì: If a grading run is killed partway, a throwaway database and a lock can remain, and the next runs wait or need manual clean-up.
  Căn cứ: Only the grading machine is affected, nothing is lost for users, and it can be cleaned by hand; it duplicates another finding on the same behaviour.
  file: `_acceptance/cach-ly-don-nhan-dai/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **don() removes the lock even when this process never took it; a 30-minute stale takeover can also steal a live lock**
  Người dùng thấy gì: A wrong command or a very slow grading run can release or take over the lock of another run, so two grading runs may go at the same time on one machine.
  Căn cứ: Rare, harmless to users, and each run keeps its own database, so at worst a run is repeated.
  file: `_acceptance/cach-ly-don-nhan-dai/rang/chay.sh`
  severity: low
  Đề xuất: known-limits

- **Shape 3 (string presence instead of a relation): E4's green direction only checks that each case name appears in the verbose report, not that the case passed**
  Người dùng thấy gì: The grading check could report a pass even if some cases were skipped, for example when a direction setting is left in the environment. A weaker check could let a gap go unnoticed.
  Căn cứ: It only happens under an unusual environment setting, no user data is affected, and a person rerunning the check in a clean environment sees the truth.
  file: `_acceptance/cach-ly-don-nhan-dai/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
