# Lối ra lượt 2 — các phép đã neo mà còn đỏ, và điều chờ chủ kho

Hồ sơ `luat-cham-va-bai-do-hong`, lượt chấm 2 bị TRẢ (E3, E9). Trang này đi kèm thẻ Lối ra (`card.html`) và gói bằng chứng
(`evidence-page.html`). Phần lớn là số đo. Những chỗ chủ kho phải quyết nằm ở mục 2, 4 và 5, kèm dòng trả lời ở cuối trang.

## 1. Từng phép đã neo mà đỏ

**Cách đo.** Dùng đúng lệnh của từng phép mà bảng lớp phán «hỏng» (lớp C1 và C2, bỏ các phép nặng chạy trình duyệt hay cơ sở
dữ liệu), chạy hai lần:

- trên cây của nhánh, 7ca536f6 (chứa main 9b3ee2a9);
- trên một bản chép sạch của main 701f309a, nơi chưa có lát nào.

Một phép chạy quá 10 phút thì dừng và ghi «chưa đo». Lần này có hai phép như thế, cả hai của
migration-vai-chu-khong-sieu-cap: chúng chờ một lượt CI trên GitHub cho commit của main.

**Đếm lại.** Báo cáo lượt 2 ghi «36 phép / 7 hồ sơ». Đếm lại từng phép được **51 phép (47 lệnh) ở 9 hồ sơ**. Số dôi ra là
bring-out-claude-design (10 phép) và dat-khoa-cau-hoi-hien E4. Từ đây mọi chỗ dùng số đếm lại.

| Loại | Số phép trên nhánh | Đỏ cả trên main nguyên trạng |
|---|---|---|
| Lỗi thật của main | 4 (english-query-words E1, E1-pha; dua-deploy-yml-len-main E1, cùng E5 đỏ theo E1) | 4 |
| Neo chưa đúng (so danh sách thay đổi với trang máy vẽ ở HEAD) | 7 | 3 — **4 phép xanh rỗng trên main, nên lát làm chúng đỏ** |
| Thước giòn — bản chép thiếu tệp | 1 (dat-khoa-cau-hoi-hien E4) | 1 |
| Thước giòn — đọc cây sống, bản công cụ đang cài, hay số cứng | 39 | 39 |
| **Cộng** | **51** | **47** |

Đọc theo chiều ngược lại: trên main nguyên trạng, cùng các phép ấy có **77 phép đỏ ở 12 trong 13 hồ sơ**. Trong đó 30 phép
đỏ trên main mà nhánh đã làm xanh (bảng 1b). Vậy lát bớt đỏ chứ không thêm. Trừ một chỗ: 4 phép so danh sách thay đổi nói ở
trên.

**Lỗi thật của main — không đưa vào Known limits:**

- english-query-words E1 và E1-pha. Đỏ trên main y hệt. #235 (hàng 12b «Thêm căn trên lưới», làm ở Mac Studio) đưa từ khoá
  tiếng Việt vào địa chỉ trang: `ma=` (mã căn mồi) và `vai=` (bản mẫu). Luật của hồ sơ english-query-words là địa chỉ chỉ
  dùng từ tiếng Anh. **G báo Mac Studio.**
- dua-deploy-yml-len-main E1, và E5 đỏ theo nó. Đỏ trên main y hệt. #204 (hàng 15, commit cea25104) sửa khối deploy.yml chép
  trong sổ tay vận hành, nhưng tệp `.github/workflows/deploy.yml` thật thì không đổi. Sổ tay và tệp lệch nhau từ dòng 40.
  Sửa sổ tay là việc của thợ. Sửa tệp quy trình là việc của chủ kho.

**Loại «neo chưa đúng».** Lát đã neo khoảng commit, nhưng phép vẫn so hai trang máy vẽ (`LO-TRINH.html`, `PRODUCT-MAP.md`) ở
HEAD. Main đã bỏ hai trang ấy khỏi kho, nên trên nhánh các phép này đỏ. Bản đang ở main của 4 phép (bring-out-claude-design E12; E10 hay E14 của ba
hồ sơ upgrade-design-assembly) không so gì nên xanh rỗng. 3 phép còn lại (E11, E15) thì trên main đỏ vì lệnh sập.

