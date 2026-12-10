# Nâng kit nghiệm thu từ delivery-loop v3.6.0 lên v3.7.0 — design

Ngày: 2026-12-09 · Hồ sơ: `_acceptance/nang-kit-3-7-0/` · Nhánh `claude/nang-kit-3-7-0`, cắt từ `origin/main` `4a94bd2e`.
Vòng chạy trên Mac mini (máy chấm thứ ba), không thuộc đợt Điều phối nào (`trong-dot.mjs` không in gì, 09/12).

## Vì sao

Mốc E (3.7.0) của `phanlemanh/delivery-loop` gắn ngày 09/12: thẻ có chú thích `093d89db`, bóc tới commit `b80a7fe3` —
kiểm bằng `git ls-remote` ngày 09/12. Mốc mang tới kho tiêu thụ khe máy chấm phụ (`may_phu`, #108), ghim lại chỉ ở đầu hàng
gộp (`ghim_lai_chi_dau_hang_gop`, #105), ghim lại theo phần đổi (`feature_loop.repin_scope: diff`, #106), dừng cả cây và
lane DB (#111), lệnh gộp đi trọn đường (DP10), chẩn đoán không oan (DP11), lưới chạy trước mỗi lần đẩy (C2). Ghi chú phát
hành nêu Inventory là kho nhận: phiên `bat-may-phu` của kho chờ thẻ này để bật ba khoá. Ghi chú dặn **nâng kit TRƯỚC, bật
khoá SAU** — dispatch 3.6.0 từ chối ba khoá gói đợt mới là «khoá lạ». Vòng này chỉ nâng; nhánh
`claude/may-cham-phu-tu-dong` bật khoá trong PR riêng sau khi PR này gộp.

## Thay đổi

Hai dòng, mỗi dòng một tệp — như bảy lần nâng trước:

1. `.claude/settings.json`, `extraKnownMarketplaces.delivery-loop.source.ref`: `v3.6.0` → `v3.7.0` (commit `79422215` đã
   có trên nhánh). Tệp thuộc `risk_tiers.t3_paths`, nên vòng là **T3**.
2. `.github/workflows/ci.yml`, `KIT_TAG` của việc `gate`: `v3.6.0` → `v3.7.0`. Máy không commit tệp dưới
   `.github/workflows/`; bản vá một dòng nằm ở `_acceptance/nang-kit-3-7-0/ci-kit-tag.patch` và **chủ kho tự áp**.

PR chạm `.claude/settings.json` và `ci.yml` nên **chủ kho gộp**. Mini không đẩy và không có `gh`: phiên Studio fetch nhánh,
đẩy và mở PR.

### Lúc nào áp bản vá CI (**Hỏi-1**)

Hai dòng ghim phải cùng thẻ: eval `nk30_settings` của hồ sơ `nang-kit-3-0` đòi `ref` của chợ bằng `KIT_TAG` của CI, nên
nhánh mang `ref: v3.7.0` mà CI còn `v3.6.0` thì mọi làn ghim lại đỏ ở eval ấy. Kho khai `risk_tiers.stale_scope: paths`:
một commit chạm tệp nằm trong `paths` của eval nào của hồ sơ này sau chữ ký làm hồ sơ hoá cũ, và cổng trước-gộp của CI chặn
gộp tới khi ghim lại.

|            | Lối A — chủ kho áp trên nhánh ở mini trước bước chấm (máy khuyên)                   | Lối B — chủ kho áp trên PR sau khi Studio đẩy                                                                     |
| ---------- | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Ai gõ      | Chủ kho, một dòng lệnh máy in sẵn (`git apply` rồi `git commit`), trong phiên này   | Chủ kho, trên GitHub hay ở Studio                                                                                 |
| Hồ sơ đo   | `ci.yml` thật của HEAD (AC-3, AC-8 như mốc 3.6.0)                                   | AC-3 chỉ đo bản vá trên `ci.yml` của merge-base; AC-8 chạy cổng bằng kit bản vá đặt, không bằng `ci.yml` của HEAD |
| Sau chữ ký | Không phải ghim lại — miễn là không phải gộp nhánh chính vào nhánh trước khi gộp PR | Commit bản vá chạm `paths` của E3, E8, E9 → hồ sơ hoá cũ → phiên Studio chạy một làn ghim lại trước khi gộp       |
| Giá        | Một lượt gõ của chủ kho trước bước chấm                                             | Một làn ghim lại (lượt chấm của vòng trước: chục phút tới hơn một giờ) và một chỗ có thể quên                     |

### Hai tệp «chép lại» của lớp chép CI đạt bằng đổi `KIT_TAG`

Ghi chú phát hành: khối `INIT-CI-COPY-LIST` vẫn 41 tệp, không tệp mới; kho chép lớp CI phải chép lại `scripts/so-khoa.cjs`
và `scripts/hop-thu/hinh-dang.mjs`. Kho này không chép lớp CI: việc `gate` kéo trọn kit theo `refs/tags/$KIT_TAG` và chạy
`pre-merge-check.sh` của chính bản kéo. AC-5 đo: 38 tệp đổi của ma trận, hai tệp chép lại nằm trong số ấy và có từ
`v3.6.0`, khối chép của hai thẻ bằng nhau, kho không mang bản chép nào.

Hai lối cùng một giá ở một ca: nếu giữa lúc ký ở mini và lúc gộp mà phải gộp nhánh chính vào nhánh (xung đột, hay
cổng đòi nhánh mới), commit gộp chạm `paths: ["**"]` của E8, E9 và hồ sơ hoá cũ ở cả hai lối. Vì vậy trước khi đẩy, phiên
Studio fetch rồi xem nhánh chính đã tiến khỏi merge-base lúc chấm chưa; tiến mà phải gộp vào nhánh thì ghim lại hồ sơ trước
khi mở PR (Known limit (7)).

## Kit đổi gì giữa `v3.6.0` và `v3.7.0`

`git diff --name-only v3.6.0 v3.7.0 -- plugins/` cho 38 tệp: năm `plugin.json` (số bản); `acceptance-init.md`,
`hop-thu/hinh-dang.mjs`, `so-khoa.cjs`, `vung-phu-kho.cjs` (CLI mới), `eval-executors.md` của `acceptance-gate`; 20 tệp của
`dispatch` (máy phụ, dừng cả cây, lệnh gộp, chẩn đoán); `hooks.json`, `ghim-theo-phan-doi.mjs`, `lan-khoa.mjs`,
`pr-san-sang.mjs`, `repin-lane.mjs`, `s4-args.mjs`, `truoc-khi-day.mjs`, `acceptance-verify.js` của `feature-loop`.
`roadmap`, `knowledge` chỉ đổi số; `diagram-design` giữ `3.0.0`. `gate-card.js` không đổi.

### Sáu bề mặt bật theo lựa chọn — vòng này không bật cái nào

| Bề mặt                                  | Tệp                       | Vòng này | Ai bật                                                  |
| --------------------------------------- | ------------------------- | -------- | ------------------------------------------------------- |
| `feature_loop.pre_push_premerge` (C2)   | `_acceptance/config.yaml` | vắng     | chưa có hạt giống                                       |
| `feature_loop.repin_scope: diff` (#106) | `_acceptance/config.yaml` | vắng     | nhánh `claude/may-cham-phu-tu-dong`, sau khi PR này gộp |
| `ghim_lai_chi_dau_hang_gop` (#105)      | gói đợt                   | vắng     | như trên                                                |
| `may_phu` (#108)                        | gói đợt                   | vắng     | như trên                                                |
| `lan_db` (#111)                         | gói đợt                   | vắng     | chưa có hạt giống                                       |
| `suc_khoe.ap_luc_can_so_do` (DP11)      | gói đợt                   | vắng     | chưa có hạt giống                                       |

AC-11 đo: sổ khoá của `v3.7.0` bằng sổ của `v3.6.0` cộng đúng các dòng mới, mọi dòng mới «vắng»; ba gói đợt của kho
(`docs/plan/dot-studio`, `dot-nen`, `dot-macbook`) qua bộ kiểm cấu hình của dispatch ở cả hai thẻ và không khai khoá nào
mới; `vung-phu-kho.cjs` của `v3.7.0` thông trên HEAD.

### Eval phủ cả kho của chính hồ sơ này

Kho khai `stale_scope: paths`, nên ở kit 3.7.0 `s4-args.mjs` thoát 2 cho eval MỚI mang `paths` khớp mọi tệp, trừ khi eval
khai `vung_toan_kho: "<lý do>"`. Hai eval của hồ sơ này phủ cả kho thật (E8 cổng trước-gộp trên nhánh, E9 `make check`):
chúng khai `vung_toan_kho` ngay, dù vòng này chấm bằng kịch bản 3.6.0 (bản 3.6.0 bỏ qua trường lạ). Các eval khác khai
đúng tệp chúng đọc.

### Bốn đổi hành vi không qua khoá

(1) người chấm giao diện ghi vào `.acceptance-runs/<slug>/s4-ui/…` rồi máy chép sang `evidence/` — kho đã bỏ
`.acceptance-runs/` khỏi git; (2) chẩn đoán đợt (DP11 BO1, BO2); (3) lối gộp ngoài hàng ghi dòng dùng quyền — kho không có
`governance/delegation.yaml` nên vẫn gộp như cũ; (4) dừng lượt là dừng cả cây tiến trình. Không có tiêu chí trong vòng này
(dòng sổ `descope`): kit đã đo chúng trên hồ sơ của kit, và đợt đầu sau khi máy cài 3.7.0 là phép thử thật.

## Thẻ ký của hồ sơ đã ký

AC-7 dựng thẻ Cổng Bằng chứng của mọi hồ sơ `signed-off`/`machine-cleared` trên merge-base lúc chấm bằng hai bản kit và so
từng byte. `gate-card.js` không đổi giữa hai thẻ; phép đo bắt cả thay đổi qua tệp nó nạp.

## Cổng trước-gộp

AC-6: `pre-merge-check.sh --recheck-all` trên merge-base bằng kit `v3.6.0` rồi `v3.7.0` — cùng tập hồ sơ thông, 0
`VIOLATION`; trên HEAD hai kit in cùng tập dòng phán. AC-8: cổng chạy bằng kit `KIT_TAG` của `ci.yml` ở HEAD.

## Máy chạy vòng

- Mini cài sáu gói **3.6.0** — đúng bản kho đang ghim; phiên nạp chữ skill 3.6.0 và chạy kịch bản 3.6.0. Hồ sơ đo kit
  theo thẻ, kéo vào thư mục tạm ngoài kho, nên không lệ thuộc bản cài. Cài 3.7.0 ở cấp máy là việc sau gộp của chủ kho.
- Mini không đăng nhập GitHub và không đẩy: E11 (đọc nhật ký việc `gate` của CI trên đầu nhánh) khai `status: not-run`;
  CI của PR là chốt. Máy cũng không xem được PR đang mở chạm cùng tệp — phiên Studio xem lúc mở PR.
- Postgres: không phép đo nào của vòng cần.

## Phép đo

`_acceptance/nang-kit-3-7-0/rang/` chép khuôn của `nang-kit-3-6-0/rang/` và đổi cho cặp thẻ mới, thêm `dot-and-scope.mjs`
(E14). Mỗi phép đo kéo kit theo thẻ vào thư mục tạm ngoài kho. Cặp hai chiều ở `rang/two-way.mjs`.

## Kế hoạch

`docs/superpowers/plans/2026-12-09-nang-kit-3-7-0.md` — trình ở Gate 1.5.

## Việc sau gộp (của chủ kho — máy không tự làm)

- Cài sáu gói theo đúng thẻ `v3.7.0` ở mỗi máy (Studio, MacBook, mini) rồi `kiem-ban-cai.mjs --may --ref v3.7.0`; mở phiên
  mới. Rồi mới mở PR bật khoá (`claude/may-cham-phu-tu-dong`).

## Rủi ro

- Phiên Studio đang chạy đợt bằng dispatch 3.6.0: PR này không đổi gói đợt nào, nên đợt chạy tiếp như cũ cho tới khi máy
  cài lại.
- Hạn chế đã ký Ngoài-12, Ngoài-16 của DP10 chỉ chạm khi bật `ghim_lai_chi_dau_hang_gop` — thuộc PR bật khoá.
