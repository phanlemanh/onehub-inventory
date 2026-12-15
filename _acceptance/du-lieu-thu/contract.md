---
schema_version: 1
feature: Lệnh make du-lieu-thu nạp một sàn mẫu «[MAU] Sàn trải nghiệm» có đủ dữ liệu để chủ kho thử mọi tính năng đã có trên bản thử — ghi đúng một sàn qua withCompany, chạy lại không nhân bản, chạy khô in số đếm từng loại — kèm trang hướng dẫn thử từng tính năng
slug: du-lieu-thu
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [cli, docs]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-15
design_doc: _acceptance/du-lieu-thu/design.md
---

# Acceptance Contract: du-lieu-thu

## Context

Chủ kho muốn thử mọi tính năng đã có trên bản thử; bản thử hiện rỗng theo quyết định 16/11 (`moi-truong-thu-va-ban-that`,
Hỏi-5). Giám sát G giao việc 14/12: một lệnh nạp một sàn mẫu, theo khuôn nạp mẫu đã có, kèm trang hướng dẫn. Mã đã viết
trước khi mở hồ sơ (nhánh `feat/du-lieu-thu-ban-thu`, f0d0ca43); hồ sơ đo nó. Hạng T3 vì `db/scripts/**` và `mk/**`.

Vùng: `db/scripts/nap-du-lieu-thu.ts`, `mk/du-lieu-thu.mk`, `tests/db/du-lieu-thu.ts`, `tests/db/can-mau.ts`,
`tests/du-lieu-thu.test.ts`, `tests/db/du-lieu-thu.db.test.ts`, `docs/van-hanh/{du-lieu-thu,README}.md`, `.env.example`,
`wiki/log/2026-12-14-03-*`, `_acceptance/du-lieu-thu/**`. Phiên này không ghi gì lên bản thử: lần nạp thật là việc của
phiên phát hành, sau khi PR gộp và chủ kho đồng ý.

## Criteria

- AC-1: Given không biến cơ sở dữ liệu nào, và một lần khác hai biến trỏ tới một cổng không nghe, When chạy
  `make du-lieu-thu KHO=1` (hay lệnh với `--kho`), Then lệnh in đủ tám loại với số đếm của kế hoạch (thành viên 11, hàng 90,
  liên hệ 50, chủ nhà của căn 60, cuộc gọi chủ nhà 6, link đã gửi 14, nhãn riêng 3, căn chờ khớp 3), thoát 0, không nối
  cơ sở dữ liệu nào, và địa chỉ chủ kho (nếu có) chỉ hiện ở dạng che.