**Một điều phải nói thẳng về loại «thước giòn».** design-decisions-40-of-40 có 8 phép xanh trên nhánh (E3, E5, E7, E9, E11, E13,
E15, E17) nhưng đỏ trên bản chép sạch. Lý do: chúng đọc `design/component-registry.json`, tệp mà main đã bỏ khỏi git
(ec2c4597). Trên máy này tệp ấy còn một bản sinh ra cũ, nên phép xanh. Trên CI hay ở máy khác thì đỏ. Vậy «xanh trên nhánh»
của các phép này không đáng tin. Hàng quét lại ở mục 4 phải tính cả chúng.

### Bảng 1a — 51 phép đỏ trên nhánh (7ca536f6)

| # | Hồ sơ · phép | Loại | Trên main nguyên trạng | Dòng máy in (nhánh) |
|---|---|---|---|---|
| 1 | english-query-words · E1 | Lỗi thật của main | đỏ | `quet: 9 tu x 11 ngu canh x 5 vung · cham: 4 · giu: 14` |
| 2 | english-query-words · E1-pha | Lỗi thật của main | đỏ | `self-test: cay that khong xanh` |
| 3 | dua-deploy-yml-len-main · E1 | Lỗi thật của main | đỏ | `E1 đỏ: deploy.yml lệch khối sổ tay ở dòng 40` |
| 4 | dua-deploy-yml-len-main · E5 | Lỗi thật của main (theo E1) | đỏ | `tu-kiem: 24/27 ca đúng` |
| 5 | bring-out-claude-design · E12 | Neo chưa đúng | xanh | `changes: PRODUCT-MAP.md is not what the records at HEAD draw` |
| 6 | upgrade-design-assembly-0-33-0 · E10 | Neo chưa đúng | xanh | `changes: PRODUCT-MAP.md is not what the records at HEAD draw` |
| 7 | upgrade-design-assembly-0-33-0 · E11 | Neo chưa đúng | đỏ | `changes: PRODUCT-MAP.md is not what the records at HEAD draw` |
| 8 | upgrade-design-assembly-0-69-0 · E10 | Neo chưa đúng | xanh | `changes: PRODUCT-MAP.md is not what the records at HEAD draw` |
| 9 | upgrade-design-assembly-0-69-0 · E11 | Neo chưa đúng | đỏ | `changes: PRODUCT-MAP.md is not what the records at HEAD draw` |
| 10 | upgrade-design-assembly-0-76-0 · E14 | Neo chưa đúng | xanh | `changes: PRODUCT-MAP.md is not what the records at HEAD draw` |
| 11 | upgrade-design-assembly-0-76-0 · E15 | Neo chưa đúng | đỏ | `changes: PRODUCT-MAP.md is not what the records at HEAD draw` |
| 12 | dat-khoa-cau-hoi-hien · E4 | Thước giòn — bản chép thiếu tệp | đỏ | `bai-kiem: 0/2 ca đúng (/Users/manhphan/dev/onehub-inventory/.claude/worktrees/xem-local-du-lieu-mau-f78275/.acceptance-runs/dat-khoa-cau-hoi-hien/bai-` |
| 13 | bring-out-claude-design · E2 | Thước giòn — đọc cây sống hay số cứng | đỏ | `exports: the gate did not say: design-assembly: 26 decisions held by 41 checks, each seen failing on a changed copy` |
| 14 | bring-out-claude-design · E3 | Thước giòn — đọc cây sống hay số cứng | đỏ | `two-way: 2 case(s) did not hold` |
| 15 | bring-out-claude-design · E4 | Thước giòn — đọc cây sống hay số cứng | đỏ | `bundle: the component manifest has 370 components, not 298` |
| 16 | bring-out-claude-design · E5 | Thước giòn — đọc cây sống hay số cứng | đỏ | `two-way: 2 case(s) did not hold` |
| 17 | bring-out-claude-design · E6 | Thước giòn — đọc cây sống hay số cứng | đỏ | `leave: the last push to claude-design is at f1f0bbbc4e26, the bundle is at d75c249c1714` |
| 18 | bring-out-claude-design · E7 | Thước giòn — đọc cây sống hay số cứng | đỏ | `two-way: 2 case(s) did not hold` |
| 19 | bring-out-claude-design · E8 | Thước giòn — đọc cây sống hay số cứng | đỏ | `default: default-claude-design has an answer written: by: "Manh Phan"` |
| 20 | bring-out-claude-design · E9 | Thước giòn — đọc cây sống hay số cứng | đỏ | `two-way: 1 case(s) did not hold` |
| 21 | design-decisions-40-of-40 · E2 | Thước giòn — đọc cây sống hay số cứng | đỏ | `muc: the audit says 70 of 71, 20 held, 35 claimed, 15 recorded, not 40 of 40, 14 held, 19 claimed, 7 recorded` |
| 22 | design-decisions-40-of-40 · E3 | Thước giòn — đọc cây sống hay số cứng | đỏ | `hai-chieu: 1 of 1 case(s) did not behave` |
| 23 | design-decisions-40-of-40 · E6 | Thước giòn — đọc cây sống hay số cứng | đỏ | `loi-chu: no confirmation by Manh Phan on 2026-11-26 in the note of error-copy` |
| 24 | design-decisions-40-of-40 · E7 | Thước giòn — đọc cây sống hay số cứng | đỏ | `hai-chieu: 1 of 1 case(s) did not behave` |
| 25 | design-decisions-40-of-40 · E14 | Thước giòn — đọc cây sống hay số cứng | đỏ | `bo-chu: keys differ from the template: extra none; missing brandLicenceFrom` |
| 26 | design-decisions-40-of-40 · E15 | Thước giòn — đọc cây sống hay số cứng | đỏ | `hai-chieu: 3 of 3 case(s) did not behave` |
| 27 | nang-kit-3-1 · E9 | Thước giòn — đọc cây sống hay số cứng | đỏ | `two-way: 17/19 — hai ca phá không đỏ: E4 product-map (a), E10 dot (d)` |
| 28 | upgrade-design-assembly-0-33-0 · E2 | Thước giòn — đọc cây sống hay số cứng | đỏ | `gate: the rate did not say: 19 held and re-run here, 28 claimed by another check and not re-run` |
| 29 | upgrade-design-assembly-0-33-0 · E3 | Thước giòn — đọc cây sống hay số cứng | đỏ | `held: gate-lines without one check of color-contrast (red)` |
| 30 | upgrade-design-assembly-0-33-0 · E4 | Thước giòn — đọc cây sống hay số cứng | đỏ | `tool: mk/design-assembly.mk is not the plugin's gate step: blob a9af3d808fc7, the template's is 15c4208b99e2` |
| 31 | upgrade-design-assembly-0-33-0 · E5 | Thước giòn — đọc cây sống hay số cứng | đỏ | `held: tool-tree without the plugin folder (red)` |
| 32 | upgrade-design-assembly-0-33-0 · E6 | Thước giòn — đọc cây sống hay số cứng | đỏ | `states: check is listed by the 0.7.1 tool only` |
| 33 | upgrade-design-assembly-0-33-0 · E7 | Thước giòn — đọc cây sống hay số cứng | đỏ | `held: decision-states with raw-table unchecked on the 0.7.1 side (red)` |
| 34 | upgrade-design-assembly-0-69-0 · E2 | Thước giòn — đọc cây sống hay số cứng | đỏ | `gate: the rate did not say: 22 held and re-run here, 35 claimed by another check and not re-run` |
| 35 | upgrade-design-assembly-0-69-0 · E3 | Thước giòn — đọc cây sống hay số cứng | đỏ | `held: gate-lines without one check of color-contrast (red)` |
| 36 | upgrade-design-assembly-0-69-0 · E4 | Thước giòn — đọc cây sống hay số cứng | đỏ | `tool: the stamp's tree 6baeb3b8182f is not the tree of version 0.69.0` |
| 37 | upgrade-design-assembly-0-69-0 · E5 | Thước giòn — đọc cây sống hay số cứng | đỏ | `held: tool-tree without the plugin folder (red)` |
| 38 | upgrade-design-assembly-0-69-0 · E6 | Thước giòn — đọc cây sống hay số cứng | đỏ | `states: ledger is listed by the 0.36.1 tool only` |
| 39 | upgrade-design-assembly-0-69-0 · E7 | Thước giòn — đọc cây sống hay số cứng | đỏ | `held: decision-states with raw-table unchecked on the 0.36.1 side (red)` |
| 40 | upgrade-design-assembly-0-76-0 · E2 | Thước giòn — đọc cây sống hay số cứng | đỏ | `gate: the rate did not say: 25 held and re-run here, 37 claimed by another check and not re-run` |
| 41 | upgrade-design-assembly-0-76-0 · E3 | Thước giòn — đọc cây sống hay số cứng | đỏ | `held: gate-lines without one check of color-contrast (red)` |
| 42 | upgrade-design-assembly-0-76-0 · E4 | Thước giòn — đọc cây sống hay số cứng | đỏ | `tool: the installed plugin's tool template has tree 1bd3ffb1ab3b, not 80ed15e5d52b` |
| 43 | upgrade-design-assembly-0-76-0 · E5 | Thước giòn — đọc cây sống hay số cứng | đỏ | `held: tool-tree without the plugin folder (red)` |
| 44 | upgrade-design-assembly-0-76-0 · E6 | Thước giòn — đọc cây sống hay số cứng | đỏ | `states: check is listed by the 0.69.0 tool only` |
| 45 | upgrade-design-assembly-0-76-0 · E7 | Thước giòn — đọc cây sống hay số cứng | đỏ | `held: decision-states with raw-table unchecked on the 0.69.0 side (red)` |
| 46 | upgrade-design-assembly-0-76-0 · E8 | Thước giòn — đọc cây sống hay số cứng | đỏ | `audit: the audit said «coverage: 70 of 71 core decisions answered (20 held and re-run here, 35 claimed and not re-run, 15 recorded)», not «coverage: 4` |
| 47 | upgrade-design-assembly-0-76-0 · E9 | Thước giòn — đọc cây sống hay số cứng | đỏ | `audit: the audit said «coverage: 69 of 71 core decisions answered (20 held and re-run here, 35 claimed and not re-run, 14 recorded)», not «coverage: 4` |
| 48 | upgrade-design-assembly-0-76-0 · E10 | Thước giòn — đọc cây sống hay số cứng | đỏ | `words: missing brandLicenceFrom, a key of the words template` |
| 49 | upgrade-design-assembly-0-76-0 · E11 | Thước giòn — đọc cây sống hay số cứng | đỏ | `held: words with a stale table (red)` |
| 50 | upgrade-design-assembly-0-76-0 · E12 | Thước giòn — đọc cây sống hay số cứng | đỏ | `book: brandNoIcons: the brand page does not show the book's word «Chưa ghi bộ biểu tượng nào.» where it goes` |
| 51 | upgrade-design-assembly-0-76-0 · E13 | Thước giòn — đọc cây sống hay số cứng | đỏ | `book: brandNoIcons: the brand page does not show the book's word «Chưa ghi bộ biểu tượng nào.» where it goes` |

