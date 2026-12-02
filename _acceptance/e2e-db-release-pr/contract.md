---
schema_version: 1
feature: PR phát hành tự động và PR không đổi đầu vào nào của e2e-db so với main mà nó gộp vào không chạy lại e2e-db; thêm tệp phát hành và tệp repo-setup vào danh sách không phải đầu vào
slug: e2e-db-release-pr
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ci]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-02T14:38:29Z
design_doc: docs/superpowers/specs/2026-12-02-e2e-db-release-pr-design.md
---

# Acceptance Contract: e2e-db-release-pr

## Context

Phiên phân tích CI (02/12, `.acceptance-runs/phan-tich-ci-pr-164.md`, mục bổ sung) đo PR phát hành tự động là chỗ sót lớn
nhất sau PR 167: 18 lượt `e2e-db` chạy trọn, 920 phút, dù PR chỉ đổi `.release-please-manifest.json` và `CHANGELOG.md`.
Đo lại 02/12 (`rang/do.py`, 22 lượt, 956 phút): thêm tệp ấy vào `E2E_DB_NOT_INPUTS` thì khoá trùng main 22/22, nhưng
0/22 lượt dùng lại được lượt xanh — release-please cập nhật PR 14–38 phút sau mỗi lần gộp, PR tìm lượt xanh 4–9 phút sau đó,
khi lượt main của commit ấy còn 12–35 phút nữa mới xong (`rang/thoi-diem.py`).
Hai phần: (1) danh sách — máy quyết theo số đo; (2) so khoá với main mà PR gộp vào — đổi luật CI, chờ chủ kho (Hỏi-1).
AC-3…AC-6 thuộc phần 2; chủ kho không nhận phần 2 thì bốn AC ấy ra Out of scope và AC-8 đổi kỳ vọng về «0 lượt bỏ được».

Thay đổi: `.github/workflows/ci.yml`, `tests/ci-yml-patch.test.ts`, lệnh đo trong `rang/`. Luật sản phẩm: không chạm luật nào.

Source input: lời giao của phiên phân tích CI 02/12; phạm vi «cả hai, phần 2 thành Hỏi-1» do phiên ấy chốt.

## Criteria

- AC-1: Given `ci.yml` ở HEAD, When tính khoá `e2e-db` trên kho git tạm bằng `tools/ci_inputs.py` với danh sách đọc từ
  `ci.yml`, đổi đúng một tệp mỗi lần, Then ma trận viết trước khớp từng dòng, gồm sáu dòng mới:
  `.release-please-manifest.json` giữ, `.repo-setup.json` giữ, `CHANGELOG.md` giữ, `.gitignore` đổi,
  `tools/deploy/len-ban.mjs` đổi, `tools/deploy/dat-khoa.mjs` đổi. Danh sách bản sao thêm `tools/deploy/**` đỏ với
  `AC-2 HONG: tools/deploy/len-ban.mjs expected key change, got same`.
- AC-2: Given mã mà `make ci-db` chạy, When (a) ghi vết bước chuẩn bị (`_acceptance/e2e-db-narrow-on-pr/rang/doc-that.py`)
  và quét chuỗi đường dẫn (khối «(AC-3)» của bài ghim) với danh sách mới, (b) đo bộ dò lớp của Tailwind 4 trên kho git
  tạm, (c) tìm mọi chỗ nhắc `.repo-setup.json` trong mã ấy, Then (a) không tệp đọc nào khớp danh sách; (b) thêm một tệp
  vào `.gitignore` làm bộ dò mất lớp của tệp ấy (nên `.gitignore` là đầu vào); (c) chỗ duy nhất là phép xét tồn tại trong
  `find_repo_root` của `tools/repo_ontology.py`, đứng sau phép xét `ontology/`. Phá: (b) không đổi `.gitignore` đỏ với
  `AC-1 HONG: .gitignore did not change what Tailwind reads`; (c) thêm một tệp mã đọc `.repo-setup.json` đỏ với
  `PH-2 HONG:` kèm tệp ấy; danh sách thêm `tools/deploy/**` làm (a) đỏ với `AC-3 HONG: tools/deploy/len-ban.mjs`.
