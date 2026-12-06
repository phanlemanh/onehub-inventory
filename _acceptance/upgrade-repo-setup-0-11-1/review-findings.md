# Review findings: upgrade-repo-setup-0-11-1 (round 3)

## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Machine's own edit guard (.claude/hooks/guard-edits.sh) and skills/rules are now low tier, contradicting the new AGENTS.md rule that the machine's settings and instructions are high**
  Người dùng thấy gì: Mot thay doi lam yeu hang rao chan sua tep cu trong co so du lieu hay tep bi mat co the tu gop ma khong can nguoi duyet. Nguoi dung cuoi khong thay ngay, nhung hang rao an toan co the bi go am tham.
  Căn cứ: Rui ro co that nhung chi xay ra khi co mot thay doi co y xau, khong mat du lieu ngay, va sua duoc bang mot thay doi chinh sach rieng sau nay.
  file: `governance/autonomy.yaml`
  severity: medium
  Đề xuất: known-limits

- **Autonomy card crashes when rules.ci_guard_removals_raise_to is set to low**
  Người dùng thấy gì: Neu ai do chinh luat ve muc thap nhat, the tom tat quyen tu gop se bao nham la chinh sach bi hong va mat het cac dong. Chi gay roi khi doc, khong anh huong du lieu.
  Căn cứ: Hau qua nhe, chi hien thi sai tren mot the tong hop, chi xay ra khi doi cai dat hiem va thu lai hay sua cai dat la het.
  file: `tools/autonomy_card.py`
  severity: medium
  Đề xuất: known-limits

- **Workflows (ci.yml, deploy.yml, release.yml, security.yml) are now low tier and off CODEOWNERS, contradicting the unchanged Infrastructure standing permission**
  Người dùng thấy gì: Thay doi quy trinh trien khai co the tu gop ma khong can chu kho duyet, trai voi loi huong dan cu. Viec trien khai len san pham that van cho chu kho phe duyet.
  Căn cứ: Da duoc chap nhan co chu y, san pham that van co cong phe duyet o buoc trien khai, nen hau qua nhe va sua duoc bang mot thay doi rieng.
  file: `AGENTS.md`
  severity: medium
  Đề xuất: known-limits

- **New AGENTS.md instruction to run `gh pr merge --auto` conflicts with the project settings, which put that command under `ask`**
  Người dùng thấy gì: Phien lam viec tu dong co the khong bat duoc tu gop, nen mot so thay doi nho phai cho nguoi bam gop tay. Chi cham tien do, khong hong du lieu.
  Căn cứ: Chi lam cham mot buoc gop, khong mat du lieu, nguoi dung tu bam gop tay duoc, nhung sua can mot thay doi cai dat rieng cua muc cao.
  file: `AGENTS.md`
  severity: low
  Đề xuất: known-limits

- **The CI guard misses removing `-include mk/*.mk`, which silently drops most `make check` targets**
  Người dùng thấy gì: Mot thay doi go bo gan het cac buoc kiem tra truoc khi gop co the bi xep muc thap va tu gop. Chat luong cac ban phat hanh sau do co the giam ma khong ai hay.
  Căn cứ: Can mot thay doi co y va khong mat du lieu ngay, nhung hau qua la mat hang rao chat luong, nen can ghi lai va sua o noi cung cap cong cu.
  file: `tools/autonomy.py`
  severity: medium
  Đề xuất: known-limits

- **Workflow changes such as deploy.yml are now low and auto-merged, but AGENTS.md still says a code owner merges every change to `.github/workflows/`**
  Người dùng thấy gì: Mot thay doi quy trinh trien khai co the tu gop trong khi huong dan van noi can chu kho duyet. Khong lam hong gi ngay, nhung luat noi mot dang lam mot neo.
  Căn cứ: Da duoc ghi nhan va chap nhan, trien khai san pham that van can chu kho phe duyet, nen hau qua nhe.
  file: `governance/autonomy.yaml`
  severity: medium
  Đề xuất: known-limits

- **The autonomy gate checks auto-merge only once, so it misses auto-merge turned on after its check**
  Người dùng thấy gì: Neu tu gop duoc bat sau luc cong kiem tra, mot thay doi can nguoi duyet co the vao ma khong ai xem. Chi xay ra khi co thao tac bat muon.
  Căn cứ: Khe hep, chi mo ra trong mot khoang thoi gian ngan va da duoc neu ro o Hoi-5, nen cach xu ly la quy dinh chu kho gop roi ap dung cai dat ngay.
  file: `.github/workflows/autonomy-gate.yml`
  severity: medium
  Đề xuất: known-limits

- **The autonomy card fails as a whole when `rules.ci_guard_removals_raise_to` is set to low**
  Người dùng thấy gì: Neu ai do dat luat bao ve CI ve muc thap, the tom tat quyen tu gop bao chinh sach khong doc duoc va mat het cac dong. Chi la loi hien thi.
  Căn cứ: Hau qua nhe, chi sai o mot the tong hop, chi xay ra khi doi cai dat hiem va hoi phuc bang cach doi lai cai dat.
  file: `tools/autonomy_card.py`
  severity: medium
  Đề xuất: known-limits

- **AGENTS.md now has two opposite merge instructions**
  Người dùng thấy gì: Huong dan cho tac tu hien noi hai dieu trai nhau ve viec co duoc gop thay doi bi giu hay khong. Tac tu se dung theo cau chat hon nen it gop hon, khong gay hai.
  Căn cứ: Cau cu doc chat hon nen chi lam tac tu bot tu gop, khong mat du lieu, chu kho sua bang mot thay doi rieng khi muon.
  file: `AGENTS.md`
  severity: low
  Đề xuất: known-limits

- **Shape 4 (a negative assertion standing alone): gate-still says the docs change goes through, but only checks that the T3 message is missing**
  Người dùng thấy gì: Phep kiem tra co the bao thay doi tai lieu van duoc di qua trong khi no bi giu vi ly do khac. Chi anh huong do tin cay cua bai kiem, khong anh huong nguoi dung.
  Căn cứ: Khong anh huong san pham hay du lieu, chi lam bai kiem it chat hon; tang cuong sau re va khong gap.
  file: `_acceptance/upgrade-repo-setup-0-11-1/rang/gate-still.mjs`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
