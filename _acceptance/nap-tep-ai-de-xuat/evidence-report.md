---
schema_version: 2
feature_slug: nap-tep-ai-de-xuat
verdict: BLOCKED
failed_evals: []
reason: "Lenh `DATABASE_URL= make e2e` chay qua 30 phut chua xong (process make e2e pid 2325 van dang chay o 31:11), chua co dong __EXIT=. Khong co evals.yaml trong worktree nen khong doc duoc long_running; dung mac dinh 30 phut. Lenh bi dua sang nen luc 600s (khong phai bi cong cu giet), khong co ket qua PASS/FAIL. Khong chay lai, khong sua code, khong doi branch."
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 4142972dbc7312558714e37eca3da165e7370e7b
human_signoff:
---

# Evidence Report: nap-tep-ai-de-xuat

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-2 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-7 | script | PASS (mang từ vòng 1) |
| E5 | AC-8 | test | PASS |
| E7 | AC-3 | ui-check | PASS |
| E8 | AC-8 | judgment | PASS (de xuat cua hoi dong, cho nguoi chot o Cong 2) |
| E9 | AC-3 | script | PASS |
| E10 | AC-1 | script | PASS (mang từ vòng 1) |
| E11 | AC-4 | script | PASS (mang từ vòng 1) |
| E12 | AC-5 | script | PASS (mang từ vòng 1) |

không chạy theo hồ sơ: E6

Tong ket: moi eval da chay deu xanh, nhung lenh suite `DATABASE_URL= make e2e` chua ket thuc nen verdict la BLOCKED (can chay lai voi han cho dai hon, khong phai loi ma).

## Evidence

- eval: E1
  run_id: minted-nap-tep-ai-de-xuat-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-15T00:31:05Z
  output: |
    bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E1
    __EXIT=0

- eval: E2
  run_id: minted-nap-tep-ai-de-xuat-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-15T00:31:05Z
  output: |
    bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E2
    __EXIT=0

- eval: E3
  run_id: minted-nap-tep-ai-de-xuat-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-15T00:31:05Z
  output: |
    bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E3
    __EXIT=0

- eval: E5
  run_id: minted-nap-tep-ai-de-xuat-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-15T00:31:05Z
  output: |
    bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E5
    __EXIT=0

- eval: E9
  run_id: minted-nap-tep-ai-de-xuat-E9-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-15T00:31:05Z
  output: |
    3 tệp giao diện ngoài bản đồ
    __EXIT=0

- eval: E7
  run_id: 20261215003105
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-15T00:31:05Z
  screenshot: evidence/E7-step1.png
  observed: |
    step1 (1440 light, may-doan.csv, 3 dong): the Ghép cột step with the badge "Còn 2 câu". Rows: Căn has "Máy sửa" and a checkbox; Giá chào is a tie row with a "Cần người" mark, one reason sentence ("Giá trị hợp cả Giá chào và Diện tích — cột này là Giá chào?"), then a neutral outlined "Máy đoán" badge. Under it the machine reason ("Diện tích — Số từ 38 đến 52 có phần lẻ, giống diện tích m²."). Two buttons carry the field names, the machine-guess button "Là Diện tích" first and "Là Giá chào" second. Pháp lý (near-name question) keeps "Đúng" and "Không phải" with the machine guess "Pháp lý — «Chờ số», «Đã có số» là tình trạng số của căn." The three custom-field rows (Hg, Phí QL, Ghi chú) show the field name and the guessed type (Chữ, Số): Hg has a "Máy đoán" guess "Hướng — Đông, Tây, Nam là hướng của căn." and Phí QL has "Trường riêng «Phí quản lý» · Số — Số tiền đóng mỗi tháng.", each with Đúng and Không phải; Ghi chú has no guess. Text is readable.
    step2 (1024 dark): same content in the dark theme. "Còn 2 câu" badge, same buttons, "Máy đoán" badge neutral and outlined. Contrast is readable (the axe check also passed). The layout wraps narrower at 1024 but nothing overflows.
    step3 (1440 light, after pressing the guess button on the tie row and "Đúng" on a custom row): "Còn 1 câu" (down from 2). Diện tích is now Cột 2 with "Máy sửa · nguồn: người chốt" and Giá chào is "Tệp không có / Giữ nguyên". Pháp lý still has the question, with the guess. Phí QL now reads "Số · lưu tên «Phí quản lý»"; Hg still has its guess. There is a sticky header drawn mid-page in this full-page capture (the same artifact appears in step4); it does not hide content.
    step4 (1024 dark): same as step3 in dark, "Còn 1 câu", readable. Same artifact: the dark strip of the sticky header mid-page.
    step5 (1440 light, guess door fails with HTTP 500): the Ghép cột step as the three tiers draw it. "Còn 2 câu", Giá chào and Pháp lý are asking rows with the old Đúng / Là Diện tích and Đúng / Không phải buttons, and no "Máy đoán" badge. No notice strip or alert bar appears. The 3 custom-field rows are collapsed ("bấm để xem").
    step6 (1024 light, same error case): same, with no notice and no "Máy đoán". Layout is clean at 1024.
    Comparison with design-pass/dung-canh--1440--light.png: the approved picture has the asking rows with plain "Đúng" / "Là Diện tích" and "Đúng" / "Không phải" and no "Máy đoán" lines; the new picture adds the neutral outlined "Máy đoán" badge and a reason sentence (a neutral badge by owner decision d-20261214T215042Z-45, not the green badge of the picture). On the tie row the machine-guess button "Là Diện tích" is first and carries the field name (AC-3, Hỏi-3), and the near-name row keeps "Đúng" and "Không phải". The rest of the layout (the badge "Còn N câu", the "Căn" row, the collapsed bars) matches the approved picture. The no-jump check rests on the spec's tieTop assertion, which passed, not on the still frames.
  network_observed: n-a (driver)
  output: |
    - The "design-pass.md" comparison is done against design-pass/dung-canh--1440--light.png and dung-canh--1024--dark.png. I opened the 1440 light picture only, plus design-pass.md's front matter. I did not read the design-pass.md body.
    - The design-pass.md body and the pictures other than dung-canh--1440--light.png and dung-canh--1024--dark.png (opened, as step 6 below) were not read.
    - Network: Playwright driver with no read_network_requests tool. E7-network.txt not written; the field is n-a (driver).

