# Nâng kit nghiệm thu từ delivery-loop v3.7.0 lên v3.8.0 — design

Ngày: 2026-12-13 · Hồ sơ: `_acceptance/nang-kit-3-8-0/` · Nhánh `claude/nang-kit-3-8-0-719877`, cắt từ `origin/main`
`d74769a0`. Vòng chạy trên MacBook Pro, không thuộc đợt Điều phối nào (`trong-dot.mjs` không in gì, 13/12).

## Vì sao

Mốc F (3.8.0) của `phanlemanh/delivery-loop`, ghi chú phát hành ngày 12/12: tám hàng của đợt vá nhiều máy của gói Điều
phối (NM9, NM3, NM1, NM7, NM10, NM12, NM11, NM8) và một bản sửa lệnh bọc `giu-nhip`. Ghi chú nêu Inventory là kho nhận —
kho đã bật năm khoá của 3.7.0 và chạy hai đợt trên hai máy, đúng hình dạng mốc nhắm tới. Mốc chỉ tính là «được kho nhận»
khi một commit trên nhánh chính kéo kit ở thẻ `v3.8.0`.

Ghi chú dặn **nâng kit TRƯỚC, bật khoá SAU**: dispatch 3.7.0 từ chối `gop_tha_o_do_san` và `luoi_gop_nhanh` là «khoá lạ»,
nên một gói đợt khai chúng trước khi máy cài 3.8.0 thì bộ phát lịch không khởi động. Vòng này chỉ nâng.

