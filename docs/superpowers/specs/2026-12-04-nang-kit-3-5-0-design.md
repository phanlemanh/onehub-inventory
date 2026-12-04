# Nâng kit nghiệm thu từ delivery-loop v3.4.0 lên v3.5.0 — design

Ngày: 2026-12-04 · Hồ sơ: `_acceptance/nang-kit-3-5-0/` · Nhánh `claude/nang-kit-3-5-0-5a0c1e`, cắt từ `origin/main`
`890d1c3f`.

## Vì sao

Mốc C (3.5.0) của `phanlemanh/delivery-loop` gắn ngày 03/12: thẻ có chú thích `29bd68d6`, bóc tới commit gộp `1d35cf2b`.
Mốc mang ba hàng của đợt `moc-c-0212`: bộ test im trước hồ sơ của vòng (TC9, chỉ đổi bộ test của kit), đường nền một lần
cho một commit (NV2) và lượt chấm không chạy lại điều đã biết (TC7). Ghi chú phát hành nêu Inventory là kho nhận; mốc chỉ
tính là «được kho nhận» khi một commit trên nhánh chính kéo kit ở thẻ `v3.5.0`. Máy này đã cài sáu gói 3.5.0, nhưng CI và
tệp khai chợ của kho vẫn ghim `v3.4.0` — máy và CI đang chạy hai bộ luật khác nhau cho tới khi PR này gộp.

## Thay đổi

Hai dòng, mỗi dòng một tệp — như năm lần nâng trước:

1. `.claude/settings.json`, `extraKnownMarketplaces.delivery-loop.source.ref` (dòng 105): `v3.4.0` → `v3.5.0`. Tệp thuộc
   `risk_tiers.t3_paths`, nên vòng là **T3**.
2. `.github/workflows/ci.yml`, `KIT_TAG` của việc `gate` (dòng 223): `v3.4.0` → `v3.5.0`. `.claude/settings.json` cấm máy
   sửa `.github/workflows/**`; máy giữ bản vá một dòng ở `_acceptance/nang-kit-3-5-0/ci-kit-tag.patch` và chỉ áp bằng
   `git apply` khi chủ kho cho (**Hỏi-1**, khuôn đã nhận ở `nang-kit-3-3-0` và `nang-kit-3-4-0`).

PR chạm `.claude/settings.json` và `ci.yml` nên **chủ kho gộp**.

### «Chép lại `scripts/so-khoa.cjs`» đạt bằng đổi `KIT_TAG`

Ghi chú phát hành: lớp chép CI chỉ chép lại một tệp, `scripts/so-khoa.cjs` (thêm ba dòng sổ khoá, không đổi logic); khối
`INIT-CI-COPY-LIST` vẫn 40 tệp. Kho này không chép lớp CI: việc `gate` kéo trọn kit theo `refs/tags/$KIT_TAG` và chạy
`pre-merge-check.sh` của chính bản kéo. AC-5 đo: tệp có ở `v3.4.0`, đổi ở `v3.5.0`, nằm trong khối chép, khối chép giống nhau
ở hai thẻ, kho không mang bản chép nào.

## Kit đổi gì giữa `v3.4.0` và `v3.5.0`

`git diff --name-only v3.4.0 v3.5.0 -- plugins/`: 14 tệp (+598/−150). `acceptance-gate`: `gate-card.js` (khối «Nền hạ tầng»
ở Cổng Bằng chứng, «Nền: đang đo» ở Cổng Phạm vi), `so-khoa.cjs` (ba dòng sổ), `acceptance-card.md`, khuôn tệp nền.
`feature-loop`: `duong-nen.mjs` (NV2), `s4-args.mjs`, `carry-plan.mjs`, `acceptance-verify.js` (TC7), `SKILL.md`.
`dispatch`, `roadmap`, `knowledge` chỉ đổi số. Bốn lệnh executor của kho (`script.product_map`, `design.floor`,
`design.khuon`, `design.ui_check`) chạy tệp dưới gốc lõi có ở thẻ mới (AC-5).

Đo 04/12 trên bản kéo thẻ thật: `kiem-ban-cai.mjs --ref v3.5.0` → `TỔNG KẾT: ĐẠT 8/8 — v3.5.0 (1d35cf2b) cài đúng tag`.

