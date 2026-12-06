# Nâng kit nghiệm thu từ delivery-loop v3.5.0 lên v3.6.0 — design

Ngày: 2026-12-06 · Hồ sơ: `_acceptance/nang-kit-3-6-0/` · Nhánh `claude/nang-kit-3-6-0-59b662`, cắt từ `origin/main`
`9142054e`.

## Vì sao

Mốc D (3.6.0) của `phanlemanh/delivery-loop` gắn ngày 06/12: thẻ có chú thích `81ec4f68`, bóc tới commit gộp `d3c1dc91`
(PR #89 của kit) — kiểm lại bằng `git ls-remote --tags` ngày 06/12. Mốc mang hàng TC10 «bộ test đọc từ CI»: kho bật khoá
`feature_loop.suites_from_ci` thì lượt chấm không chạy các bộ test đã khai tại máy mà đọc kết quả từng job CI trên đúng
commit. Ở Cổng Phạm vi của mốc, chủ kho chọn Inventory là kho nhận; mốc chỉ tính là «được kho nhận» khi một commit trên
nhánh chính kéo kit ở thẻ `v3.6.0`, và hàng C2 «lưới chạy trước mỗi lần đẩy» của lộ trình kit chỉ mở vòng sau khi một kho
đã cài Mốc D.

## Thay đổi

Hai dòng, mỗi dòng một tệp — như sáu lần nâng trước:

1. `.claude/settings.json`, `extraKnownMarketplaces.delivery-loop.source.ref` (dòng 105): `v3.5.0` → `v3.6.0`. Tệp thuộc
   `risk_tiers.t3_paths`, nên vòng là **T3**.
2. `.github/workflows/ci.yml`, `KIT_TAG` của việc `gate` (dòng 223): `v3.5.0` → `v3.6.0`. Máy không sửa tay tệp dưới
   `.github/workflows/`; máy giữ bản vá một dòng ở `_acceptance/nang-kit-3-6-0/ci-kit-tag.patch` và chỉ áp bằng
   `git apply` khi chủ kho cho (**Hỏi-1**, khuôn đã nhận ở `nang-kit-3-3-0`, `nang-kit-3-4-0`, `nang-kit-3-5-0`).

PR chạm `.claude/settings.json` và `ci.yml` nên **chủ kho gộp**.

### «Chép lại ba tệp của lớp chép CI» đạt bằng đổi `KIT_TAG`

Ghi chú phát hành: khối `INIT-CI-COPY-LIST` nay 41 tệp (thêm `scripts/doc-ci-trang-thai.cjs`); kho chép lớp CI phải chép
lại ba tệp CÙNG lượt — tệp mới, `scripts/khong-can-nguoi.mjs` và `scripts/so-khoa.cjs` — vì `khong-can-nguoi.mjs` mới nạp
tệp mới không điều kiện. Kho này không chép lớp CI: việc `gate` kéo trọn kit theo `refs/tags/$KIT_TAG` và chạy
`pre-merge-check.sh` của chính bản kéo, nên ba tệp luôn đi cùng nhau. AC-5 đo: 15 tệp đổi của ma trận, ba tệp chép lại nằm
trong số ấy (hai tệp có từ `v3.5.0`, tệp mới thì không), khối chép của `v3.6.0` bằng khối của `v3.5.0` cộng đúng tệp mới,
và kho không mang bản chép nào.

## Kit đổi gì giữa `v3.5.0` và `v3.6.0`

`git diff --name-only v3.5.0 v3.6.0 -- plugins/` cho 15 tệp: năm `plugin.json` (số bản), `acceptance-init.md` (khối chép),
`doc-ci-trang-thai.cjs` (mới), `gate-card.js`, `khong-can-nguoi.mjs`, `so-khoa.cjs` của `acceptance-gate`; `doc-ci.mjs`
(mới), `pr-san-sang.mjs`, `s4-args.mjs`, `SKILL.md`, `acceptance-verify.js` của `feature-loop`. `dispatch`, `roadmap`,
`knowledge` chỉ đổi số; `diagram-design` giữ `3.0.0`. Ghi chú phát hành: kho không khai khoá thì tệp args của lượt chấm,
thẻ Cổng Bằng chứng và bước máy đã thông giống bản trước từng byte — kit đo điều ấy trên bộ thử của kit; kho này chỉ đo
lại phần thẻ (AC-7).

## Bộ test đọc từ CI (TC10) — hai lối, chủ kho chọn (**Hỏi-2**)

Khoá `feature_loop.suites_from_ci` (mỗi dòng «khoá bộ test + mẫu tên job») và `feature_loop.suites_from_ci_workflow`.

Kho hôm nay: `suite_keys` là `check`, `build`, `e2e`. CI của một PR chỉ chạy việc `quick` (`make check-quick`,
`make build`); việc `e2e` chỉ chạy trên `main` sau gộp (chủ kho, 01/12: vòng nghiệm thu đã chạy trọn bộ ấy tại máy trên
commit được chấm, nên PR không chờ nó hai lần); `e2e-db` không phải khoá bộ test của lượt chấm.

|                   | Lối A — chỉ nâng ghim (máy khuyên)                                               | Lối B — nâng ghim rồi bật khoá                                                                                                                                                                                    |
| ----------------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tệp đổi           | Hai dòng ghim                                                                    | Thêm `_acceptance/config.yaml`: `check` và `build` đọc từ việc `quick`, `suites_from_ci_workflow: CI`                                                                                                             |
| Lượt chấm sau này | Như hôm nay — theo ghi chú phát hành của kit; kho chưa đo trên cấu hình của mình | Bớt `make check` và `make build` tại máy; `e2e` vẫn chạy tại máy                                                                                                                                                  |
| Giá               | Không                                                                            | Cuối mỗi bước làm phải đẩy nhánh, mở PR nháp, rồi chờ CI trên đúng commit; GitHub hỏng thì vòng bị chặn, không tự chạy tại máy; hai bẫy đã biết của kit (CI chạy lại cùng lượt, lệnh gộp đọc CI của đầu nhánh cũ) |
| Muốn đọc cả `e2e` | —                                                                                | Phải cho việc `e2e` chạy lại trên PR: đảo quyết định 01/12 và sửa `ci.yml`                                                                                                                                        |
| Với PR #190       | Chạm `ci.yml` ở khối khác; gộp sạch                                              | #190 đổi tên và cách chia job của `ci.yml`; mẫu tên job nên khai sau khi #190 gộp                                                                                                                                 |
| Hạng và cỡ        | T3, 11 tiêu chí                                                                  | Thêm một tiêu chí và một mối quan tâm thứ hai trong cùng PR                                                                                                                                                       |

Máy khuyên Lối A: phần lợi của Lối B ở kho này nhỏ (bộ nặng nhất, `e2e`, không đọc được từ CI của PR), còn giá thì trả ở
mọi vòng; và AGENTS.md đòi mỗi PR một mối quan tâm. Hàng C2 của lộ trình kit chỉ cần kho đã cài Mốc D, không cần bật khoá.

### Hạt giống (không mở ô)

- Bật `feature_loop.suites_from_ci` cho `check` và `build` sau khi #190 gộp, kèm `suites_from_ci_workflow: CI` (kho có năm
  workflow; không khai thì gặp Ngoài-1 của TC10: bị hạ nhầm thành bị chặn).