Thẻ `v3.8.0` chưa có khi vòng mở (13/12, 06:07 UTC — `git ls-remote --tags`); thẻ có lúc 06:49 UTC (có chú thích
`60ff3d64`, bóc tới `5c653064`), đúng commit ma trận đã ghim. Ghi chú phát hành nói thẻ gắn vào commit
gộp của PR mốc; đỉnh nhánh chính của kit lúc soạn là `5c653064` (gộp PR #137) và mang mục 3.8.0 của `CHANGELOG.md`. Ma
trận ghim `5c653064`; vòng KHÔNG ghim sha hay nhánh thay cho thẻ — hai dòng ghim chỉ đổi khi thẻ có, và phép đo E2 đòi thẻ
bóc tới đúng commit của ma trận. Thẻ Cổng Phạm vi chỉ trình sau khi thẻ có và E2 xanh, nên mọi con số chủ kho duyệt (24
tệp, 76/77 khoá, 8/8 mục cài, «lõi cổng không đổi») là số của chính thẻ. Thẻ gắn vào commit khác `5c653064`: máy tự sửa ma
trận chỉ khi `git diff 5c653064..v3.8.0` nằm gọn trong `CHANGELOG.md` và các `plugin.json`; diff chạm tệp nào khác thì máy
đo lại cả bảng tệp đổi, AC-6, AC-7 trên thẻ thật trước khi trình cổng và ghi điều đã đổi lên thẻ.

## Thay đổi

Hai dòng, mỗi dòng một tệp — như tám lần nâng trước:

1. `.claude/settings.json`, `extraKnownMarketplaces.delivery-loop.source.ref`: `v3.7.0` → `v3.8.0`. Tệp thuộc
   `risk_tiers.t3_paths`, nên vòng là **T3**.
2. `.github/workflows/ci.yml`, `KIT_TAG` của việc `gate`: `v3.7.0` → `v3.8.0`. Máy không sửa tệp dưới
   `.github/workflows/`; bản vá một dòng nằm ở `_acceptance/nang-kit-3-8-0/ci-kit-tag.patch` và **chủ kho tự áp** trên
   nhánh, trước bước chấm — đúng lối chủ kho chọn ở Hỏi-1 của `nang-kit-3-7-0` (09/12). Lối ấy giữ hồ sơ đo `ci.yml` thật của
   HEAD và không phải ghim lại sau chữ ký.

PR chạm `.claude/settings.json` và `ci.yml` nên là hạng **high**: không bật tự gộp, chủ kho gộp.

### Hai tệp «chép lại» của lớp chép CI đạt bằng đổi `KIT_TAG`

Ghi chú phát hành: khối `INIT-CI-COPY-LIST` vẫn 41 tệp; kho chép lớp CI phải chép lại `scripts/so-khoa.cjs` và
`scripts/hop-thu/hinh-dang.mjs`. Kho này không chép lớp CI: việc `gate` kéo trọn kit theo `refs/tags/$KIT_TAG` và chạy
`pre-merge-check.sh` của chính bản kéo. AC-5 đo: 24 tệp đổi của ma trận (máy tự liệt bằng `git diff --name-only`, không
chép từ ghi chú), hai tệp chép lại nằm trong số ấy và có từ `v3.7.0`, khối chép của hai thẻ bằng nhau, kho không mang
bản chép nào.

## Kit đổi gì giữa `v3.7.0` và `v3.8.0`

`git diff --name-only v3.7.0 5c653064 -- plugins/` cho 24 tệp: năm `plugin.json` (số bản); `hop-thu/hinh-dang.mjs`,
`so-khoa.cjs` của `acceptance-gate`; 15 tệp của `dispatch` (README, hai lệnh, `chan-doan`, `chuyen-gop`, `do-gop`,
`giu-nhip`, `gop`, `hinh-dang`, `lich`, khuôn `LUAT.md`, `may-phu`, `may`, `phat-lich`, `the`); `s4-args.mjs` và
`acceptance-verify.js` của `feature-loop`. `roadmap`, `knowledge` chỉ đổi số; `diagram-design` giữ `3.0.0`.
`gate-card.js`, `pre-merge-check.sh` và `lib/` của lõi không đổi.

### Ba khoá bật theo lựa chọn — vòng này không bật cái nào

| Khoá                                     | Tệp                       | Vòng này | Giá khi bật (ghi chú phát hành)                                                        |
| ---------------------------------------- | ------------------------- | -------- | -------------------------------------------------------------------------------------- |
| `gop_tha_o_do_san` (NM7)                 | gói đợt                   | vắng     | PR làm gãy thêm một bài trong ô vốn đỏ ở nhánh chính sẽ lọt                            |
| `luoi_gop_nhanh` (NM7)                   | gói đợt                   | vắng     | khai thiếu một luồng thì lối gộp nhanh gộp chồng lên nhánh chính đỏ thật               |
| `feature_loop.suite_long_running` (NM11) | `_acceptance/config.yaml` | vắng     | bộ bài khai dài giữ lượt chấm tới số phút đã khai; khai sai dạng thì bị bỏ qua im lặng |

Năm khoá kho đã bật ở 3.7.0 (`route_out_of_contract`, `merge_on_signoff`, `red_on_base`, `suites_after_evals`,
`pre_push_premerge`) và hai khoá có giá trị (`repin_retry: 1`, `repin_scope: diff`) phải đọc như cũ dưới cả hai kit.
AC-11 đo: sổ khoá của `v3.8.0` bằng sổ của `v3.7.0` cộng đúng `suite_long_running`, «vắng»; ba gói đợt
(`dot-macbook`, `dot-nen`, `dot-studio`) qua bộ kiểm cấu hình của dispatch ở cả hai thẻ và không khai hai khoá gói đợt
mới; `vung-phu-kho.cjs` của `v3.8.0` thông trên HEAD.

### Sáu đổi hành vi không qua khoá

Nguyên văn theo ghi chú phát hành, mục «Kho tiêu thụ làm gì khi nhận». Kho nhận chúng ngay khi máy cài 3.8.0, không
có khoá để giữ hành vi cũ:

1. **Mục bấm gộp (NM8) — đổi mặc định, không có khoá tắt.** Đợt cho tự gộp mà có PR đã ký chạm vùng cấm thì hộp quyết
   định nhận một mục chờ người bấm gộp, và bộ phát lịch thêm lời gọi `gh` hỏi trạng thái mỗi PR như vậy (hãm 60 giây mỗi
   PR). Ở kho này PR chạm `.github/workflows/` hay `governance/` là vùng cấm, nên đợt sẽ thấy mục này và hạn mức GitHub
   chung của hai máy tốn thêm lời gọi.
2. **Hàng chờ khoá chấm cấp máy (NM3).** Máy chạy từ hai đợt trở lên: đợt xếp hàng theo giờ xin khoá chấm thay vì đợt
   vừa nhả lấy lại ngay. Đợt chạy bản cũ vẫn chạy cạnh đợt bản mới nhưng không nhường — **mọi đợt trên một máy nên cùng
   bản**.
3. **Hàng khai «sau» ra ngoài đợt (NM1)** tự được giao khi hàng kia đã vào nhánh chính.
4. **Đợt khai `may_phu` (NM12):** thẻ khởi tạo và chẩn đoán thêm cờ vàng soát máy phụ, mỗi lần thức `--nhe` tốn một lệnh
   SSH. Gói đợt của kho hiện không khai `may_phu`.
5. **Lệnh đếm đợt (NM10):** hàng có commit sau chữ ký có số ký → gộp thay vì nằm ở `chua_do`.
6. **Khuôn luật đợt mới (NM9)** cho đợt mở bằng bản này; đợt đang chạy giữ khuôn đã chép lúc mở.

Không tiêu chí nào trong vòng này đo sáu đổi ấy (dòng sổ `descope`): kit đã đo chúng trên hồ sơ của kit, và đợt đầu chạy
bằng 3.8.0 là phép thử thật. Chúng ghi ở Notes của hợp đồng và trong mô tả PR.

### Eval phủ cả kho của chính hồ sơ này

Kho khai `stale_scope: paths`: hai eval phủ cả kho thật (E8 cổng trước-gộp trên nhánh, E9 `make check`) khai
`vung_toan_kho` có lý do; các eval khác khai đúng tệp chúng đọc.

## Thẻ ký của hồ sơ đã ký

AC-7 dựng thẻ Cổng Bằng chứng của mọi hồ sơ `signed-off`/`machine-cleared` trên merge-base lúc chấm (lúc soạn 166 hồ sơ:
155 `signed-off`, 11 `machine-cleared`) bằng hai bản kit và so từng byte.

## Cổng trước-gộp

AC-6: `pre-merge-check.sh --recheck-all` trên merge-base bằng kit `v3.7.0` rồi `v3.8.0` — cùng tập hồ sơ thông, 0
`VIOLATION`; trên HEAD hai kit in cùng tập dòng phán. AC-8: cổng chạy bằng kit `KIT_TAG` của `ci.yml` ở HEAD.

## Máy chạy vòng

- Lượt nâng 3.7.0 chấm trên Mac mini qua một phiên riêng. Phiên này không có đường tới mini (không có SSH, không phiên ở
  mini), nên vòng chấm trên MacBook Pro — máy đang chạy đợt `dieu-phoi-macbook`.
- **Khoá chấm cấp máy dùng chung với đợt đang chạy.** Vòng này không thuộc đợt, nên không xin lượt qua thư mục đợt. Trước
  mỗi lượt nặng (đường nền, S4) phiên xem khoá chấm cấp máy (`~/.claude/dieu-phoi/may/s4/chu.json`) và sổ lượt của giám
  sát, chỉ chạy khi khoá trống và giám sát không cấp lượt nào; khoá đang giữ thì chờ bằng lệnh nền tới khi trống. Không
  giành, không chấm chồng.
- Máy cài sáu gói **3.7.0** — đúng bản kho đang ghim; phiên chạy chữ skill và kịch bản 3.7.0. Hồ sơ đo kit theo thẻ, kéo
  vào thư mục tạm ngoài kho, nên không lệ thuộc bản cài.
- E11 (nhật ký việc `gate` của CI trên đầu nhánh) khai `status: not-run` ở S4: lần chạy CI của đầu nhánh chỉ có sau
  khi đẩy, mà đẩy đến sau bước chấm. Ở S5, sau khi đẩy và CI xong, phiên chạy `ci-run.mjs` trên HEAD đã đẩy — nhật ký việc
  `gate` phải in `KIT_TAG v3.8.0` và `rules ran` > 0; thoát khác 0 thì PR không xin lời gộp. Dòng nó in vào mô tả PR. AC-6
  chứng hai kit in cùng lời phán, nên CI xanh một mình không nói kit nào đã chạy — vì thế phải đọc nhật ký.
- Postgres: không phép đo nào của vòng cần.

## Phép đo

`_acceptance/nang-kit-3-8-0/rang/` chép khuôn của `nang-kit-3-7-0/rang/` và đổi cho cặp thẻ mới: ma trận ghim cặp
`v3.7.0`/`v3.8.0`, năm khoá bật và hai khoá có giá trị phải đọc như cũ ở cả hai kit, `suite_long_running` vắng, hai khoá
gói đợt mới bị dispatch 3.7.0 từ chối. Mỗi phép đo kéo kit theo thẻ vào thư mục tạm ngoài kho. Cặp hai chiều ở
`rang/two-way.mjs` (64 bài).

## Kế hoạch

`docs/superpowers/plans/2026-12-13-nang-kit-3-8-0.md` — trình cùng lượt với Cổng Phạm vi.

## Việc sau gộp (không thuộc PR này)

- Mỗi máy (Studio, MacBook, mini): cài sáu gói theo đúng thẻ `v3.8.0`, rồi `kiem-ban-cai.mjs --may --ref v3.8.0 --root <bản
clone kit đã fetch thẻ>` phải in `TỔNG KẾT: ĐẠT`. Mở phiên MỚI.
- Đợt Điều phối đang chạy — việc của giám sát đợt, theo đúng thứ tự: (1) nâng lõi của đợt, chạy `chay` từ gói đang cài
  chứ không từ `loi/` của đợt; (2) mở lại mọi phiên dãy và lịch 30 phút; (3) rồi mới thêm khoá. Vòng này không chạm thư
  mục đợt, không nhắn dãy, không đổi gói đợt.
- Bật `gop_tha_o_do_san`, `luoi_gop_nhanh`, `suite_long_running` — mỗi khoá một PR riêng, sau khi mọi máy đã cài 3.8.0.

## Rủi ro

- Đợt `dieu-phoi-macbook` chạy dispatch 3.7.0. PR này không đổi gói đợt nào, nên đợt chạy tiếp như cũ tới khi giám sát
  nâng lõi. Giữa lúc máy này cài 3.8.0 và lúc mọi đợt trên máy cùng bản, đợt bản cũ không nhường khoá chấm (đổi hành vi 2) — đúng lý do ghi chú dặn nâng mọi đợt cùng lúc.
- Mỗi PR mở mà chạy lại `gate` sau khi PR này gộp sẽ chạy cổng bằng kit 3.8.0. Lõi cổng (`pre-merge-check.sh`, `lib/`,
  `gate-card.js`) không đổi giữa hai thẻ và AC-6, AC-7 đo đúng điều ấy, nên lời phán của cổng trên các PR ấy không đổi.
