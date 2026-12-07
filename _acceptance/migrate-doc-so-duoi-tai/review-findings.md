# Review findings: migrate-doc-so-duoi-tai (round 1)

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Lệnh psql bọc trong test gọi thẳng `docker exec onehub-inventory-db-$LANE`, nên đỏ ở bước bai-db của `make ci-db`**
  Người dùng thấy gì: Bài kiểm về việc đọc sổ migration sẽ báo đỏ khi chạy trong CI, dù mã thật không hỏng. Người dùng cuối không bị ảnh hưởng, nhưng CI có thể chặn việc gộp.
  Căn cứ: Chỉ làm CI đỏ giả, không mất hay lộ dữ liệu; sửa rẻ nhưng cần một việc riêng vì hợp đồng này chỉ đo trên dãy C.
  file: `tests/db/migrate-so-thieu.db.test.ts`
  severity: high
  Đề xuất: new-contract

- **Ca so-phien-khong-doc-duoc cũng gọi cứng docker exec của dãy, nên đỏ khi chạy ở CI**
  Người dùng thấy gì: Một ca kiểm tra cách ly sẽ báo đỏ giả khi chạy trong CI. Không ảnh hưởng dữ liệu hay người dùng cuối, chỉ có thể chặn việc gộp.
  Căn cứ: Đỏ giả ở CI, không mất dữ liệu, tự hết khi sửa cách chọn lệnh; nên làm thành việc riêng.
  file: `tests/db/cach-ly-hai-luot.db.test.ts`
  severity: high
  Đề xuất: new-contract

- **Nhãn mặc định p$$ khiến nhánh «xoá cơ sở nháp sót lại» gần như không bao giờ chạy, nên cơ sở sót sau SIGKILL tích lại trên dãy**
  Người dùng thấy gì: Nếu một lượt kiểm bị giết cứng, các cơ sở nháp của nó nằm lại trên máy chủ kiểm và dồn dần. Chỉ tốn chỗ trên máy kiểm, không ảnh hưởng dữ liệu thật.
  Căn cứ: Hậu quả nhẹ, chỉ tốn dung lượng máy kiểm, hiếm xảy ra và dọn tay được; ghi lại là đủ.
  file: `db/scripts/cach-ly.sh`
  severity: low
  Đề xuất: known-limits

- **Mục wiki log viết bằng tiếng Anh, trái quy ước nội dung wiki phải là tiếng Việt**
  Người dùng thấy gì: Một mục nhật ký wiki viết bằng tiếng Anh thay vì tiếng Việt, người đọc tiếng Việt hơi khó theo dõi. Không ảnh hưởng chức năng.
  Căn cứ: Chỉ lệch về trình bày, không ảnh hưởng người dùng, sửa sau không có hại nhưng cũng không đáng mở việc.
  file: `wiki/log/2026-12-07-03-two-cach-ly-sh-runs-on-one-lane-no-longe.md`
  severity: low
  Đề xuất: wont-fix

- **Định danh mới trong migrate.sh và cach-ly.sh đặt bằng tiếng Việt, trái quy ước «identifiers: English, always»**
  Người dùng thấy gì: Một số tên biến trong script hạ tầng đặt bằng tiếng Việt, lệch quy ước của kho. Người dùng không thấy gì.
  Căn cứ: Chỉ là quy ước đặt tên, code cũ quanh đó đã lệch sẵn, không gây hại; đổi tên chỉ thêm rủi ro.
  file: `db/scripts/migrate.sh`
  severity: low
  Đề xuất: wont-fix

- **Scratch databases left by a SIGKILLed untagged run are never reclaimed, which contradicts the contract's assumption**
  Người dùng thấy gì: Khi một lượt kiểm bị giết cứng, các cơ sở nháp của nó không tự được dọn và tích lại trên máy kiểm. Dữ liệu thật không bị đụng tới.
  Căn cứ: Hậu quả nhẹ và chậm, chỉ tốn chỗ trên máy kiểm; ghi vào giới hạn đã biết và dọn tay khi cần.
  file: `db/scripts/cach-ly.sh`
  severity: medium
  Đề xuất: known-limits

- **The stale-lock takeover in chay.sh can remove a live holder's lock, because the lock's mtime is never refreshed**
  Người dùng thấy gì: Khi bộ nghiệm thu chạy rất chậm, hai lượt có thể chạy trùng trên cùng máy kiểm và cho kết quả đỏ giả. Chỉ ảnh hưởng người chạy nghiệm thu.
  Căn cứ: Chỉ xảy ra khi chạy quá 30 phút, chạy lại là hết, không mất dữ liệu.
  file: `_acceptance/migrate-doc-so-duoi-tai/rang/chay.sh`
  severity: low
  Đề xuất: known-limits

- **Shape 5: the E2 count `expect(rows).toBe(3)` can never fail; there is no matrix written in advance**
  Người dùng thấy gì: Bài kiểm có một phép đếm luôn đúng nên không thêm bằng chứng nào. Các kiểm tra thật vẫn chạy, người dùng không bị ảnh hưởng.
  Căn cứ: Chỉ làm bài kiểm kém chặt, không gây lỗi cho người dùng; sửa rẻ khi có dịp.
  file: `tests/db/cach-ly-hai-luot.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 (with shape 1): AC-5 checks for a missing literal here-string in the source, with no positive control**
  Người dùng thấy gì: Phép kiểm phạm vi có thể không bắt được vài cách viết khác của đoạn mã cũ. Chỉ ảnh hưởng độ chặt của việc nghiệm thu.
  Căn cứ: Chỉ làm kiểm phạm vi kém chặt, không ảnh hưởng người dùng; nhánh này không còn mã cũ.
  file: `_acceptance/migrate-doc-so-duoi-tai/rang/pham-vi.mjs`
  severity: medium
  Đề xuất: known-limits

- **Shape 5: the output claims four guarded blocks, but the planted control covers only CA_SQL**
  Người dùng thấy gì: Dòng báo kết quả nói bảo vệ bốn khối nhưng chỉ thử thật một khối. Chỉ ảnh hưởng độ tin cậy của lời báo, không ảnh hưởng người dùng.
  Căn cứ: Chỉ là độ chặt của công cụ nghiệm thu, không gây mất mát; sửa rẻ nhưng không cấp bách.
  file: `_acceptance/migrate-doc-so-duoi-tai/rang/pham-vi.mjs`
  severity: low
  Đề xuất: known-limits

- **Shape 2: the deploy fake psql hand-writes the '#het N' reply to fit migrate.sh's reader**
  Người dùng thấy gì: Bộ kiểm triển khai dùng câu trả lời viết tay nên có thể cho cảm giác an toàn hơn thực tế. Phần đọc sổ thật vẫn được kiểm bằng cơ sở dữ liệu thật ở chỗ khác.
  Căn cứ: Rủi ro hạn chế vì đường thật đã có kiểm riêng; không ảnh hưởng người dùng.
  file: `tools/deploy/deploy.test.ts`
  severity: low
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

(không có)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