### Bảng 1b — 30 phép đỏ trên main nguyên trạng (701f309a) mà xanh trên nhánh

| Hồ sơ · phép | Dòng máy in trên main |
|---|---|
| bring-out-claude-design · E13 | `two-way: 1 case(s) did not hold` |
| dat-khoa-cau-hoi-hien · E1 | `kiem: không chạy được — ban-cu-mat-cau-hoi: màn dựng lại gặp chuỗi điều khiển lạ: "\u001b[90m" (.acceptance-runs/dat-khoa-cau-hoi-hien/kiem-` |
| dat-khoa-cau-hoi-hien · E2 | `kiem: không chạy được — ban-cu-mat-cau-hoi: màn dựng lại gặp chuỗi điều khiển lạ: "\u001b[90m" (.acceptance-runs/dat-khoa-cau-hoi-hien/kiem-` |
| dat-khoa-cau-hoi-hien · E3 | `kiem: không chạy được — ban-cu-mat-cau-hoi: màn dựng lại gặp chuỗi điều khiển lạ: "\u001b[90m" (.acceptance-runs/dat-khoa-cau-hoi-hien/kiem-` |
| dat-khoa-cau-hoi-hien · E4b | `kiem: không chạy được — ban-cu-mat-cau-hoi: màn dựng lại gặp chuỗi điều khiển lạ: "\u001b[90m" (.acceptance-runs/dat-khoa-cau-hoi-hien/kiem-` |
| dat-khoa-cau-hoi-hien · E1t | `kiem: không chạy được — pha-thu-tu-cu: màn dựng lại gặp chuỗi điều khiển lạ: "\u001b[90m" (.acceptance-runs/dat-khoa-cau-hoi-hien/kiem-17967` |
| dat-khoa-cau-hoi-hien · E5 | `PR thiếu tệp của thiết kế: tools/deploy/dat-khoa-ask.test.ts` |
| dat-khoa-cau-hoi-hien · E5t | `tu-kiem: 4/5 ca đúng` |
| design-decisions-40-of-40 · E10 | `dong-gan: tests/language.test.ts is not its 701f309a text with one first line // decision:terms; tests/e2e/frame.spec.ts is not its 701f309a` |
| design-decisions-40-of-40 · E11 | `dong-gan-extra: could not run: ENOENT: no such file or directory, lstat 'design/component-registry.json'` |
| design-decisions-40-of-40 · E12 | `tep-nhanh: 0 wiki log files changed, not 1` |
| design-decisions-40-of-40 · E13 | `tep-nhanh-extra: could not run: ENOENT: no such file or directory, lstat 'design/component-registry.json'` |
| design-decisions-40-of-40 · E17 | `dong-khac-row: could not run: ENOENT: no such file or directory, lstat 'design/component-registry.json'` |
| design-decisions-40-of-40 · E5 | `sau-dong-untag: could not run: ENOENT: no such file or directory, lstat 'design/component-registry.json'` |
| design-decisions-40-of-40 · E9 | `kho-man-project: could not run: ENOENT: no such file or directory, lstat 'design/component-registry.json'` |
| migration-vai-chu-khong-sieu-cap · E6 | `PR thiếu tệp của thiết kế: wiki/decisions/0052-migration-chay-bang-vai-chu-khong-sieu-cap.md` |
| migration-vai-chu-khong-sieu-cap · E6t | `tu-kiem: 3/4 ca đúng` |
| migration-vai-chu-khong-sieu-cap · E7 | `chưa đo — chờ CI GitHub cho commit của main, chạy quá 10′, đã dừng` |
| migration-vai-chu-khong-sieu-cap · E7t | `chưa đo — chờ CI GitHub cho commit của main, chạy quá 10′, đã dừng` |
| nang-kit-3-1 · E1 | `settings: marketplace not pinned to v3.1.0` |
| nang-kit-3-1 · E7 | `ci-tag: KIT_TAG of the gate job is v3.6.0, want v3.0.0 or v3.1.0` |
| nang-kit-3-1-1 · E1 | `settings: marketplace not pinned to v3.1.1` |
| nang-kit-3-1-1 · E3 | `ci-line: KIT_TAG of the gate job is v3.6.0, want v3.1.1` |
| nang-kit-3-1-1 · E7 | `ci-tag: KIT_TAG of the gate job is v3.6.0, want v3.1.1` |
| nang-kit-3-1-1 · E9 | `` |
| sua-ba-luat-lint-giao-dien · E8 | `đúng: E10 bản phá (thư mục quyết định trống) — thoát 1, có «E10 THIẾU: không trang quyết định nào trỏ d-20261126T061152Z-5»` |
| upgrade-design-assembly-0-33-0 · E8 | `design-assembly: 28 decisions held by 46 checks, each seen failing on a changed copy` |
| upgrade-design-assembly-0-69-0 · E14 | `choose-first: the gate stayed red with an intake row for src/components/candidate/probe-badge.tsx (exit 1)` |
| upgrade-design-assembly-0-69-0 · E15 | `held: choose-first with the intake row naming another file (red)` |
| upgrade-design-assembly-0-69-0 · E8 | `design-assembly: 28 decisions held by 46 checks, each seen failing on a changed copy` |

