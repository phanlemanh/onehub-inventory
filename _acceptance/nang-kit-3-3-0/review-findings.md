## Trong hợp đồng

- **Shape 3 (checks that strings are present when the promise is a relation): signed-cards checks the two english-query-words count lines one at a time and never ties n_old to n_new**
  file: `_acceptance/nang-kit-3-3-0/rang/signed-cards.mjs:62`
  severity: medium
  AC: AC-10
  source: measurement
  detail: AC-7 (contract.md) promises that the count line changes from «<a>/<n> … CHƯA đạt» to «<n>/<n> … đều đạt», with the same <n> on both sides. onlyCarryLines() only checks `CARD_EXCEPTION.countOld.test(diff[0][0]) && CARD_EXCEPTION.countNew.test(diff[0][1])` (line 62). Each line is checked on its own against a regex in matrix.mjs:108-109: countOld `/^\d+\/\d+ phép kiểm máy đạt · \d+ CHƯA đạt/` and countNew `/^(\1)\/\1 phép kiểm máy đều đạt/` (backreference form). The backreference only makes the new line read n/n inside itself. Nothing compares the new n with the old n (the real card has 5/17 · 12 CHƯA -> 17/17). Nothing ties m in the added line «<m> eval mang kết quả…» to the old CHƯA count (12) either. Neither regex is anchored at the end, so the rest of the count line («· 2 thật sự mới … · 1 canh hồi quy · bằng chứng đủ») can change freely. Example: a v3.3.0 card that prints «99/99 phép kiểm máy đều đạt · <any tail>» with «1 eval mang kết quả…» still makes onlyCarryLines return true, and E7 stays green. Test E7 (b) in two-way.mjs:245-254 only edits the first text node after </style>. No test breaks the relation, for example new n ≠ old n.
  rationale: AC-10 đòi bản đã phá đúng điều phép đo canh phải cho đỏ; quan hệ cùng n hai phía của AC-7 bị phá mà phép đo vẫn xanh.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Vòng nâng kit đã sang 'implemented' nhưng chưa có mục wiki log (AGENTS.md 'After you finish a task'), lệch tiền lệ nang-kit-3-1-1**
  Người dùng thấy gì: Nhật ký wiki của kho chưa ghi việc nâng kit lên bản 3.3.0, nên người đọc nhật ký sau này sẽ không thấy mốc này. Sản phẩm chạy bình thường, chỉ thiếu một dòng ghi vết.
  Căn cứ: Hậu quả nhẹ: chỉ thiếu ghi chép nội bộ, không ảnh hưởng người dùng, và có thể bổ sung bất cứ lúc nào bằng một dòng nhật ký.
  file: `wiki/log/`
  severity: low
  Đề xuất: known-limits

- **gate-control accepts a run that printed `rules ran=0` as having run rules**
  Người dùng thấy gì: Phép đo nội bộ có thể báo xanh dù cổng kiểm tra không chạy luật nào, nhưng việc đó chỉ xảy ra nếu kit hỏng bất thường. Người dùng cuối không thấy ảnh hưởng.
  Căn cứ: Hậu quả nhẹ: chỉ ảnh hưởng độ chặt của công cụ nghiệm thu nội bộ, các phép đo khác đã bắt trường hợp không chạy luật, và sửa rẻ khi cần.
  file: `_acceptance/nang-kit-3-3-0/rang/gate-control.mjs`
  severity: low
  Đề xuất: known-limits

- **worktree() leaves its mkdtemp parent folder behind on every call**
  Người dùng thấy gì: Mỗi lần chạy phép đo để lại vài thư mục rỗng trong thư mục tạm của máy. Không ảnh hưởng người dùng sản phẩm.
  Căn cứ: Hậu quả rất nhẹ: chỉ là vài thư mục rỗng trên máy dev, hệ điều hành tự dọn, không mất dữ liệu.
  file: `_acceptance/nang-kit-3-3-0/rang/kit.mjs`
  severity: low
  Đề xuất: wont-fix

- **E8 red path in evals.yaml does not match the test that runs**
  Người dùng thấy gì: Lời mô tả trong hồ sơ nghiệm thu nói khác với cách phép đo thực sự chạy, có thể làm người đọc hồ sơ hiểu nhầm. Sản phẩm không bị ảnh hưởng.
  Căn cứ: Hậu quả nhẹ: chỉ là chữ mô tả trong tài liệu nội bộ, phép đo vẫn đúng, và sửa một câu là xong.
  file: `_acceptance/nang-kit-3-3-0/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Shape 2 (hand-written fixture shaped for the reader): E4 (b)/(c) build summary lines «ĐẠT 7/8» and «ĐẠT 0/0» that kiem-ban-cai never prints, and the reader misreads the real red line**
  Người dùng thấy gì: Phép đo nội bộ kiểm dòng tổng kết bằng dòng giả, nên chưa chứng minh được cách đọc dòng đỏ thật. Người dùng cuối không bị ảnh hưởng, vì lỗi thật vẫn bị chặn bằng mã thoát.
  Căn cứ: Hậu quả nhẹ: lỗi thật vẫn bị bắt bằng đường khác, chỉ độ tin cậy của một phép đo phụ bị yếu, và có thể củng cố sau.
  file: `_acceptance/nang-kit-3-3-0/rang/two-way.mjs`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