## Ba bề mặt bật theo lựa chọn — không bật trong vòng này

`feature_loop.duong_nen_doc_lai`, `feature_loop.suite_paths`, `feature_loop.suites_after_evals` và trường eval
`carry_inputs`. Lệnh kiểm chỉ đọc `so-khoa.cjs --kiem` của 3.5.0 trên kho (04/12): 72 khoá (3.4.0: 69), thoát 0, 0 đỏ, 0 vàng;
ba khoá kho bật (`route_out_of_contract`, `merge_on_signoff`, `red_on_base` — kho đã đổi sang tên mới) đọc «bật» ở cả hai
kit; ba khoá thêm đều «vắng — hành vi cũ». Không `evals.yaml` nào khai `carry_inputs`, nên lỗ mức nặng của mốc (Ngoài-1 của
TC7: eval khai cả `expected_exit` khác 0 lẫn `carry_inputs` bị ghi `exit_code: 0` và mất dòng Known limits khi được mang
sang) không chạm kho. AC-11 đo cả ba điều.

Máy quyết không bật (căn cứ `AGENTS.md`: «Keep changes small and focused; one concern per PR.»): mỗi khoá đổi cách lượt chấm
hay đường nền chạy cho mọi vòng sau, ngoài việc đổi ghim.

### Hạt giống (không mở ô)

Kho có ba bộ test nặng ở `feature_loop.suite_keys` (`check`, `build`, `e2e`) và chạy đợt nhiều dãy trên cùng commit gốc, nên
hai khoá có lợi đo được về sau:

- `feature_loop.suites_after_evals: true` — lượt đã chắc REJECT không chạy ba bộ test; đổi lại lượt xanh dài thêm đúng nhánh
  eval. Ứng viên mạnh nhất.
- `feature_loop.duong_nen_doc_lai: true` — dãy thứ hai trên cùng commit gốc đọc lại kết quả nền xanh. Kho có `node_modules`
  theo worktree (bị git bỏ qua) — đúng rủi ro sổ khoá nêu («đọc nhầm kết quả xanh của worktree khác»); cần đo trước.
- `feature_loop.suite_paths` — cần glob đủ cho từng bộ test; ghi chú phát hành cảnh báo glob thiếu thì mang sang màu xanh cũ.
  Chưa nên.
- `carry_inputs` — **không** khai tới khi kit vá Ngoài-1 của TC7 (hạt giống kit
  `docs/plans/2026-12-03-hat-giong-mang-sang-giu-ma-mong-doi.md`).

Đề xuất: một vòng riêng sau gộp, bật `suites_after_evals` và đo số phút máy của lượt REJECT trước/sau.

## Thẻ ký của hồ sơ đã ký (NV2)

`gate-card.js` của 3.5.0 in khối «Nền hạ tầng» trên thẻ Cổng Bằng chứng của hồ sơ `verified` hay `machine-cleared` khi tệp nền
đỏ hay đang đo (đổi hành vi (4) của ghi chú). Đo trên `890d1c3f` bằng `gate-card.js` của hai thẻ: **112 hồ sơ đã ký; 110 thẻ
giống từng byte; 2 thẻ chỉ thêm khối «Nền hạ tầng»** — `do-hydrate-khong-theo-tran` và `roadmap-merge-driver`, cả hai
`machine-cleared` với `duong-nen.md` `nen: do`. Không dòng cũ nào đổi hay mất. Hai mươi hồ sơ `signed-off` có tệp nền đỏ
không đổi thẻ (luật chỉ áp `verified`/`machine-cleared`). Máy đi theo khuyến nghị **nhận** (mặc-ký, phủ quyết trước khi gộp) (tiền lệ Hỏi-4 của
`nang-kit-3-4-0`, Hỏi-9 của `nang-kit-3-3-0`): khối là thông tin, phán quyết không đổi.

## Cổng trước-gộp

`gate-control.mjs` (04/12): `pre-merge-check.sh --recheck-all` trên `890d1c3f` bằng `v3.4.0` và `v3.5.0` — cả hai 0 dòng
`VIOLATION`, cùng 112 hồ sơ `OK` (= số hồ sơ có `contract.md`); trên HEAD hai kit in cùng 112 dòng phán.