## 2. Lối 1 làm gì với các phép này, và hệ quả

**Vì sao phải chọn.** Bước trước gộp của CI soi lại bằng chứng của mọi hồ sơ có tệp đo trong PR (evals.yaml, các tệp mà phép
trỏ tới). Bằng chứng của cả 13 hồ sơ đều ghim ở commit cũ hơn main hiện tại. Vì vậy PR của hàng này chỉ gộp được khi làn ghim
lại xanh cho từng hồ sơ nó chạm. Mà làn ghim từ chối mọi hồ sơ có dù chỉ một phép đỏ.

**Lối 1 máy khuyên (nói rõ hơn thẻ trước):**

- **9 hồ sơ có phép đỏ** — bring-out-claude-design, dat-khoa-cau-hoi-hien, design-decisions-40-of-40, dua-deploy-yml-len-main,
  english-query-words, nang-kit-3-1, upgrade-design-assembly-0-33-0, 0-69-0, 0-76-0. Trả tệp của lát ở 9 hồ sơ này về
  **đúng bản đang ở main**. Phần neo đã làm vẫn nằm ở commit 7ca536f6 để hàng mới lấy lại.
- **4 hồ sơ còn lại** — chuan-hoa-he-design, migration-vai-chu-khong-sieu-cap, nang-kit-3-1-1, sua-ba-luat-lint-giao-dien.
  Giữ phần neo. Trên nhánh, mọi phép nhẹ của cả 4 hồ sơ đều xanh. Trên main, 9 phép của chúng đỏ (2 trong số đó chưa đo).
