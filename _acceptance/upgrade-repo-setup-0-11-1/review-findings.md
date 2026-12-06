# Review findings: upgrade-repo-setup-0-11-1 (round 1)

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Late-red metric now times itself from `autonomy`, a job that passes within seconds and waits for no CI job**
  Người dùng thấy gì: Báo cáo quy trình có thể báo tỉ lệ 'đỏ muộn' cao hơn thực tế, làm người xem tưởng công việc kém trong khi chỉ là cách tính. Không ảnh hưởng việc gộp hay dữ liệu.
  Căn cứ: Chỉ làm lệch một con số báo cáo, không làm mất dữ liệu hay chặn ai, và người đọc báo cáo có thể bỏ qua hoặc sửa sau với chi phí thấp.
  file: `tools/sdlc_jobs.py`
  severity: medium
  Đề xuất: known-limits

- **AGENTS.md tells the agent to turn auto-merge on for every PR, but `.github/workflows/` changes other than the gate files are now low, against the standing permission**
  Người dùng thấy gì: Hướng dẫn cho tác tử tự mâu thuẫn về việc ai được gộp thay đổi quy trình CI, nên tác tử có thể bật tự gộp cho thay đổi mà chủ kho muốn tự duyệt.
  Căn cứ: Chủ kho đã biết và chọn để nguyên trong lần này; hậu quả là một thay đổi CI nhỏ có thể tự gộp không qua người, nhưng sửa được bằng một commit riêng khi cần.
  file: `AGENTS.md`
  severity: medium
  Đề xuất: known-limits

- **A new mk/*.mk file can empty `make check` and still be low tier, because added CI and make files are never read**
  Người dùng thấy gì: Một thay đổi thêm tệp cấu hình make có thể làm rỗng bước kiểm tra bắt buộc mà vẫn được xếp mức thấp và tự gộp, khiến kiểm tra xanh giả mà không ai hay.
  Căn cứ: Hậu quả nặng vì cổng kiểm tra bị vô hiệu lặng lẽ, nhưng lỗi nằm ở công cụ thượng nguồn nên cần một việc riêng để sửa đúng chỗ, không nên vá vội trong lần nâng này.
  file: `tools/autonomy.py`
  severity: high
  Đề xuất: new-contract

- **loosens_workflow misses changes that only add lines but still disable every check (workflow `defaults.run.shell`, a step that overwrites the verdict script)**
  Người dùng thấy gì: Một thay đổi chỉ thêm vài dòng vào quy trình CI có thể làm mọi kiểm tra tự báo xanh mà vẫn được xếp mức thấp và tự gộp.
  Căn cứ: Rủi ro nặng vì mất cổng bảo vệ mà không ai được gọi, nhưng cần ý đồ xấu hoặc sai sót hiếm gặp, và cách sửa thuộc về công cụ thượng nguồn nên đáng mở việc riêng.
  file: `tools/autonomy.py`
  severity: high
  Đề xuất: new-contract

- **Pinned-version stripping treats a downgrade of KIT_TAG, or a re-pointed `uses:` ref, as 'a new version' and lets the gate's proof be weakened at low**
  Người dùng thấy gì: Hạ phiên bản bộ luật cổng nghiệm thu về bản cũ, ít luật hơn, vẫn được coi là thay đổi mức thấp và có thể tự gộp mà không ai quyết định.
  Căn cứ: Làm yếu cổng kiểm tra mà không người nào duyệt, nhưng ít khi xảy ra vô tình và dễ thấy trong lịch sử; sửa thuộc công cụ thượng nguồn nên cần việc riêng.
  file: `tools/autonomy.py`
  severity: medium
  Đề xuất: new-contract

- **Hình dạng 6 (đo checkout thay vì cây đang kiểm): change-set chạy autonomy.py của nền nhưng đọc chính sách của HEAD từ cây làm việc**
  Người dùng thấy gì: Phép kiểm 'PR này cần người duyệt' chạy với bộ luật khác một chút so với thật trên GitHub, nên kết quả xanh chưa chứng minh trọn vẹn điều CI sẽ làm.
  Căn cứ: Kết quả thật trên GitHub đã được đo riêng và ra mức cao đúng như mong đợi, nên chỉ là độ chắc chắn của phép đo chứ không làm sai việc nào, và chỉnh phép đo sau rất rẻ.
  file: `_acceptance/upgrade-repo-setup-0-11-1/rang/change-set.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): nhánh NOT_GATED của gate-still chỉ kiểm thông điệp T3 vắng mặt, không ghim kết quả, và không bài phá nào chứng minh nhánh ấy đỏ được**
  Người dùng thấy gì: Phép kiểm 'sửa tài liệu vận hành không bị chặn' có thể báo xanh dù cổng kiểm tra chạy hỏng giữa chừng, nên lời xác nhận mạnh hơn điều nó thật sự kiểm.
  Căn cứ: Chỉ làm phép đo lỏng hơn một nhánh phụ, không ảnh hưởng người dùng hay dữ liệu, và nhánh chính của cổng đã có bài phá canh giữ nên không đáng mở thêm việc.
  file: `_acceptance/upgrade-repo-setup-0-11-1/rang/gate-still.mjs`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