- AC-2: Given một cơ sở dữ liệu đã áp mọi migration, When nạp hai lần, Then lần đầu thêm đúng số của kế hoạch vào một sàn
  tên «[MAU] Sàn trải nghiệm», lần hai thêm 0 và báo «đã có» đúng số ấy, và cơ sở dữ liệu có đúng một sàn tên ấy; đọc lại
  cơ sở dữ liệu thì lần hai không đổi dòng nào của sàn mẫu. Khi một người mẫu đang bị khoá (mục 13 của hướng dẫn), lệnh từ
  chối trước khi ghi, nêu tên người ấy và chỗ mở khoá; mở khoá rồi thì chạy lại được (Cổng Bằng chứng vòng 3). Sau MỖI bước
  ghi của hướng dẫn (mọi dòng «Thử» có việc ghi — sửa giá, ảnh, hiện số, thêm căn, gọi, thuế phí, giá đáy, nạp và hoàn tác
  nạp, gửi link, nhãn, trường, khớp căn chờ, mời, đổi vai, khoá, bàn giao, hoàn tác, mở khoá; mục 18b chờ #316), lệnh nạp
  chạy lại thì hoặc không thêm gì, hoặc từ chối trước khi ghi kèm câu chỉ cách gỡ — không bao giờ là lỗi luật theo dòng
  thô; người mẫu mất vai thì lệnh nêu tên người và vai; danh sách bước khớp trang hướng dẫn theo cả hai chiều (vòng 4).
  Mọi lần chạy lại — sau mỗi bước, sau khi mở khoá, sau khi trả vai — được đo bằng ảnh chụp mọi bảng của sàn mẫu đọc lại
  từ cơ sở dữ liệu, không chỉ bộ đếm lệnh tự báo: một lần chạy báo «0 thêm» mà ghi thêm một dòng thì phép đo thấy (vòng 5).
- AC-3 (SP-1): Given một sàn khác đã có bộ mẫu trong cùng cơ sở dữ liệu, When nạp sàn mẫu, Then mọi bảng có `company_id`
  (rút từ cơ sở dữ liệu, không chép tay) và dòng sàn của sàn khác giữ nguyên nội dung từng dòng, không chỉ số dòng — một ô
  bị đổi mà số dòng giữ nguyên thì phép đo thấy (Cổng Bằng chứng vòng 3); kết nối chủ bảng không ghi bảng nào của sàn (chỉ người, thành viên, danh mục chung); đọc lại dưới
  luật theo dòng thì mỗi người mẫu đọc ĐÚNG tập dòng luật của vai hứa, không chỉ «có dòng»: Trưởng nhóm mọi tin rao và mọi chủ
  nhà; Đầu khách đúng các link mình gửi và không chủ nhà nào; Đầu chủ mọi cuộc gọi, chủ nhà của đúng các căn mình giữ và
  không link nào; một vai bị nới quyền thì phép đo thấy (vòng 5).
- AC-4: Given kế hoạch nạp, When dựng nó hai lần cho cùng một sàn và một lần cho sàn khác, Then hai lần cho cùng sàn giống
  hệt nhau; hai sàn không chung mã định danh hay mã link nào; mọi tin rao thuộc đúng sàn ấy và chủ nhà, link, cuộc gọi chỉ
  trỏ tin rao của nó; link đã nạp chỉ mang căn mà cửa gửi link của app nhận (đang bán, đủ điều kiện) — chính cửa ấy quyết,
  lệnh nạp không viết luật thứ hai, và đủ 14 link (vòng 5); dữ liệu có đủ sáu trạng thái hàng, liên hệ bên bán và bên mua, sáu kết quả cuộc gọi, link đã mở và
  chưa mở; mã link đúng khuôn cơ sở dữ liệu kiểm; tên bắt đầu bằng `[Tên]`, số điện thoại có dạng `0900 000 0xx`, e-mail
  người thử thuộc `@example.test`. Phép kiểm dữ liệu cá nhân có đối chứng dương: nó đếm đúng số e-mail và số điện thoại
  của người mẫu, đọc tới cột tên của tin rao, và bắt được một tên, một số và một e-mail không theo khuôn giả cài vào kế
  hoạch, kể cả một tên cài vào cột tên của tin rao (Cổng Bằng chứng vòng 2, Ngoài-4; vòng 3). Sau khi nạp, phép kiểm đọc
  ĐẦU RA chứ không chỉ kế hoạch: mọi dòng của mọi bảng có `company_id` (rút từ cơ sở dữ liệu như AC-3) của sàn mẫu, nguyên
  dòng, và mọi cột tên; không tên người ngoài `[Tên]`, không số ngoài `0900 000 0xx`, không e-mail ngoài miền mẫu; một
  tên, một số và một e-mail cài vào ghi chú cuộc gọi đều bị bắt (vòng 4).
- AC-5: Given sàn mẫu đã nạp, When một người mới được mời vào từng vai đọc qua `withCompany`, Then Trưởng nhóm mới đọc 90 tin
  rao, 60 chủ nhà của căn, 6 cuộc gọi, 14 link, 3 nhãn, 3 căn chờ; Đầu chủ mới đọc 90 tin rao, 6 cuộc gọi, 0 link; Đầu
  khách mới đọc 90 tin rao, 50 liên hệ, 0 chủ nhà của căn, 0 link; Quản trị sàn mới đọc 3 nhãn và 3 căn chờ — đúng điều
  trang hướng dẫn hứa cho người chủ kho mời. Các số ấy đọc từ bảng «Số đếm của một lần nạp» của chính trang hướng dẫn,
  và bảng ấy khớp số của kế hoạch nạp từng loại (Cổng Bằng chứng vòng 3).
- AC-6: Given `DU_LIEU_THU_EMAIL` là một địa chỉ (chữ hoa lẫn thường), When nạp hai lần, Then địa chỉ ấy (chữ thường) là
  thành viên của đúng sàn mẫu với vai duy nhất Quản trị sàn, người đã có giữ tên của mình, và lệnh chỉ in dạng che
  `c***@…`; biến vắng thì không thêm ai.
- AC-7: Given `tests/db/can-mau.ts` đã tách người giữ hàng thành `sampleKeepers`, When chạy bài nạp mẫu của máy dev, Then ba
  ca của `nap-mau-dev.db.test.ts` xanh như trên main.
- AC-8: Given `make du-lieu-thu` không có `KHO`, `DB` hay `MIGRATE_DATABASE_URL`, hoặc một tên cơ sở dữ liệu sai khuôn, hoặc
  `DU_LIEU_THU_EMAIL` không phải một địa chỉ, hoặc có cả `DB` lẫn `MIGRATE_DATABASE_URL` (hai nơi ghi khác nhau), When chạy,
  Then lệnh in dòng từ chối («cách dùng», «không phải một địa chỉ e-mail» hay «có cả DB lẫn MIGRATE_DATABASE_URL») và
  thoát khác 0, không nối cơ sở dữ liệu nào; cùng lệnh đúng khuôn thì có nối (đối chứng). Mọi lệnh ghi khác của kho đọc
  cả hai biến ấy theo cùng luật (Cổng Bằng chứng vòng 2, Ngoài-3).
- AC-9: Given hai chuỗi nối của một cơ sở dữ liệu đặt ngoài máy, When một trong hai chuỗi không thuộc dự án Supabase đã khai
  ở `DU_LIEU_THU_DU_AN` (hay biến ấy vắng), Then lệnh từ chối trước khi nối, với dòng «từ chối: chuỗi nối không thuộc dự án
  bản thử», nên không bao giờ nạp vào bản thật; hai chuỗi cùng thuộc dự án đã khai thì lệnh đi tiếp.
- AC-10: Given trang `docs/van-hanh/du-lieu-thu.md`, When đọc mười lăm mục tính năng, Then mục nào cũng nói vai đăng nhập,
  màn mở, việc thử và điều thấy; mục 14b và 18a (đã gộp, #306, #315) nói theo màn thật — tab «So giá»; Trưởng nhóm bàn
  giao và hoàn tác, Quản trị sàn khoá rồi mở khoá — và TOÀN trang không còn dòng nào chờ một phần đã gộp («chờ PR», «khi
  … gộp», «chưa gộp»), chỉ 18b được chờ; mục 18b ghi rõ PR nó chờ (#316); mục đăng nhập theo đúng lựa chọn
  của chủ kho, không lối đăng nhập riêng; và (judgment) chữ người dùng thấy trên trang là nhãn của `labels.yaml`, điều
  «kỳ vọng» khớp dữ liệu lệnh nạp, trang không chứa dữ liệu cá nhân thật.
- AC-11: Given kế hoạch nạp, When dựng nó hai lần cho cùng một sàn, Then mỗi link đã gửi mang một mã 22 ký tự do hàm sinh mã
  của app (`newShareCode`, luật code-is-random của ShareLink) sinh ngẫu nhiên, không mã nào của lần sau trùng lần trước,
  không mã nào suy được từ mã sàn hay mã link; chạy lại lệnh nạp tìm link theo mã định danh và giữ mã đã có.

## Coverage

Quét bằng morphological-scan, preset entity-feature (một lệnh nạp × dữ liệu ra × người đọc):

| Trục | Phần tử | AC |
|---|---|---|
| Chế độ chạy | chạy khô · nạp lần đầu · nạp lần hai · thiếu đối số · tên sai khuôn · địa chỉ sai · có cả DB lẫn chuỗi bản thử (vòng 2, L2) · chạy lại khi người mẫu bị khoá (vòng 3) · chạy lại sau mỗi bước ghi của hướng dẫn, kể cả đổi vai (vòng 4, L3) · mọi lần chạy lại đo bằng ảnh chụp đọc lại, không bằng bộ đếm (vòng 5, L3) | AC-1, AC-2, AC-8 |
| Đích ghi | sàn mẫu · sàn khác cùng cơ sở dữ liệu · phần danh tính được miễn · cửa `withCompany` · máy dãy · bản thử · bản thật · nội dung từng dòng của sàn khác (vòng 3, L2) | AC-2, AC-3, AC-9 |
| Vai | người mẫu của từng vai, đúng tập dòng luật hứa (vòng 5, L2) · người mới được mời của từng vai · địa chỉ của chủ kho | AC-3, AC-5, AC-6 |
| Loại dữ liệu | tám loại của bảng «Dữ liệu ra» ở design.md | AC-1, AC-2, AC-4 |
| Độ phủ tính năng | sáu trạng thái · bên bán/bên mua · sáu kết quả cuộc gọi · link đã mở/chưa mở, chỉ mang căn cửa gửi nhận (vòng 5) · nhãn · căn chờ | AC-4 |
| Dữ liệu cá nhân | tên · số điện thoại · e-mail · địa chỉ chủ kho in ra · đối chứng dương của phép kiểm (vòng 2, L2) · cột tên của tin rao (vòng 3) · mọi chữ lệnh nạp để lại trong cơ sở dữ liệu, kể cả ghi chú cuộc gọi (vòng 4, L2) | AC-1, AC-4, AC-6, AC-10 |
| Đường cũ | `seedSampleInventory` · `nap-mau-dev` | AC-7 |
| Quyền mở link | mã link ngẫu nhiên · không suy từ mã sàn hay mã link · chạy lại giữ mã (lượt chấm 1, luật L2) | AC-11 |
| Người đọc trang | mười lăm mục · phần chờ PR · phần đã gộp nói theo màn thật (vòng 3), trên toàn trang (vòng 4) · đăng nhập · nhãn · số người được mời thấy, đọc từ bảng số của trang | AC-5, AC-10 |

Later: nạp ảnh mẫu lên kho riêng của Supabase; giá đáy mẫu cho 14b. Never: lối đăng nhập riêng cho bản thử.

## Out of scope

- Chạy lệnh lên bản thử: chủ kho chạy trong terminal của mình, sau khi PR gộp (lời giao: «Phiên này không ghi gì lên bản
  thử»; máy không giữ chuỗi nối).
- Ảnh mẫu (Hỏi-4): khuyên không nạp; chủ kho tải ảnh qua app (trang hướng dẫn mục 3).
- Giá đáy mẫu và dữ liệu riêng của 14b, 18a, 18b: ba phần ấy chạy trên dữ liệu đã nạp sau khi PR của chúng gộp.
- Lối đăng nhập riêng cho bản thử (mã cố định, chọn vai): cấm bởi lời giao và bởi Hỏi-5 của 16/11.
- Gỡ sàn mẫu khỏi bản thử: xoá dữ liệu là việc người làm.

## Notes

- Lật một phần quyết định 16/11 «bản thử rỗng»: Hỏi-1 trên thẻ Cổng Phạm vi. Chủ kho không duyệt thì hồ sơ dừng.
- Bảng hàng hiện 60 hàng hiện tại trong 90 tin rao (30 lần chào cũ chỉ hiện ở Lịch sử): đó là việc của màn, đã có từ bộ mẫu
  e2e; hồ sơ này đo số dòng đọc được (AC-5), không đo màn.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-14:
  - SP-1: lệnh nạp mở một kết nối chủ bảng để tạo sàn mẫu, người và danh mục chung, như hai lệnh nạp mẫu đã có; mọi dữ
    liệu của sàn vẫn ghi qua cửa cách ly dưới vai không sở hữu bảng.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-15:
  - Ngoài-2: lệnh nạp tự đọc số điện thoại và tự ghi liên hệ, chủ nhà của căn thay vì dùng đường ghi của mô-đun liên hệ;
    với số mẫu hôm nay kết quả đúng, nhưng quy tắc số điện thoại đổi thì dữ liệu mẫu có thể lệch mà không ai báo.
  - Ngoài-1 (vòng 6): chủ kho ẩn một nhãn riêng của sàn mẫu rồi chạy lại lệnh nạp thì nhãn ấy hiện lại và lệnh báo
    thêm một nhãn; gỡ lại nhãn là xong.
  - Ngoài-2 (vòng 6): ca kiểm «chạy lại sau từng bước» không kiểm rằng chính bước ấy đã ghi được gì, nên một bước bị
    luật quyền chặn âm thầm vẫn để ca ấy xanh.
  - Ngoài-3 (vòng 6): ca kiểm sau bước nạp tệp và bước gửi link dựng dữ liệu bằng tay thay vì đi qua đường ghi thật
    của mô-đun nhập tệp và mô-đun gửi link.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-16 (vòng 7; Ngoài-4, 5, 6 là Ngoài-1, 2, 3 của vòng 6 ở trên):
  - Ngoài-1 (vòng 7): phép đo E14 lúc chấm chưa khai nó đọc những tệp nào; đã khai sau lượt chấm, ghi để lưu vết.
  - Ngoài-2 và Ngoài-3 (vòng 7): phần mô tả của E14 nói bộ trình duyệt chạy trên bộ mẫu đã tách người giữ hàng, nhưng
    bộ ấy không nạp dữ liệu đó; tách người giữ hàng (AC-7) chỉ được chứng bằng E8.