- **Đổi lời tiêu chí.** Vế cuối của AC-3 («mỗi phép hỏng đã neo và còn xanh trên main») thu lại còn 4 hồ sơ. 9 hồ sơ kia ghi
  tên vào Known limits và chuyển sang hàng mới. E3 phải đổi lời để nhận danh sách hoãn có tên. Đây là đổi một tiêu chí đã ký,
  nên chủ kho ký lại Cổng Phạm vi rồi mới chấm lượt 3.

**Hệ quả nếu chọn lối 1:**

- **Làn ghim lại của hàng này** còn 4 hồ sơ thay vì 13, và chạy được: phép nhẹ đã xanh. Các phép nặng (trình duyệt, cơ sở dữ
  liệu) thì chỉ làn ghim mới đo, nên chưa biết.
- **Dãy khác sau khi gộp.** 9 hồ sơ giữ y như main hôm nay, nên 68 phép của chúng vẫn đỏ. Dãy nào sửa tệp đo của một trong 9
  hồ sơ ấy sẽ bị đòi ghim lại, và làn từ chối. Tình trạng này có từ trước, lát không thêm vào. Dãy chỉ sửa mã sản phẩm thì
  không đưa các hồ sơ này vào PR, nên không bị chặn. 4 phép so danh sách thay đổi trở về xanh rỗng như trên main.