- eval: E4
  run_id: minted-nap-tep-ai-de-xuat-E4-r1
  exit_code: 0
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-14T23:29:19Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E10
  run_id: minted-nap-tep-ai-de-xuat-E10-r1
  exit_code: 0
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-14T23:29:19Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E11
  run_id: minted-nap-tep-ai-de-xuat-E11-r1
  exit_code: 0
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-14T23:29:19Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E12
  run_id: minted-nap-tep-ai-de-xuat-E12-r1
  exit_code: 0
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-14T23:29:19Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E8
  judged_by: hoi dong judge (3 lens, fresh context)
  proposal: PASS
  rationale: Cac tep cung noi mot luat moi (nap tep goi AI qua mot cua suggest.ts, chi de xuat cho nguoi bam, chi gui ten cot va vi du da che); hai cau «khong AI» con lai trong 0055 deu co ghi chu «Da duoc thay (hang NT-E)» tro ve 0082.
  votes:
    - domain-correctness: PASS — 0082, modules.yaml va import-template.md khop nhau; hai cau «khong AI» trong 0055 la cau lich su, moi cau co ghi chu thay the tro ve 0082; Status cua 0082 noi luat «khong AI» cua ho so nhap-excel nay duoc hang NT-E thay.
    - operational-feasibility: PASS — cau cu o 0055 chi con la su lieu vi dung ngay tren ghi chu thay the; modules.yaml va import-template.md cung phat bieu mot luat moi. Luu y: chi doc duoc mot phan contract.md vi Grep luoc bo vai dong dai.
    - spec-alignment: PASS — ca nam tep cung noi mot luat; modules.yaml da bo dong «AI-assisted planning call» va co chu thich tro ve NT-E va 0082; Status cua 0082 noi luat cu cua ho so da ky nay duoc NT-E thay.
  human_override:  # chi nguoi ghi

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-ai-de-xuat-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-15T00:31:05Z

- cmd: npm run build
  run_id: minted-nap-tep-ai-de-xuat-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-15T00:31:05Z

- cmd: DATABASE_URL= make e2e
  run_id: b0glhnc3a
  trang_thai: chua xong sau 31 phut, chua co dong ket thuc __EXIT=; lenh bi dua sang nen luc 600s (khong phai bi cong cu giet); khong co ket qua PASS hay FAIL; khong chay lai
  verified_at: 2026-12-15T00:31:05Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval khong phan biet (xanh ca tren HEAD lan baseline, chung to harness chu khong phai feature):
- E9 (`R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .`): xanh ca hai phia; la regression-guard cua khuon thiet ke, khong chung minh hanh vi moi cua feature.

Baseline khong do:
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E5: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — moi eval nhieu-lan deu dong nhat (khong eval nao co runs > 1).

## Iterations

Round 1: E4, E10, E11, E12 chay va xanh; cac loi ranh gioi che du lieu duoc sua sau vong nay (che so tai khoan theo moi cach tach nhom).
Round 2: E1, E2, E3, E5, E7, E9 xanh, E4/E10/E11/E12 mang tu round 1, E8 hoi dong de xuat PASS, E6 khong chay theo ho so; lenh suite `DATABASE_URL= make e2e` chua ket thuc sau 31 phut nen verdict BLOCKED — chay lai voi han cho dai hon, khong sua ma.
