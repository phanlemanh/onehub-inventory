# Nâng kit nghiệm thu từ delivery-loop v3.3.0 lên v3.4.0 — design

Ngày: 2026-12-02 · Hồ sơ: `_acceptance/nang-kit-3-4-0/` · Nhánh `claude/nang-kit-3-4-0-1821eb`, cắt từ `origin/main`
`47a61c12`.

## Vì sao

Mốc 3.4.0 của `phanlemanh/delivery-loop` (PR 76, commit gộp `a31a44a7`, 03:17Z 02/12) mang tới kho tiêu thụ bốn hàng của
đợt `moc-b-2911`: sổ khoá một nguồn (V2a), ảnh ui-check trên thẻ ký (AN1), sổ giới hạn có ngưỡng (DL5) và vá điều phối sau
đợt nen (DP9). Ghi chú phát hành nêu Inventory là kho nhận; mốc chỉ tính là «được kho nhận» khi một commit trên nhánh chính
kéo kit ở thẻ `v3.4.0`. Lời chủ kho 02/12: «Hiện nay delivery-loop (Kit) đã có version mới nhất, tôi muốn cập nhật để chuẩn bị
cho đợt chạy tới.», rồi chọn «Đóng đợt rồi nâng».

**Cập nhật 02/12: thẻ `v3.4.0` đã gắn lúc 04:20Z** (thẻ có chú thích `f002497f`), bóc tới `a31a44a7` — đúng commit các số đo dưới đây đã dùng; `tag.mjs` và `kiem-ban-cai.mjs` chạy trên bản kéo thẻ thật đều xanh (8/8). Đợt «nen» đóng 10:45. Lúc soạn, **thẻ `v3.4.0` chưa có** (thẻ mới nhất trên GitHub `v3.3.0`). Vòng đi hai nấc như lần trước: S0–S1, bài đo và Cổng
Phạm vi làm ngay; bước đổi ghim chỉ chạy khi đủ hai điều — thẻ có và trỏ `a31a44a7`, và phiên điều phối báo đợt «nen» đã
đóng (ghi chú phát hành: «Nâng khi kho không có đợt Điều phối nào đang chạy» — đợt mở bằng gói cũ mà đổi pha bằng gói mới
thì mất quyền tự gộp). Mọi số đo «bản mới» dưới đây chạy bằng mã ở `a31a44a7` mang thẻ cục bộ (cờ `NK340_PRETAG=1` của
`rang/kit.mjs`); lượt chấm không đặt cờ, nên mọi phép đo khi ấy kéo thẻ thật, và thẻ trỏ chỗ khác thì AC-2 đỏ.

## Thay đổi

Hai dòng, mỗi dòng một tệp — như bốn lần nâng trước:

1. `.claude/settings.json`, `extraKnownMarketplaces.delivery-loop.source.ref` (dòng 103): `v3.3.0` → `v3.4.0`. Tệp thuộc
   `risk_tiers.t3_paths`, nên vòng là **T3**.
2. `.github/workflows/ci.yml`, `KIT_TAG` của việc `gate` (dòng 175): `v3.3.0` → `v3.4.0`. Máy không sửa
   `.github/workflows/**`: máy giữ bản vá một dòng ở `_acceptance/nang-kit-3-4-0/ci-kit-tag.patch` và chỉ áp bằng `git apply`
   khi chủ kho cho (Hỏi-3) — khuôn đã nhận ở `nang-kit-3-3-0` (Hỏi-1).

PR chạm `.claude/settings.json` và `ci.yml` nên **chủ kho gộp**.

### «Chép lại năm tệp lớp CI» đạt bằng đổi `KIT_TAG`