- **Nói thẳng:** lối 1 không thêm đỏ mới nào, nhưng giữ nguyên đỏ cũ của 9 hồ sơ. Trong vòng này không lối nào gỡ hết được đỏ
  ấy. Muốn gỡ thật thì phải có hàng mới ở mục 4.

**Lối 1, biến thể giữ bản đã neo mà đỏ (máy không khuyên):** PR của hàng này không gộp được, vì làn ghim từ chối 9 hồ sơ và
bước trước gộp đỏ. Nếu có gộp được bằng cách nào khác, 4 phép so danh sách thay đổi cũng thành đỏ thật cho mọi dãy chạm 4 hồ
sơ ấy. Biến thể này để lại đỏ cho dãy khác.

**Lối 2 (sửa rồi chấm lượt 3, không thu phạm vi)** phải sửa 47 phép thước giòn ở 9 hồ sơ, và phải chờ hai lỗi thật của main
mà hàng khác hay chủ kho mới sửa được. Không vừa trong một lượt khoảng 49 phút.

## 3. Bản sửa gốc của E9 — đã chứng tại máy

Gốc lỗi E9 ở lượt 2: bản chép được cắt từ HEAD, nên kéo cả lần gộp main vào khoảng đo. Bản sửa cắt bản chép tại đúng đỉnh
khoảng ghim, và thêm một đối chứng dương: chạy trên bản chép chưa phá thì phải xanh.

