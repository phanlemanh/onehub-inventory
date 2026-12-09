# Nâng kit nghiệm thu từ delivery-loop v3.1.1 lên v3.3.0 — design

Ngày: 2026-11-29 · Hồ sơ: `_acceptance/nang-kit-3-3-0/` · Nhánh `claude/nang-kit-3-3-0-4e616d`, cắt từ `origin/main`
`7e620f0b` (đã kiểm lúc mở phiên: HEAD = `origin/main`).

## Vì sao

Mốc 3.3.0 của `phanlemanh/delivery-loop` gom vòng vá `va-loi-dot-nen` (#56) và vòng gốc `xanh-phai-duoc-chung` (#59) để kho
này nâng kit MỘT lần. Kho đang ghim `v3.1.1` và chưa từng nhận `v3.2.0`, nên vòng làm phần «Kho tiêu thụ làm gì khi nhận»
của cả hai mục 3.2.0 và 3.3.0 trong `CHANGELOG.md` của kit. Mốc chỉ tính là «được kho nhận» khi một commit trên nhánh chính
của kho này kéo kit ở thẻ `v3.3.0`. Đề bài: `migration/de-bai-inventory-3-3-0.md` (nhánh `chuyen-nha` của kho kit), lời chủ
kho «Mở phiên mới cài đặt 3.3.0 nâng cấp cho repo inventory».

**Cập nhật 29/11 ~22:34: thẻ `v3.3.0` đã gắn**, bóc tới `c3db0a5c48cdd3f610dc72f0a33269c3d0f66e39` (thẻ có chú thích `5f8ab92e`) — đúng commit các số đo dưới đây đã dùng. Lúc soạn, **thẻ `v3.3.0` chưa có** (`git ls-remote --tags` rỗng lúc 22:17). PR mốc #60 của kit đã gộp tại `c3db0a5c`; vòng
mốc gắn thẻ sau khi `tests` trên commit gộp xanh. Vòng này đi hai nấc: S0–S1 và Cổng Phạm vi làm ngay; mọi bước đổi ghim chỉ
chạy khi thẻ có. Không ghim vào commit hay nhánh thay cho thẻ. Số đo của bản mới dưới đây chạy bằng mã ở `c3db0a5c` (bản
kéo trong thư mục tạm, chỉ để đo); khi thẻ có, ma trận kiểm thẻ bóc đúng commit ấy (AC-2) — thẻ trỏ chỗ khác thì mọi số đo
dưới đây phải đo lại.

## Thay đổi

Hai dòng, mỗi dòng một tệp — như ba lần nâng trước:

1. `.claude/settings.json`, `extraKnownMarketplaces.delivery-loop.source.ref`: `v3.1.1` → `v3.3.0`. Tệp thuộc
   `risk_tiers.t3_paths`, nên vòng là **T3**.
2. `.github/workflows/ci.yml`, `KIT_TAG` của việc `gate` (dòng 172): `v3.1.1` → `v3.3.0`. Máy không được sửa
   `.github/workflows/**` (`Edit` bị chặn ở `.claude/settings.json`; PR #141 muốn gỡ chặn ấy còn mở). Máy giữ bản vá một
   dòng ở `_acceptance/nang-kit-3-3-0/ci-kit-tag.patch` và chỉ áp bằng `git apply` khi chủ kho cho ở Cổng Phạm vi (Hỏi-1) —
   khuôn chủ kho đã nhận ở `nang-kit-3-0` và `nang-kit-3-1-1`.

### «Chép lại ba tệp lớp CI» không áp vào kho này

Ghi chú phát hành 3.3.0 dặn kho đã chép lớp CI (khối `INIT-CI-COPY-LIST` của `commands/acceptance-init.md`, 39 tệp) chép
lại `lib/evidence-core.cjs`, `lib/out-of-contract.cjs`, `lib/workspace-record.cjs`. Kho này **không chép lớp CI**: việc
`gate` kéo cả kit theo `refs/tags/$KIT_TAG` vào `$RUNNER_TEMP/kit` rồi chạy `pre-merge-check.sh` của chính bản kéo ấy
(`ci.yml` dòng 169–200); `git ls-files` không có tệp nào mang tên trong khối. Chép lớp CI là bước «gợi ý» của
`acceptance-init`, không bắt buộc. Vì thế, đổi `KIT_TAG` là đủ để ba tệp CI chạy **chính là** bản ở thẻ, từng byte. AC-5
đo điều đó thay cho phép so tệp chép: kho không mang bản chép nào của 39 tệp, và việc `gate` chạy kit từ thẻ.

Ghi lại cho phiên giữ đợt (không phải việc của vòng): đề bài và ghi chú phát hành viết như thể mọi kho tiêu thụ chép lớp CI;
Inventory thì không — câu «Xong là … ba tệp lớp CI khớp bản ở thẻ» với kho này đúng theo định nghĩa.

## Kit đổi gì giữa `v3.1.1` và `c3db0a5c`

`git diff --name-only v3.1.1 c3db0a5c -- plugins/`: 41 tệp — `acceptance-gate` 13 (6 dưới `lib/`, 3 dưới `scripts/`:
`dinh-tuyen-may.cjs`, `gate-card.js`, `so-man.cjs`), `dispatch` 20, `feature-loop` 8 (gồm `workflows/acceptance-verify.js`
— khối dựng bảng «Điều kiện của PASS»), `roadmap` và `knowledge` chỉ đổi số. `pre-merge-check.sh` không đổi; luật C8 mới
sống trong `lib/`. Bốn lệnh executor của kho (`script.product_map`, `design.floor`, `design.khuon`, `design.ui_check`) chạy
`product-map.mjs`, `design-floor-s4.mjs`, `design-floor-khuon.mjs`, `design-scan.js` dưới gốc lõi — không tệp nào trong số
ấy đổi; AC-5 kiểm chúng còn ở thẻ.

## Bốn đổi hành vi mặc định không qua khoá

| #   | Từ    | Đổi gì                                                                                                                          | Ở kho này                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| --- | ----- | ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | 3.2.0 | Lệnh nối lại đợt (`dispatch`) trên tài khoản quá ngưỡng báo trước trả kế hoạch rỗng và dừng; trước đây vẫn trả kế hoạch mở chip | Kho cài `dispatch`. Không đợt nào chạy trên máy này (không có `.acceptance-runs/` ở checkout chính); chạm lần bàn giao tài khoản kế tiếp của một đợt                                                                                                                                                                                                                                                                                                |
| 2   | 3.2.0 | `pr-san-sang` bỏ qua tệp T1 (`risk_tiers.t1_skip_globs`) khi xét vật đổi sau lượt chấm                                          | Kho khai `PRODUCT-MAP.md`, `LO-TRINH.html`, `docs/**`… là T1 và bật `stale_scope: paths`: lệnh thôi từ chối mở PR khi chỉ tệp máy sinh đổi — có lợi, không mất gì                                                                                                                                                                                                                                                                                   |
| 3   | 3.3.0 | Lưới trước-gộp xét lại hồ sơ đã ký khi PR vừa sửa tệp trong thư mục hồ sơ ấy vừa đổi tệp mà `paths` của chính nó trỏ tới        | Kit đo 0/117 lần gộp ở kho này từ 01/11. Đo lại hôm nay: chạy `pre-merge-check.sh --base origin/main` bằng 3.1.1 và bằng `c3db0a5c` trên đầu nhánh PR #139 và #147 — đầu ra **giống hệt từng dòng** ở cả hai PR (xem dưới)                                                                                                                                                                                                                          |
| 4   | 3.3.0 | Máy tự định tuyến thôi tự ghi mục ngoài hợp đồng mức nặng (`severity: high`); mục ấy về «Cần anh quyết»                         | Kho bật `ngoai_n_tu_dinh_tuyen` từ 10/11, nên chịu. Đo trên sổ của kho bằng bộ đọc 3.3.0: 18 hồ sơ có dòng máy định tuyến, 131 mục; **10 mục mức nặng (7,6 %) ở 4 hồ sơ (22 %)** — `bang-hang-dung-tay-nhu-sheet` 4, `bang-hang-the-dien-thoai` 3, `khung-va-giao-dien` 2, `loi-vao-ho-so` 1. 9/131 dòng máy không khớp lại được mục nào (tiêu đề đã trôi), nên số thật có thể lệch vài mục. Ước lượng của kit (một phần tư hồ sơ T2 xanh) khớp bậc |

**PR #139 và luật C8 gặp nhau thế nào.** #139 thêm `paths` cho 14 hồ sơ đã ký và sửa tệp trong thư mục của chúng. Dưới
3.1.1 lưới đã kéo 11 hồ sơ ấy vào diện xét (bằng chứng cũ → 11 `VIOLATION`) cộng `VIOLATION` verdict REJECT của chính hồ sơ
`ve-sinh-bai-do-va-luat-cham`; dưới `c3db0a5c` cùng 12 dòng, cùng thứ tự. Luật C8 không thêm chặn nào cho #139 hôm nay; #139
vẫn phải tự gỡ 11 hồ sơ cũ (ghim lại trong chính PR hay tách phần sửa hồ sơ) như trước khi nâng. Sau khi #139 gộp, mọi PR
sau chạm tệp trong `paths` của 14 hồ sơ ấy VÀ sửa thư mục của chúng sẽ bị xét — ca hẹp, lối gỡ như kit nói.

## Hồ sơ đang giữa vòng lúc nâng

Trên `origin/main`: 0 hồ sơ `implemented`/`verified` (93 hồ sơ: 88 `signed-off`, 5 `machine-cleared`). Hai hồ sơ giữa vòng
sống trên nhánh PR đang mở:

| Hồ sơ                           | PR   | Trạng thái                       | Thẻ Cổng Bằng chứng 3.1.1                                     | Thẻ dựng bằng `c3db0a5c`                                                                                                                                                                                                                                                            |
| ------------------------------- | ---- | -------------------------------- | ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `khung-luoi-va-ngan-chi-tiet-2` | #147 | `verified`, T2, PENDING-JUDGMENT | «14/16 phép kiểm máy đạt · 2 CHƯA đạt — xem lại trước khi ký» | «16/16 phép kiểm máy đều đạt» + dòng «2 eval mang kết quả từ lượt trước — lượt này không chạy lại: E1, E5»; năm mục Ngoài-12…16 dời lên khối «Cần anh quyết»; dòng «2 dòng sổ đã bị thay — không in» thay cho hai dòng sổ cũ. Verdict, câu ký một dòng và 21 ô cần người giữ nguyên |
| `ve-sinh-bai-do-va-luat-cham`   | #139 | `implemented`, T2, lượt 2 REJECT | thẻ trả lại                                                   | chữ trên thẻ giống hệt từng dòng; dữ liệu thẻ thêm `bi_thay` và `trong_hop_dong_vua` (hai mục trong hợp đồng mức vừa) nhưng thẻ REJECT không in                                                                                                                                     |

`nhap-excel` (ca kit đo «20/24 → 24/24») đã ký trên `origin/main`, không còn giữa vòng.

**Luật của kit: không đổi engine dưới chân một vòng đang chạy.** PR nâng kit không đổi engine của hai vòng ấy cho tới khi
chúng tự gộp `main` vào nhánh: CI của mỗi nhánh đọc `KIT_TAG` của chính nhánh, và phiên chạy bản đang cài trên máy (3.1.1,
tới khi chủ kho cài lại). Máy khuyên **không chờ, không ghim lại** (Hỏi-3): #147 chỉ có lợi (thẻ thôi đếm sai hai ô mang
sang, phán quyết không đổi); #139 không đổi gì; lượt chấm kế của #139 chạy trên bản đã cài lúc ấy và, nếu là 3.3.0, ghi
thêm bảng «Điều kiện của PASS».

**Đợt `nen`** (`docs/plan/dot-nen`): thư mục chạy `.acceptance-runs/dieu-phoi-nen/` không có ở máy này — đợt chạy trên máy
khác, nên máy không đọc được đợt còn mở hay lõi đợt ở bản nào. Bản tổng kết đợt của kit
(`docs/plans/2026-11-28-hat-giong-tong-ket-dot-nen-onehub-inventory.md`) ghi lõi đợt 3.1.0, plugin 3.1.1. Gói đợt trong kho
còn mang hai khoá sức khoẻ kit đã bỏ (`swap_gb`, `rss_gb`) — nêu kèm, không sửa ở vòng này.

## Bảng khoá — đo lại trên `origin/main` `7e620f0b`

Mốc 3.3.0 không thêm khoá cấu hình. Bốn khoá đã bật (không hỏi lại), đọc lại trong `_acceptance/config.yaml`:
`feature_loop.ngoai_n_tu_dinh_tuyen: true`, `feature_loop.gop_theo_loi_ky: true`, `feature_loop.do_san_tren_nen: true`,
`risk_tiers.stale_scope: paths`. Năm dòng chưa bật — mỗi dòng một câu ở Cổng Phạm vi, máy ghi cả câu trả lời «không» kèm
lý do vào sổ:

| Dòng                                 | Số đo hôm nay                                                                                                                                                                                                                                        | Máy khuyên                                                                                                                                                                                                         | Hệ quả từng lối                                                                                                                                              |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `feature_loop.repin_parallel_suites` | 69 làn ghim lại (đếm theo `run_id` khác nhau trong `run-log.jsonl` của các hồ sơ) từ 14/11, trung vị 13,2 phút, tổng 21,6 giờ máy; 216 dòng `repin-do` (làn đỏ hoặc bị ngắt). Đề bài 28/11 ghi 110 làn — khác cách đếm (đề bài không nêu định nghĩa) | **Giữ tắt.** Lý do «tắt có chủ ý» còn đứng: ba lệnh suite của kho (`make check`, `make build`, `make e2e`) cùng ghi `.next/` và bộ e2e dựng cơ sở dữ liệu kiểm; kit dặn chưa bật khi suite cùng ghi một tài nguyên | Bật: làn ngắn lại nhưng hai lệnh cùng ghi `.next/` có thể đỏ oan, phải chạy làn hai cách và so mã thoát trước. Tắt: như hôm nay                              |
| `lo_trinh.chan`                      | 93 hồ sơ mới từ 09/11; 37 không thuộc hàng lộ trình nào                                                                                                                                                                                              | **Chưa bật.** Phần lớn hồ sơ ngoài lộ trình là nâng kit, công cụ, hạ tầng; giới hạn kit đã khai (hai phiên cùng thêm hàng một lúc có thể mất một hàng) có thật khi đợt chạy nhiều dãy                              | Bật: mọi hồ sơ mới thuộc một hàng, máy tự thêm hàng khi mở từ câu mô tả; đổi lại nguy cơ mất hàng khi chạy song song. Tắt: 4/10 hồ sơ tiếp tục không có hàng |
| `ban_do.ngoai_git`                   | 54/74 commit gộp vào `main` từ 14/11 chạm `PRODUCT-MAP.md` hoặc `LO-TRINH.html`. Chưa đo bao nhiêu lần là xung đột thật                                                                                                                              | **Chưa bật ở vòng này.** Thiếu số xung đột thật; kho đã có `roadmap-merge-driver`. Nếu anh muốn, mở một vòng riêng có đo xung đột trước                                                                            | Bật: hai tệp rời git, PR thôi xung đột ở chúng; phải khai nhánh xem cho bên đọc qua GitHub, đảo bằng ba bước ngược. Tắt: như hôm nay                         |
| `governance/delegation.yaml`         | Kho chưa có tệp (chỉ `governance/autonomy.yaml`). Bản đọc nhận hai quyền `merge`, `merge-order`                                                                                                                                                      | **Không viết lúc này.** Không đợt nào đang mở; tệp chỉ có tác dụng cùng ô `tu_merge` của một đợt. Máy không viết tệp này khi anh chưa nói                                                                          | Viết: giám sát gộp theo quyền và xếp thứ tự gộp trong đợt. Không: giám sát hỏi anh như hôm nay                                                               |
| Ô `tu_merge` của thẻ mở đợt          | Không đợt nào mở trên máy này                                                                                                                                                                                                                        | **Quyết khi mở đợt kế**, mặc định tắt                                                                                                                                                                              | Bật: chỉ có nghĩa khi bản uỷ quyền nhận `merge`. Tắt: bấm gộp là của anh                                                                                     |

Không bật khoá nào trong PR này: một mối quan tâm mỗi PR (AGENTS.md). Dòng nào anh nói «bật» thành một PR riêng sau vòng.

## Phép đo

Mọi phép đo kéo kit theo thẻ vào `os.tmpdir()` ngoài kho, đối chiếu commit với ma trận viết trước
(`rang/matrix.mjs`), và không dựa vào bản cài trên máy. Dựng lại từ `_acceptance/nang-kit-3-1-1/rang/` (đã qua lượt chấm),
đổi ma trận sang `v3.1.1 → v3.3.0`:

- `settings.mjs` — một dòng đổi; sáu plugin bật đúng bằng chợ ở thẻ.
- `tag.mjs` — thẻ `v3.3.0` bóc tới `c3db0a5c48cdd3f610dc72f0a33269c3d0f66e39`; năm gói `3.3.0`, `diagram-design` `3.0.0`.
- `ci-line.mjs` — `ci.yml` khác nhánh gốc đúng dòng `KIT_TAG`; `ci-kit-tag.patch` là đúng diff ấy.
- `kiem-ban-cai.mjs` — `kiem-ban-cai.mjs --ref v3.3.0` của chính thẻ trên một bản kéo có thẻ ra `TỔNG KẾT: ĐẠT`, số mục đạt
  bằng tổng số mục.
- `kit-diff.mjs` (đổi) — 41 tệp đổi như ma trận; ba tệp lớp CI nằm trong số đổi giữa `v3.2.0` và `v3.3.0`; kho không mang
  bản chép nào của 39 tệp khối `INIT-CI-COPY-LIST`; việc `gate` kéo `refs/tags/$KIT_TAG` và chạy `pre-merge-check.sh` của
  bản kéo; bốn lệnh executor chạy tệp có ở thẻ.
- `gate-control.mjs` — cổng `--recheck-all` trên merge-base bằng `v3.1.1` và `v3.3.0`: cùng tập hồ sơ thông, 0 dòng chặn;
  trên HEAD hai kit in cùng các dòng phán.
- `signed-cards.mjs` (mới) — thẻ Cổng Bằng chứng của MỌI hồ sơ `signed-off`/`machine-cleared` ở merge-base dựng bằng
  `v3.1.1` và `v3.3.0` (lời hứa AC-9 của `va-loi-dot-nen`, AC-10 của `xanh-phai-duoc-chung`). Đo trước lúc soạn trên
  `7e620f0b`: **92/93 giống từng byte**; hồ sơ `english-query-words` (đã ký 23/11) đổi «5/17 phép kiểm máy đạt · 12 CHƯA
  đạt» thành «17/17 … đều đạt» kèm dòng «12 eval mang kết quả từ lượt trước». Phép đo ghim đúng ngoại lệ ấy và đòi nó chỉ
  khác ở hai dòng mang sang.

### Lệch của kit (ghi cho phiên giữ đợt, không sửa ở vòng này)

Ghi chú phát hành 3.3.0 nói «hồ sơ ĐÃ KÝ giữ thẻ như cũ từng byte» và «Hồ sơ đã ký giữ bộ đọc hai dạng cũ». Ở kho này một
hồ sơ đã ký (`english-query-words`) nhận bộ đọc mới của #49: ô mang sang dạng khác hai dạng chuẩn nay được đếm, nên thẻ đã
ký đổi. Đổi theo chiều đúng (thẻ cũ báo sai 12 ô chưa đạt) và không chạm phán quyết; nhưng lời hứa «từng byte» không đứng ở
kho này. Máy không mở issue hay bình luận ở kho kit.

- `gate-branch.mjs` — cổng của kit theo `KIT_TAG` trên HEAD: chạy hơn 0 luật; trước chữ ký mọi dòng chặn gọi tên hồ sơ này;
  sau chữ ký 0 dòng.
- `two-way.mjs` — mỗi phép đo xanh trên vật lành, đỏ với thông điệp ghim trên bản sao bị phá.

## Kế hoạch (trình cùng Cổng Phạm vi — mặc-ký đã đi theo khuyến nghị «gộp Gate 1.5»)

Kế hoạch đủ ở `docs/superpowers/plans/2026-11-29-nang-kit-3-3-0.md`. Tóm tắt: (1) chờ thẻ, kiểm thẻ bóc `c3db0a5c`;
(2) viết `rang/` từ khuôn 3.1.1; (3) đổi dòng `ref` ở `.claude/settings.json`; (4) `git apply` bản vá `KIT_TAG` (nếu Hỏi-1
có); (5) cặp hai chiều cho mọi phép đo mới; (6) `make check`; (7) S4.

## Máy đang cài gì (không phải việc của vòng)

Phiên này nạp feature-loop và acceptance-gate `3.1.1` từ bộ nhớ đệm. Cài sáu gói theo thẻ `v3.3.0` là việc mức máy của chủ
kho (Hỏi-2); máy in lệnh trong mô tả PR và không tự chạy. Sau khi cài: mở phiên MỚI.

## Rủi ro

- CI đổi `KIT_TAG` trong cùng PR: việc `gate` của chính PR này chạy luật 3.3.0. Đo ở AC-6 và AC-8.
- Thẻ là đối tượng có thể gắn lại; phép đo ghim commit, thẻ trỏ chỗ khác là đỏ — và mọi số đo «bản mới» ở design này đo lại.
- Thẻ có thể không bao giờ được gắn ở `c3db0a5c` (vòng mốc gặp lỗi `tests`): khi ấy ma trận đổi theo commit thẻ thật, ghi
  dòng sổ `fix`, không lặng lẽ sửa.
