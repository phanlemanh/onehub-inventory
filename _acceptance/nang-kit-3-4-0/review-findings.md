## Trong hợp đồng

- **Bộ đệm kéo kit giữ thẻ giả tạo lúc NK340_PRETAG, nên lượt chấm không đo thẻ thật như hồ sơ khẳng định** — `_acceptance/nang-kit-3-4-0/rang/kiem-ban-cai.mjs:16` · medium · AC: AC-4
  fetchKitWithTag (và fetchKit ở kit.mjs:39) dùng lại thư mục trong os.tmpdir() chỉ cần `v3.4.0^{commit}` và HEAD trùng sha. Lượt chạy có NK340_PRETAG=1 đã tạo ở đó một thẻ cục bộ nhẹ (`git tag -f v3.4.0 a31a44a7`), và lượt sau không bao giờ kéo lại. Soát trên máy: cả `nk340-kitref-v3.4.0` lẫn `nk340-kit-v3.4.0` có `refs/tags/v3.4.0` kiểu `commit`, tức thẻ nhẹ giả. Thẻ thật có chú thích (f002497f) thì phải ra kiểu `tag`. Vì vậy E4 (kiem-ban-cai --ref v3.4.0) vẫn chạy trên thẻ giả. Điều này trái với chú thích ở kit.mjs:22-24 («the graded run never sets NK340_PRETAG, so every measure then fetches the real tag»), với AC-4 («lấy từ chính thẻ … thẻ có chú thích f002497f») và với dòng của design doc («chạy trên bản kéo thẻ thật đều xanh»). Mã nguồn vẫn đúng commit, và AC-2 hỏi thẻ trên GitHub qua ls-remote. Nhưng phép đo bản cài theo thẻ chưa từng chạy trên thẻ thật. Muốn khép lỗ này thì điều kiện dùng lại bộ đệm phải đòi thẻ có chú thích (cat-file -t = tag) hoặc so với ls-remote, hoặc lượt chấm phải xoá bộ đệm.
- **The temp-folder cache reuses kit copies tagged locally before v3.4.0 existed, so the graded runs never checked the real annotated tag** — `_acceptance/nang-kit-3-4-0/rang/kit.mjs:36` · medium · AC: AC-4
  kit.mjs says the graded run never sets NK340_PRETAG, so every measure fetches the real tag. That is not true. `fetchKit` (kit.mjs:38-42) skips the fetch whenever the cached `$TMPDIR/nk340-kit-v3.4.0` has HEAD == a31a44a7. `fetchKitWithTag` (kiem-ban-cai.mjs:16) and `kitPair` (kit-diff.mjs:31) only check that the local `v3.4.0^{commit}` peels to the sha, and a lightweight local tag passes that check. None of the three looks at where the tag came from.  What the cache holds on this machine: - `nk340-kit-v3.4.0`, `nk340-kitref-v3.4.0` and `nk340-pair-v3.3.0-v3.4.0` all have `refs/tags/v3.4.0` as a lightweight tag. `for-each-ref` gives objecttype=commit, a31a44a7. - Those refs were written at 10:31-10:33 +0700 (03:31-03:33Z). That is before the real tag was pushed at 04:20Z, so they come from the `NK340_PRETAG=1` path (`git tag -f`). - The real tag is annotated. `git ls-remote` gives `f002497f refs/tags/v3.4.0`, and in the `nk340-pair` cache the real `v3.3.0` is objecttype=tag.  So E4 ran `kiem-ban-cai.mjs --ref v3.4.0` against a tag the machine made itself, not the annotated tag f002497f that AC-4 and the design doc (line 14: «chạy trên bản kéo thẻ thật đều xanh») say was checked. Step 4 of the plan («bằng thẻ thật, không đặt cờ») silently did not happen. The files are the same by sha, so the plugin versions and gate results still hold. But the claim that the install check passed on the real tag has no evidence behind it.  Fix: drop the cache when the local tag is not an annotated tag matching `ls-remote` (for example, compare `git rev-parse v3.4.0` with the ls-remote object f002497f). Or wipe the `nk340-*` folders in `os.tmpdir()` before the graded run, then run E4/E5 again.