Chứng lại tại máy ngày 09/12, 12:58–13:05, trên **commit b34bc4d8cc6bf14fa66e1443e2b04ff6b7157a09** (commit thêm trang này;
commit sau nó chỉ điền mục 3 và thêm bản HTML, không đổi tệp đo nào):

- **E9** (`--tu-kiem-neo`): thoát 0. Có 7 phép so khoảng, không phép nào đọc origin/main hay điểm rẽ. Thêm một commit chạm
  vùng sau đỉnh ghim thì cả 3/3 phép vẫn xanh.
- **E7** (`--khong-noi --khoang`): thoát 0. 13 hồ sơ đã ký bị sửa, 0 phép bị bỏ, số và thứ tự phép giữ nguyên, 13 dòng sổ
  `fix` mới. Tệp `khong-noi.diff` ghi lại giống hệt bản đã commit.
- **Bản phá** (`--pha`): thoát 0, 12/12 bản phá đỏ đúng thông điệp đã ghim. Trong đó có hai ca từng đỏ sai ở lượt 2:
  «khoang-dinh-trong» và «khong-noi-lech-hai-lan». Đối chứng dương cũng đạt: chạy ba chế độ trên bản chép chưa phá đều thoát
  0, nên không có dòng «đối chứng chưa phá … không xanh».

Lần chứng đầu ở 23d8f52f cho cùng kết quả.

## 4. Đề xuất hàng mới — chủ kho quyết

**Tên:** «Quét lại cả lớp bài đo trên main hiện tại» (slug đề xuất `quet-lai-lop-bai-do-tren-main`). Mở sau khi hàng này gộp,
vì nó dùng luật L3 mà hàng này đưa vào AGENTS.md.

**Gồm:**

- 9 hồ sơ hoãn ở mục 2: 68 phép đỏ trên main, lấy lại phần neo từ commit 7ca536f6.
- 8 phép của design-decisions-40-of-40 chỉ xanh nhờ một tệp sinh ra ngoài git (mục 1).
- Khoảng 900 chỗ mà lệnh quét thấy trên main ngày 09/12 (C1 872, C2 124, C5 51), thuộc các hồ sơ ký sau 29/11. G đã tách
  phần này ra ở G-0812-102.

**Không gồm:** 4 phép lỗi thật. Chủ của chúng sửa: #235 thì Mac Studio; deploy.yml thì chủ kho hoặc hàng 15. Hàng mới chỉ
chờ các bản sửa ấy.

**Cỡ việc (máy ước):** 9 hồ sơ với 68 phép đỏ, thêm 8 phép xanh giả, thêm khoảng 900 chỗ mới. Lệnh quét trên main ngày 09/12
đếm được C1 872, C2 124, C5 51 chỗ, phần lớn ở các hồ sơ ký sau 29/11. Để so: hàng này xử 151 dòng bảng lớp ở 13 hồ sơ và
tốn hai lượt chấm khoảng 49 phút mỗi lượt, cộng một làn ghim lại. Hàng mới lớn hơn khoảng 7 lần. Máy khuyên cắt thành 2–3 hàng
T2 theo lớp: một hàng cho 9 hồ sơ hoãn cùng 8 phép xanh giả, một hàng cho C1, một hàng cho C2 và C5. Mỗi hàng ước 2 lượt chấm
khoảng 50 phút cộng một làn ghim lại. Đây là số ước, chưa đo.