- Ba khoá của 3.5.0 vẫn tắt (`duong_nen_doc_lai`, `suite_paths`, `suites_after_evals`), như vòng trước đã chốt.

## Thẻ ký của hồ sơ đã ký

`gate-card.js` đổi ở 3.6.0 (nạp bộ đọc `doc-ci-trang-thai.cjs`). AC-7 dựng thẻ Cổng Bằng chứng của mọi hồ sơ
`signed-off`/`machine-cleared` trên merge-base của nhánh với `origin/main` tính lúc chấm (lúc soạn: `9142054e`, 123 hồ sơ)
bằng hai bản kit và so từng byte; hồ sơ ký thêm trước lượt chấm cũng được đo.

## Cổng trước-gộp

AC-6: `pre-merge-check.sh --recheck-all` trên merge-base bằng kit `v3.5.0` rồi `v3.6.0` — cùng tập hồ sơ thông, 0
`VIOLATION`; trên HEAD hai kit in cùng tập dòng phán. AC-8: việc `gate` thật của CI trên đầu nhánh chạy kit `v3.6.0`.

## Đợt và PR đang mở

Phiên không thuộc đợt Điều phối nào (`trong-dot.mjs` không in gì, 06/12). PR đang mở chạm cùng tệp (**Hỏi-3**): #190
(`ci.yml`, kèm bản chép `_acceptance/bo-thu-dang-nhap-duoi-tran/de-xuat/ci.yml` còn mang `KIT_TAG: v3.5.0` — bản chép ấy
không có phép đo nào đọc, nhưng sẽ lệch `ci.yml` thật một dòng sau khi cả hai gộp), #141 (`.claude/settings.json`,
`_acceptance/config.yaml`), #112 (`ci.yml`). Máy khuyên không chờ; PR gộp sau tự gộp `main`.

## Phép đo

`_acceptance/nang-kit-3-6-0/rang/` chép khuôn của `nang-kit-3-5-0/rang/` và đổi cho cặp thẻ mới; mỗi phép đo kéo kit theo
thẻ vào thư mục tạm ngoài kho. Cặp hai chiều ở `rang/two-way.mjs`: mỗi phép đo xanh trên vật lành, đỏ với thông điệp ghim
trên bản phá.

## Kế hoạch (trình cùng Cổng Phạm vi — Gate 1.5 gộp vào: máy đã quyết theo tiền lệ, anh phủ quyết được)

`docs/superpowers/plans/2026-12-06-nang-kit-3-6-0.md`: đổi dòng `ref`; áp bản vá `KIT_TAG` (khi Hỏi-1 «có»); `make check`;
đẩy nhánh và mở PR nháp để việc `gate` của CI có lượt cho E11; lượt chấm.

## Việc sau gộp (của chủ kho — máy không tự làm)

- Cài sáu gói theo đúng thẻ `v3.6.0` ở máy rồi `kiem-ban-cai.mjs --may --ref v3.6.0`; mở phiên mới. Hôm nay sổ cài của máy
  ghi sáu gói **3.4.0** cho thư mục kho này (kho ghim `v3.5.0`), nên phiên này nạp chữ của skill 3.4.0; vòng chạy kịch bản
  từ bộ đệm 3.5.0. Mỗi lần cài ở cấp máy cần lời chủ kho.

## Rủi ro

- Vòng chạy trên ba bản kit cho tới khi PR gộp và máy cài lại: chữ skill 3.4.0, kịch bản 3.5.0, CI và phép đo `v3.6.0`.
  **Hỏi-4**: tiếp tục như vậy (máy khuyên), hay anh cho cài bản kho đang ghim rồi mở phiên mới trước bước làm.
- Lượt chấm S4 và bước máy đã thông dưới kit 3.6.0 không có tiêu chí (dòng sổ `descope`, chủ kho xem ở Cổng Phạm vi). Ở S4
  máy sinh tệp args của chính vòng này bằng cả hai kit và ghi kết quả so vào báo cáo như một quan sát.
- E11 cần nhánh đã đẩy và CI đã chạy việc `gate` trên đầu nhánh — máy đẩy nhánh (PR nháp) trước lượt chấm.