- AC-3: Given việc `e2e-db` ở HEAD, When đọc các bước, Then có đúng một bước `Same inputs as main` (id `main`) nằm sau bước
  tìm lượt xanh và trước bước nặng đầu tiên, chạy khi `github.event_name == 'pull_request'` và bước tìm lượt xanh trượt,
  đọc cha thứ nhất từ chính commit đã lấy về (không dùng `github.event.pull_request.base.sha`), và tính khoá bằng
  `tools/ci_inputs.py key --rev … --not-inputs "$E2E_DB_NOT_INPUTS"`, và không báo trùng khi PR đổi
  `.github/workflows/ci.yml` (tệp chứa danh sách). Bản sao dùng `base.sha` đỏ với
  `PH-3 HONG: the main step reads base.sha`.
- AC-4: Given việc `e2e-db` ở HEAD, When bước `main` báo trùng, Then mọi bước sau nó (setup-node, npm ci, playwright,
  `make ci-db`, ghi lượt xanh, lưu cache) mang điều kiện `steps.main.outputs.same != 'true'`, nên không ghi và không lưu
  `.heavy-ok`; dòng tóm tắt là `e2e-db not run: no input changed from main <sha>; see the e2e-db run of main for that
  commit.` Bản sao bỏ điều kiện ở bước lưu cache đỏ với `PH-4 HONG: Record or save runs after a skip`.
- AC-5: Given đoạn lệnh của bước `main` rút từ `ci.yml` và một kho git tạm có remote, When chạy nó trong bản lấy nông
  một tầng của commit gộp thử (`git clone --depth 1` qua `file://`, như `actions/checkout`) ở sáu ca viết trước — (a) PR
  chỉ đổi `.release-please-manifest.json` và `CHANGELOG.md`; (b) PR chỉ đổi `.repo-setup.json`; (c) PR đổi
  `tests/e2e/a.spec.ts`; (d) main đã tiến thêm một commit đổi `src/a.ts` sau `base.sha`, PR chỉ đổi tệp phát hành;
  (e) không lấy được commit main; (f) PR thêm `src/**` vào `E2E_DB_NOT_INPUTS` của `ci.yml` và đổi `src/a.ts` — Then (a),
  (b), (d) báo trùng kèm dòng tóm tắt; (c), (e), (f) không báo trùng và thoát 0 ((e) in `e2e-db runs: cannot read main`).
  Bản sao so với `base.sha` làm (d) đỏ với `PH-5 HONG: (d) expected same, got run`; bản sao đọc cha bằng
  `git rev-parse HEAD^1` làm (a) đỏ trên bản nông với `PH-5 HONG: (a) expected same, got run`; bản sao bỏ chốt «PR đổi
  `ci.yml`» làm (f) đỏ với `PH-5 HONG: (f) expected run, got same`.
- AC-6: Given `ci.yml` ở HEAD, When đọc điều kiện, Then sự kiện `push` lên main không chạy bước `main` (main luôn chạy
  trọn), điều kiện PR nháp và đường dùng lại lượt xanh giữ chữ của nền (các khối «(AC-4)» của bài ghim cũ vẫn đạt). Bản sao
  bỏ `github.event_name == 'pull_request'` khỏi bước `main` đỏ với `PH-6 HONG: the main step runs on push`.
- AC-7: Given `ci.yml` của nền (main) và của HEAD, When so các dòng mã (bỏ chú thích) với danh sách dòng bớt và dòng thêm
  viết trước, Then chỉ đổi: dòng đầu của `E2E_DB_NOT_INPUTS`, bước `main` mới, và điều kiện của các bước sau nó — `quick`,
  `gate`, `check`, `e2e`, `concurrency`, trần, sự kiện giữ nguyên. Bản sao đổi `needs` của `check` đỏ với
  `PH-7 HONG: ci.yml changes a line outside the agreed`.
- AC-8: Given các lượt CI thật của PR phát hành từ 28/11, When `rang/do.py` tính khoá của commit phát hành và của cha nó
  dưới danh sách mới và danh sách của main, và đọc giờ xong của lượt `e2e-db` main cùng commit, Then dưới danh sách mới
  khoá trùng ở mọi lượt; dưới danh sách của main ở không lượt nào; số lượt dùng lại được lượt xanh là 0 (main chưa xong lúc
  PR tìm); số lượt bước `main` bỏ được bằng số lượt khoá trùng; in tổng phút. Cờ `--pha` (danh sách của main) đỏ với
  `PH-8 HONG: release PR runs under main's list`.