**Không mở thì sao:**

- 9 hồ sơ giữ đỏ như main hôm nay. Dãy nào cần sửa tệp đo của chúng sẽ bị làn ghim chặn, rồi phải tự gỡ ngay giữa hàng của mình.
- Khoảng 900 chỗ vẫn có thể hỏng âm thầm khi kho đổi.
- 8 phép xanh giả vẫn báo xanh trên máy này.

Lát này vẫn gộp được, vì lối 1 không cần hàng mới.

**Việc đứng chờ hàng mới:**

- Mọi dãy cần sửa tệp đo của 9 hồ sơ ấy. Trước khi có hàng mới, làn ghim sẽ chặn họ.
- Phần AC-3 mà hàng này hoãn.

## 5. E7j — hội đồng chưa kết luận, ba điểm cho người xác nhận

Phép E7j hỏi: các đổi của hàng ở hồ sơ đã ký có nới phép nào không. Hội đồng ra UNCERTAIN vì chỉ đọc được 780 trong 3372
dòng mỗi tệp so sánh. Ba điểm hội đồng nêu:

1. **chuan-hoa-he-design E3: 44 ô thành 32 lần so.** Bản đã ký đếm 44 ô, trong đó có 12 ô là lưới so màu với chính nó (6 trạng
   thái × 2 nền). 12 ô ấy luôn đạt, nên không đo được gì. Bản mới so 32 lần thật (điện thoại, đầu ngăn chi tiết, lịch sử lần
   chào; mỗi thứ ở hai nền). Bản mới thêm một ca đỏ: «a cell compares the grid with itself». Ngưỡng ΔE2000 ≤ 3 giữ nguyên.
   Máy đọc là **không nới**: bỏ một phép đo rỗng và thêm một ca đỏ. Cần người xác nhận.
2. **Thời gian chờ 30 s thành 60 s** cho hai ca AC-2 của `tests/e2e/chuan-hoa-mau.spec.ts` (commit 5c454774). Đổi này chép từ
   #217 (42b5d3b6). Trên máy CI chậm hơn 1,3–1,4 lần, hai ca bị cắt ở 30 s và làm main đỏ hai lần. Số ô đo, ngưỡng màu và lần
   thử lại đều không đổi. Máy đọc là **không nới phép đo**, chỉ nới thời gian chờ. Cần người xác nhận.
3. **E1t «6/6» thành «≥ 4/6»** (migration-vai-chu-khong-sieu-cap). Chỗ này chỉ có trong **bản mồi** (`khong-noi-moi.diff`): đó
   là chỗ nới cố ý cấy vào để thử hội đồng. Bản thật đổi «5/5» thành «6/6», tức là siết thêm. Hội đồng bắt đúng chỗ cấy, nên
   đây là kết quả đúng của phép, không phải một đổi thật.

## Dòng trả lời

**Máy khuyên: lối 1 · mở · không nới · không nới.**

- **Lối 1:** đây là lối duy nhất cho PR gộp được mà không thêm đỏ mới.
- **Mở:** không mở thì đỏ cũ chặn dãy khác, và khoảng 900 chỗ vẫn có thể hỏng âm thầm.
- **44 thành 32 ô là không nới:** 12 ô bị bỏ là lưới tự so với chính nó, không đo gì; bản mới thêm một ca đỏ.
- **30 s thành 60 s là không nới:** chỉ cho chờ lâu hơn; số ô đo, ngưỡng màu và lần thử lại giữ nguyên.

Chủ kho điền vào các ô `___`. Máy không điền thay.

```text
Lối ra: ___   (1 · 2 · 3)
Hàng mới «Quét lại cả lớp bài đo trên main hiện tại»: ___   (mở · không mở)
E7j — 44 thành 32 ô: ___ ; 30 s thành 60 s: ___   (không nới · nới)
```