Ghi chú phát hành dặn chép lại `lib/do-san-tren-nen.cjs`, `lib/evidence-core.cjs`, `scripts/hop-thu/hinh-dang.mjs`,
`scripts/pre-merge-check.sh` và tệp mới `scripts/so-khoa.cjs` (khối `INIT-CI-COPY-LIST` nay 40 tệp). Kho này **không chép
lớp CI**: việc `gate` kéo trọn kit theo `refs/tags/$KIT_TAG` vào `$RUNNER_TEMP/kit` rồi chạy `pre-merge-check.sh` của chính
bản kéo; `git ls-files` không có tệp nào trùng tên đích trong khối. Đổi `KIT_TAG` là đủ để cả năm tệp — kể cả
`so-khoa.cjs` — chạy đúng bản ở thẻ. AC-5 đo điều ấy. Đo 02/12: đúng năm tệp ấy là năm tệp của khối đổi giữa hai thẻ;
35 tệp còn lại của khối không đổi — khớp ghi chú.

## Kit đổi gì giữa `v3.3.0` và `a31a44a7`

`git diff --name-only v3.3.0 a31a44a7 -- plugins/`: 40 tệp — `acceptance-gate` 14 (gồm `so-khoa.cjs`, `lenh-so-khoa.cjs`,
`anh-ho-so.cjs` mới; `gate-card.js`, `evidence-page.js`, `pre-merge-check.sh`, `so-gioi-han.cjs` đổi), `dispatch` 19,
`feature-loop` 5 (`acceptance-verify.js` +9/−2: hàng soát-kho và BLOCKED khi kho khai quy trình soát mà args thiếu),
`roadmap` và `knowledge` chỉ đổi số. Bốn lệnh executor của kho (`script.product_map`, `design.floor`, `design.khuon`,
`design.ui_check`) chạy tệp dưới gốc lõi không đổi giữa hai thẻ; AC-5 kiểm chúng còn ở thẻ. `kiem-ban-cai.mjs --ref v3.4.0`
trên bản kéo ở `a31a44a7` mang thẻ cục bộ: `TỔNG KẾT: ĐẠT 8/8 — v3.4.0 (a31a44a7) cài đúng tag`.

## Ba khoá tên cũ (V2a)

Kho viết `feature_loop.ngoai_n_tu_dinh_tuyen`, `feature_loop.gop_theo_loi_ky`, `feature_loop.do_san_tren_nen` (đều `true`,
`_acceptance/config.yaml` dòng 306–308). Lệnh kiểm chỉ đọc của 3.4.0, chạy trên kho 02/12:

```
node <acceptance-gate 3.4.0>/scripts/so-khoa.cjs --kiem --root .
```

in 69 khoá, thoát 0, không dòng đỏ, và ba cờ vàng:

- `feature_loop.ngoai_n_tu_dinh_tuyen` là tên cũ của `feature_loop.route_out_of_contract` — đọc thành «bật»;
- `feature_loop.gop_theo_loi_ky` là tên cũ của `feature_loop.merge_on_signoff` — đọc thành «bật»;
- `feature_loop.do_san_tren_nen` là tên cũ của `feature_loop.red_on_base` — đọc thành «bật».

Cổng của 3.4.0 đọc ra cùng giá trị (AC-11): `resolveConfigKey` của 3.3.0 hỏi tên cũ và của 3.4.0 hỏi cả tên mới lẫn tên cũ
đều trả `true` ở cả ba khoá; bộ đọc `red_on_base` của cổng (`docKhoaDoSan`, `lib/do-san-tren-nen.cjs`) bật ở cả hai kit;
bộ đọc bash (`so-khoa.cjs --chuan-hoa`) thoát 0 trên cấu hình. Cảnh báo của ghi chú phát hành có thật: cùng bộ đọc của 3.4.0
khi thiếu `so-khoa.cjs` cạnh `lib/` đọc `do_san_tren_nen` thành tắt — cổng đóng với pin mang nhãn đỏ sẵn. Kho tránh được vì
CI kéo trọn kit (AC-5); phép đo giữ cả chiều ấy để lần sau ai chép lớp CI cũng thấy.

**Hỏi-1** — đổi ba khoá sang tên tiếng Anh trong vòng này? Máy khuyên **không**: vòng chỉ là đổi ghim (một mối quan tâm mỗi
PR); ba cờ vàng ghi vào Known limits; đổi tên là một PR riêng sau gộp. Kho không viết khoá nào dưới cả hai tên (đỏ 0).

## Khoá mới chưa khai (V2a, DL5)