- AC-9: Given `tests/ci-yml-patch.test.ts` ở HEAD và ở nền, When chạy cả tệp bằng vitest và so các dòng bị bớt, Then mọi
  bài đạt và không dòng nào của bài cũ bị bớt. Bản sao bỏ một assert cũ đỏ với `PH-9 HONG: removed from the old tests:`
  kèm dòng ấy.

## Coverage

Bỏ quét bằng skill (sổ: «bỏ coverage-scan»); không gian kê thẳng, ba trục:

| Trục | Giá trị | AC |
|---|---|---|
| Tệp PR đổi | tệp phát hành · `.repo-setup.json` · `CHANGELOG.md` → không phải đầu vào | AC-1, AC-5, AC-8 |
| | `.gitignore` · `tools/deploy/**` · bài kiểm · mã → đầu vào | AC-1, AC-2, AC-5 |
| | tệp CI có danh sách (`ci.yml`) → bước so với main không bỏ qua | AC-3, AC-5 |
| Main so với PR | main đứng yên · main tiến sau `base.sha` · không đọc được main | AC-5 |
| Sự kiện | PR sẵn sàng (cache trúng · trượt rồi trùng main · trượt và khác) · PR nháp · push lên main | AC-3, AC-4, AC-6 |
| Vật đổi | danh sách · bước mới · điều kiện bước nặng · phần còn lại của workflow · bài ghim cũ | AC-1, AC-3, AC-4, AC-7, AC-9 |

## Out of scope

- Cho bước mới chờ lượt main xong rồi dùng lại lượt xanh — lối khác (a) của Hỏi-1 (máy CI đứng chờ 12–35 phút mỗi lượt);
  chủ kho chọn lối ấy thì hợp đồng viết lại và duyệt lại.
- Bỏ CI của PR phát hành theo tên nhánh.
- Sửa `tools/ci_inputs.py`, đổi `HEAVY_NOT_INPUTS`, việc `e2e`, `quick`, `gate`, `check`, `concurrency`, trần.
- Đưa `e2e-db` thành bước bắt buộc trước gộp.

## Notes

- Sau phần 2, ô `e2e-db` xanh trên một PR có thể nghĩa là «không chạy: không đổi đầu vào so với main <sha>». Lượt main
  của commit ấy có thể còn đang chạy, đỏ sau đó, hay bị lần gộp kế huỷ; khi ấy đầu vào được kiểm ở lượt main kế.
- Chưa kiểm được trên CI thật: GitHub cho lấy riêng commit cha bằng `git fetch --depth=1 origin <sha>` trong việc đã lấy
  nông; commit gộp thử là commit mà `actions/checkout` lấy về cho `pull_request`. Lượt CI đầu tiên của PR phát hành sau
  khi gộp là phép kiểm thật; ca (e) của AC-5 bảo đảm lấy không được thì chạy trọn.
- Phần 1 một mình không bớt phút nào cho PR phát hành (AC-8 ghi số 0).
- Nhánh «chỉ phần 1» (chủ kho không nhận Hỏi-1), viết trước cổng: AC-3, AC-4, AC-5, AC-6 và E3, E4, E5, E6, E6b ra
  Out of scope; AC-7 chỉ cho đổi dòng đầu của `E2E_DB_NOT_INPUTS` (`same.py --chi-danh-sach`); AC-8 ghim «bước main
  bỏ được» = 0 (`do.py --chi-danh-sach` không tính đường so với main). Các AC còn lại giữ nguyên.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-02:
  - Ngoài-1: Chú thích đầu việc e2e-db trong tệp CI chưa nêu đường bỏ qua mới, nên người đọc có thể tưởng ô xanh luôn là một lượt chạy thật.
  - Ngoài-2: Bài ghim tự ghép tiền tố khoá; ai đổi tiền tố ở bước tính khoá thì bài vẫn xanh mà PR phát hành lại chạy trọn.
  - Ngoài-3: Con số «22/22 lượt bỏ được» suy từ khoá trùng, chưa phải số lần bước thật đã bỏ qua.