- **Shape 6 (author's checkout measured instead of the artifact under test): measures reuse a tmpdir kit cache that holds the author's forged local v3.4.0 tag** — `_acceptance/nang-kit-3-4-0/rang/kit.mjs:36` · medium · AC: AC-4
  fetchKit (kit.mjs:36-39), fetchKitWithTag (kiem-ban-cai.mjs:14-17) and kitPair (kit-diff.mjs:28-36) all use a fixed path, os.tmpdir()/nk340-kit*-v3.4.0, and return early without fetching whenever the local ref `v3.4.0^{commit}` equals the pinned sha. On this machine every cache dir (nk340-kitref-v3.4.0, nk340-kit-v3.4.0, nk340-pair-v3.3.0-v3.4.0) has refs/tags/v3.4.0 as a lightweight `commit` ref written at 10:32-10:33. That ref came from `git tag -f` under NK340_PRETAG (kit.mjs:31). The remote tag is annotated (object f002497f) and was recorded only at 11:30 (eb884d6c). So E4 (`kiem-ban-cai --ref v3.4.0 ... cài đúng tag`) and the other measures read the tag the author made locally, not the published tag. That contradicts the comment at kit.mjs:22-24, which says the graded run fetches the real tag. E2 checks the remote peel separately, so the sha is still verified. But AC-4's promise ('a fetch of the kit that carries the tag') is measured on a cache the author built before the tag existed.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Dấu thời gian `at` trong sổ quyết định và gap-probe muộn hơn commit đã ghi chúng**
  Người dùng thấy gì: Nhật ký ghi lại việc chủ kho duyệt có vài mốc giờ sai lệch khoảng nửa tiếng so với lúc thực tế ghi. Ai đọc lại lịch sử để đối chiếu sẽ thấy giờ không khớp.
  Căn cứ: Chỉ lệch giờ trong nhật ký, không làm mất hay sai nội dung quyết định, và không ảnh hưởng người dùng cuối; sửa lại giờ sau này rẻ nhưng cũng không gấp.
  file: `_acceptance/nang-kit-3-4-0/decisions.jsonl`
  severity: medium
  Đề xuất: known-limits

- **Phép đo dẫn chiếu tiêu chí AC-12 không có trong hợp đồng**
  Người dùng thấy gì: Một phép kiểm tự ghi nhầm số tiêu chí nó thuộc về, nên người lần theo sẽ bị chỉ tới một mục không tồn tại. Kết quả kiểm vẫn đúng.
  Căn cứ: Chỉ gây nhầm khi đọc tài liệu, không ảnh hưởng kết quả hay người dùng, và chi phí sửa không đáng so với hậu quả.
  file: `_acceptance/nang-kit-3-4-0/rang/key-reads.mjs`
  severity: low
  Đề xuất: wont-fix

- **libOnly tạo thư mục tạm mà không bao giờ dọn**
  Người dùng thấy gì: Mỗi lần chạy phép kiểm này để lại thêm vài thư mục tạm trên máy người chạy, chiếm dung lượng dần. Sản phẩm không bị ảnh hưởng.
  Căn cứ: Chỉ tốn chút dung lượng ở thư mục tạm, hệ điều hành tự dọn khi khởi động lại; không mất dữ liệu.
  file: `_acceptance/nang-kit-3-4-0/rang/key-reads.mjs`
  severity: low
  Đề xuất: wont-fix

- **Vòng đã ở trạng thái implemented nhưng chưa có mục nhật ký wiki**
  Người dùng thấy gì: Việc nâng kit chưa được ghi vào nhật ký thay đổi của kho, nên người sau tra lịch sử sẽ không thấy mục này. Chức năng không bị ảnh hưởng.
  Căn cứ: Chỉ thiếu một dòng lịch sử, người dùng không thấy gì; thêm sau rất rẻ và không mất gì.
  file: `_acceptance/nang-kit-3-4-0/contract.md`
  severity: low
  Đề xuất: known-limits

- **Shape 3 (substring presence where the promise is a relation): kit-diff checks the fetch and the run in the gate job only as separate regex matches**
  Người dùng thấy gì: Phép kiểm việc kéo kit của CI có thể bỏ sót một lỗi hiếm khi kéo đúng bản kit nhưng chạy nhầm thư mục khác. Hiện CI vẫn chạy đúng.
  Căn cứ: Chỉ là phép kiểm hơi lỏng cho lỗi hiếm; CI thật chạy mỗi PR sẽ lộ ra ngay nếu hỏng, người dùng không bị ảnh hưởng.
  file: `_acceptance/nang-kit-3-4-0/rang/kit-diff.mjs`
  severity: medium
  Đề xuất: known-limits

- **Shape 5 (claims to cover a class with point cases only): E13 claims 'every reader' but has no red case for the gate's red_on_base reader (docKhoaDoSan)**
  Người dùng thấy gì: Một nhánh kiểm về cách cổng đọc cấu hình chưa có ca thử cố ý làm hỏng, nên nếu nhánh đó hỏng thật thì phép kiểm có thể không báo. Hiện nó đang đọc đúng.
  Căn cứ: Chỉ là khoảng trống trong độ phủ của phép kiểm, hành vi thực tế đang đúng; bổ sung ca thử sau không tốn nhiều.
  file: `_acceptance/nang-kit-3-4-0/rang/two-way.mjs`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 (negative assertion without a real positive control): the E6 two-way tests use a run compared with itself as the positive control**
  Người dùng thấy gì: Ca thử xác nhận phép so sánh hai bản kit lại so kết quả với chính nó nên luôn xanh, chưa chứng minh phép so sánh đúng trên dữ liệu hai bản thật. Phép đo chính vẫn chạy trên hai bản thật.
  Căn cứ: Chỉ làm ca thử đối chứng yếu, kết quả thật được đo ở chỗ khác; không ảnh hưởng người dùng và sửa không gấp.
  file: `_acceptance/nang-kit-3-4-0/rang/two-way.mjs`
  severity: low
  Đề xuất: known-limits

- **Shape 3 (substring presence where the promise is a numeric value): gate-control accepts `rules ran=0` as 'ran rules'**
  Người dùng thấy gì: Một phép so sánh cổng giữa hai bản kit có thể coi là đạt khi cổng không chạy luật nào. Phép đo chính về số luật đã chạy vẫn đòi lớn hơn không.
  Căn cứ: Chỉ là lỗ hổng hẹp ở phép so sánh phụ, đã có phép đo chính chặn; người dùng không bị ảnh hưởng.
  file: `_acceptance/nang-kit-3-4-0/rang/gate-control.mjs`
  severity: low
  Đề xuất: known-limits

- **Shape 6 (hardcoded ROOT): settings.measure reads the base from repoRoot() instead of the root it receives**
  Người dùng thấy gì: Nếu chạy phép kiểm cài đặt trên một bản sao khác của kho, nó sẽ so với nhánh gốc của kho gốc nên có thể cho kết quả lệch. Khi chạy bình thường thì đúng.
  Căn cứ: Chỉ xảy ra khi chạy ngoài cách dùng thông thường, kết quả sai sẽ lộ ra ngay; sửa không đáng công.
  file: `_acceptance/nang-kit-3-4-0/rang/settings.mjs`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