`feature_loop.review_skill` và `known_limits.ledger` / `.thresholds` / `.due_days` vắng ở kho (0/3 kho tiêu thụ khai). Vắng
là hành vi cũ: lượt chấm không đòi quy trình soát riêng, thẻ không in hàng sổ giới hạn — AC-7 đo 69 thẻ ký không khung ra
từng byte. **Hỏi-2** — có khai không? Máy khuyên **không trong vòng này**; nếu muốn, một vòng riêng sau khi nâng (kho đã có
`.claude/skills/review-change/SKILL.md` làm ứng viên cho `review_skill`).

## Thẻ ký của hồ sơ đã ký (AN1)

`gate-card.js` của 3.4.0 thêm dòng «Khung ảnh ui-check — …» cho hồ sơ có khung ảnh ui-check, kể cả hồ sơ đã ký khi thẻ được
vẽ lại; ghi chú phát hành nói rõ điều này và «phán quyết không đổi». Đo trên `47a61c12` bằng `gate-card.js` của `v3.3.0` và
`a31a44a7`: **104 hồ sơ đã ký; 69 thẻ giống từng byte; 35 thẻ chỉ thêm đúng một dòng «Khung ảnh ui-check», không dòng cũ
nào đổi hay mất**. AC-7 ghim danh sách 35 hồ sơ (`CARD_FRAMES` của `rang/matrix.mjs`). **Hỏi-4** — nhận chữ đổi trên 35 thẻ
anh đã ký? Máy khuyên **nhận** (tiền lệ Hỏi-9 của `nang-kit-3-3-0`). Trang bằng chứng (`evidence-page.html`) của hồ sơ đã
ký cũng nhúng ảnh khi vẽ lại; vòng không vẽ lại trang nào.

## Cổng trước-gộp

`gate-control.mjs`: `pre-merge-check.sh --recheck-all` trên `47a61c12` bằng `v3.3.0` và `a31a44a7` — cả hai 0 dòng
`VIOLATION`, cùng 104 hồ sơ `OK` (= số hồ sơ có `contract.md`); trên HEAD hai kit in cùng 104 dòng phán. Hai luật mới của
3.4.0 không chạm kho: luật hai-tên (kho không viết hai tên) và luật «kho khai quy trình soát mà lượt chấm thiếu nó» (kho
không khai `review_skill`).

## Đợt và PR đang mở

- **Đợt «nen»**: đã đóng 02/12 lúc 10:45 (theo chữ duyệt của chủ kho, phiên điều phối báo), trước khi đổi ghim — điều kiện «kho không có đợt đang chạy» đã có; bộ xếp lượt dừng, nên lượt chấm chạy tại thư mục của phiên. Gói đợt `docs/plan/dot-nen` không khai mã dãy;
  `dieu-phoi.mjs mo` của 3.4.0 từ chối dãy mã `G` (trùng mã giám sát) — đợt kế đặt mã dãy khác `G`.
- **#139** (`ve-sinh-bai-do-va-luat-cham`, implemented) và **#163**, **#141** (cùng sửa `.claude/settings.json`; #163 chèn
  khối chợ `design-assembly` ngay sau dòng `ref`). **Hỏi-5** — máy khuyên không chờ; PR gộp sau giải chỗ chạm dòng `ref`.

## Phép đo

Dựng từ `_acceptance/nang-kit-3-3-0/rang/` (đã qua ba lượt chấm), đổi ma trận sang `v3.3.0 → v3.4.0`. Mọi phép đo kéo kit
theo thẻ vào `os.tmpdir()` ngoài kho và không dựa vào bản cài trên máy.

- `settings.mjs` (AC-1), `tag.mjs` (AC-2), `ci-line.mjs` (AC-3), `kiem-ban-cai.mjs` (AC-4) — như tiền lệ.
- `kit-diff.mjs` (AC-5, đổi) — 40 tệp như ma trận; năm tệp chép lại nằm trong số đổi, `so-khoa.cjs` không có ở thẻ cũ, cả
  năm nằm trong khối 40 tệp; kho không mang bản chép; việc `gate` kéo theo thẻ; bốn executor có ở thẻ.