## Đợt và PR đang mở

- Không đợt Điều phối nào đang chạy (`trong-dot.mjs` không in gì). Ghi chú 3.5.0 không đặt điều kiện đợt.
- PR mở chạm cùng tệp: **#141** (`.claude/settings.json`, `_acceptance/config.yaml`), **#139** và **#112** (`ci.yml`).
  **Hỏi-2** — máy khuyên không chờ; PR gộp sau giải chỗ chạm.

## Phép đo

Dựng từ `_acceptance/nang-kit-3-4-0/rang/` (đã qua hai lượt chấm), đổi ma trận sang `v3.4.0 → v3.5.0`, bỏ đường «trước thẻ»
(thẻ đã có). Mọi phép đo kéo kit theo thẻ vào `os.tmpdir()` ngoài kho.

- `settings.mjs` (AC-1), `tag.mjs` (AC-2), `ci-line.mjs` (AC-3), `kiem-ban-cai.mjs` (AC-4) — như tiền lệ.
- `kit-diff.mjs` (AC-5, đổi) — 14 tệp; tệp chép lại đổi và đã có ở thẻ cũ; khối chép giống nhau ở hai thẻ.
- `gate-control.mjs` (AC-6), `gate-branch.mjs` + `ci-run.mjs` (AC-8) — như tiền lệ.
- `signed-cards.mjs` (AC-7, đổi) — thẻ đổi đúng ở 2 hồ sơ, mỗi thẻ chỉ chèn một khối «Nền hạ tầng».
- `keys-kiem.mjs`, `key-reads.mjs` (AC-11, viết lại) — sổ khoá hai kit, ba khoá bật, ba khoá mới vắng, không `carry_inputs`.
- `two-way.mjs` (AC-10) — 45 bài. Đo trước Cổng Phạm vi: 20 bài không cần đổi ghim xanh.

## Chỗ ghi chú phát hành 3.5.0 không khớp kho thật

1. Bước «Cài» ghi `kiem-ban-cai.mjs --may --ref v3.5.0`; hồ sơ đo bản kéo của thẻ (không `--may`) — chế độ `--may` đọc sổ
   cài của máy, là việc của chủ kho (phiên giao báo đã ĐẠT).
2. Sổ cài của máy ghi commit `78f52224` (nhánh chính kit, hai commit tài liệu sau thẻ) cho các gói 3.5.0, không phải
   `1d35cf2b`; nội dung gói khớp thẻ (so `git archive v3.5.0` với bộ đệm cài, 04/12). Sổ cài còn dòng 3.3.0 cho đúng thư mục
   worktree của vòng này, nên `tools/kit-root.mjs` ở đây trỏ bản 3.3.0 (Known limit 1).
3. «Lớp chép CI: chép lại một tệp» không áp vào kho này — đạt bằng đổi `KIT_TAG`.

## Kế hoạch (trình cùng Cổng Phạm vi — Gate 1.5 gộp vào, máy tự quyết theo tiền lệ)

Đủ ở `docs/superpowers/plans/2026-12-04-nang-kit-3-5-0.md`: (1) đổi dòng `ref`; (2) `git apply` bản vá `KIT_TAG` (nếu Hỏi-1
có); (3) đẩy PR nháp để CI chạy việc `gate`; (4) bài hai chiều đủ 45; (5) `make check`; (6) S4.

## Việc sau gộp (của chủ kho — máy không tự làm)

1. Cài lại sáu gói theo đúng thẻ `v3.5.0` nếu muốn sổ cài ghi `1d35cf2b`; chạy
   `kiem-ban-cai.mjs --may --ref v3.5.0 --root <bản clone kit>`. Mở phiên MỚI.
2. Nếu muốn: vòng riêng bật `suites_after_evals` (hạt giống ở trên).

## Rủi ro

- CI đổi `KIT_TAG` trong cùng PR: việc `gate` của chính PR này chạy luật 3.5.0. Đo ở AC-6 và AC-8.
- Gộp sau #141, #139 hay #112 cần giải chỗ chạm ở `.claude/settings.json` hay `ci.yml`.