- `gate-control.mjs` (AC-6), `gate-branch.mjs` + `ci-run.mjs` (AC-8) — như tiền lệ.
- `signed-cards.mjs` (AC-7, đổi) — thẻ ký đổi đúng ở 35 hồ sơ có khung, mỗi thẻ chỉ thêm một dòng khung ảnh.
- `keys-kiem.mjs`, `key-reads.mjs` (AC-11, mới) — lệnh kiểm `so-khoa --kiem` và bộ đọc của hai kit trên ba khoá tên cũ.
- `two-way.mjs` (AC-10) — 40 bài: mỗi phép đo xanh trên vật lành, đỏ với thông điệp ghim trên bản sao bị phá. Đo trước thẻ:
  20 bài không cần đổi ghim (ma trận, E5, E7, E12, E13) xanh.

## Chỗ ghi chú phát hành 3.4.0 không khớp kho thật

1. «Lớp chép CI: chép lại năm tệp» viết như thể mọi kho tiêu thụ chép lớp CI; Inventory không chép — bước ấy đạt bằng đổi
   `KIT_TAG` (như lần 3.3.0). Câu «Chép các tệp mới mà thiếu `so-khoa.cjs` thì … cổng đóng» không áp vào kho này.
2. Bước «Cài» ghi `kiem-ban-cai.mjs --may --ref v3.4.0 --root <bản clone kit>`; hồ sơ đo bản kéo của thẻ (không `--may`) —
   chế độ `--may` đọc sổ cài của máy, là việc sau gộp của chủ kho.
3. Máy này đang cài lẫn: dự án Inventory nạp `acceptance-gate`, `feature-loop`, `dispatch` 3.3.0 nhưng `roadmap`,
   `knowledge` 3.4.0 cho thư mục của phiên này (sổ cài `installed_plugins.json`). Ghi chú không nói tới cài lẫn; lệnh cài theo
   thẻ sau gộp xoá nó.

Mọi điều khác của phần «Kho tiêu thụ làm gì khi nhận» khớp số đo: năm tệp và 40 tệp của khối, ba tên cũ đọc ra cùng giá trị
kèm cờ vàng (đỏ 0), Inventory bật `do_san_tren_nen`, thẻ ký có khung đổi đúng một dòng và thẻ không khung giữ từng byte.

## Kế hoạch (trình cùng Cổng Phạm vi — đề xuất gộp Gate 1.5)

Đủ ở `docs/superpowers/plans/2026-12-02-nang-kit-3-4-0.md`. Tóm tắt: (1) chờ thẻ và lời báo đợt đã đóng, kiểm thẻ bóc
`a31a44a7`; (2) đổi dòng `ref`; (3) `git apply` bản vá `KIT_TAG` (nếu Hỏi-3 có); (4) đẩy PR nháp để CI chạy việc `gate`;
(5) `make check`; (6) S4 trên bản chép ngoài kho nếu đợt chưa đóng hẳn, hay tại chỗ khi phiên điều phối cho máy.

## Việc sau gộp (của chủ kho và phiên điều phối — máy không tự làm)

1. Cài sáu gói theo đúng thẻ `v3.4.0` ở mức máy, rồi chạy
   `node <gốc gói acceptance-gate>/scripts/kiem-ban-cai.mjs --may --ref v3.4.0 --root <bản clone kit đã git fetch --tags>` —
   chờ `TỔNG KẾT: ĐẠT …`.
2. Mở phiên MỚI cho mọi việc sau (phiên cũ giữ bản đã nạp).
3. Mở đợt kế từ một phiên MỚI, sau khi sáu gói đã cài theo thẻ; mã dãy khác `G`.
4. Nếu chủ kho muốn: một PR đổi ba khoá sang tên tiếng Anh; một vòng khai `review_skill` / `known_limits.*`.

## Rủi ro

- CI đổi `KIT_TAG` trong cùng PR: việc `gate` của chính PR này chạy luật 3.4.0. Đo ở AC-6 và AC-8.
- Thẻ có thể gắn ở commit khác `a31a44a7`: khi ấy ma trận đổi theo commit thẻ thật, ghi dòng sổ `fix`, đo lại.
- Gộp sau #163 cần giải chỗ chạm ở `.claude/settings.json`.
