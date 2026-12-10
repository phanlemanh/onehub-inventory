# Ba khoá của gói 3.7.0 ở đợt studio: lưới nhánh chính, cách áp, thước trước và thước sau

Bước 1 của bản phạm vi `nhieu-may-gop-chung-1012` (kho kit, `docs/plans/pham-vi-nhieu-may-gop-chung-1012.md`, hàng
`NM0`). Chủ kho nhận bảy câu của bản ấy ngày 10/12/2026 và bảo «Mở bước 1 ở Inventory». Tệp này ghi lúc bật: nhánh chính
đứng thế nào, ai áp khoá vào đợt đang chạy và theo thứ tự nào, số «trước» để so, và lệnh đọc số «sau».

## 1. Lưới nhánh chính ngày 10/12

Đỉnh `main` lúc đọc: `52d2603b` (PR #266). 45 đỉnh của `main` từ 06/12, đọc bằng `gh run list --branch main`.

| Ô                                            | Ở `52d2603b`      | Từ 06/12                                                                   | Nguyên nhân đỏ                                                                                                                                                                                                                                   |
| -------------------------------------------- | ----------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `check`, `quick`, `gate`                     | xanh              | 2 lượt đỏ ngày 08/12                                                       | Bài `proof-gate-0023` quá 20 giây; PR #246 sửa                                                                                                                                                                                                   |
| Họ `e2e-db`                                  | xanh              | đỏ 09/12 14:22 → 10/12 04:36                                               | Ba nợ sau khi gộp hàng 19a (#256); #266 sửa. Trang sự cố `wiki/incidents/2026-12-09-ba-no-sau-gop-19a.md`                                                                                                                                        |
| `e2e` (chỉ chạy trên `main`, không bắt buộc) | đang chạy lúc ghi | 17 / 19 lượt chạy xong đỏ; 2 lượt xanh đều sáng 06/12 (05:02 và 06:20 UTC) | Cùng một họ: bài chạm hạn 30 giây. Trong 120 bài đỏ của 17 lượt: 83 là bài đi nút `may-giu-nut` (Bảng hàng 52, Liên hệ 31; mọi vai, chủ yếu 1024 và 1440), 32 là hai ca AC-2 của `chuan-hoa-mau` ở 1440, 5 rải rác ở ba tệp khác                 |
| `Release` (workflow riêng, chỉ trên `main`)  | đỏ                | 29 / 45 đỉnh đỏ                                                            | Kho chưa có bản phát hành nào, nên mỗi lần đẩy release-please quét tới 5 000 commit (`commit-search-depth`) và đọc lại tệp của các PR lớn; lượt chạy hết hạn mức API của tài khoản (hai máy dùng chung tài khoản ấy) hoặc gặp lỗi 500 của GitHub |
| `Security`                                   | xanh              | xanh                                                                       |                                                                                                                                                                                                                                                  |

`e2e` đã có người chẩn đoán: PR nháp #217 (`fix/e2e-main-time-budget`, 07/12) sửa chỗ máy đi nút chờ trọn 3 giây sau
mỗi nút mở trong hồ sơ, và cho các lượt đi Bảng hàng ở 1024, 1440 hạn 60 giây; hạn 60 giây của AC-2 chuyển sang hàng V-2
(PR nháp #263). Nhánh chính chưa có phần sửa nào trong hai PR ấy. #217 còn thiếu: ô `gate` đỏ vì PR sửa tệp ngoài
`t1_skip_globs` mà không mang hồ sơ `_acceptance/<slug>/`, và nhánh cắt từ `9539bd77` (gộp vào `main` hôm nay không
xung đột). Lượt Liên hệ × vai (31 lần đỏ, 6 lần ở 414) chưa có hạn 60 giây ở PR nào; phần sửa chỗ chờ của #217 có
thể đủ cho chúng, chưa đo.

**Vì sao lưới này quyết khoá đầu.** Lối «không trùng tệp thì gộp ngay» (`gop_khong_chay_lai_ci`) đọc CI của đỉnh
`main` theo TÊN workflow (`gh run list --commit <đỉnh>`), và quay về lối cũ khi bất kỳ workflow nào đã chạy xong mà đỏ
hay bị huỷ. Trên 45 đỉnh từ 06/12, `Release` đỏ ở 29 đỉnh; workflow `CI` chạy xong mà không bị huỷ ở 21 đỉnh, đỏ 19. Chừng nào hai
ô ấy còn đỏ, khoá đầu bật lên chỉ đổi một điều: mỗi lần gộp ghi rõ lý do bị trả về lối cũ. Không PR nào bị gộp nhanh hơn
hôm nay. Ô bắt buộc trên PR thì đã thông: sau #266, các PR mới chỉ còn ô đỏ của riêng chúng, `e2e` trên PR là «bỏ qua» và
lệnh gộp tính «bỏ qua» là xanh.

## 2. Ba khoá, và ai áp vào đợt đang chạy

Gói đợt trong kho này (`dieu-phoi.config.json` cạnh tệp này) chỉ được chép một lần, lúc mở đợt. Đợt đang chạy đọc bản
sống `<gốc kho>/.acceptance-runs/dieu-phoi-studio/dieu-phoi.config.json` trên Mac Studio, ở mỗi nhịp. Sửa gói ở đây không
đổi gì cho đợt đang chạy; bản sống cũng đã khác gói (luật 33 nâng ngưỡng hạn mức lên 97 / 98 %).

Đợt chạy bằng bản lõi chép vào `<thư mục đợt>/loi/` lúc `chay`. Lõi 3.6.0 chỉ biết `gop_khong_chay_lai_ci`; gặp
`ghim_lai_chi_dau_hang_gop` hay `may_phu` thì bộ đọc cấu hình báo «khoá lạ» và bộ phát lịch dừng ở nhịp kế. Kiểm ngày
10/12 bằng bộ đọc của gói 3.7.0 và 3.6.0 trên hai gói đợt: 3.7.0 nhận, 3.6.0 từ chối. Đợt macbook mở 07/12 chạy lõi 3.6.0;
đợt studio mở trước 3.7.0 (PR #265, 10/12), nên lõi của nó cũng cũ hơn 3.7.0 trừ khi đã `chay` lại sau đó.

Nâng lõi chưa đủ. Phiên nào mở khi máy còn gói 3.6.0 vẫn chạy hook của gói ấy (`hook-chan-s4.mjs`), và hook gọi bộ đọc
cấu hình 3.6.0 lên bản sống ở mỗi lệnh chấm, ghim lại hay đường nền. Gặp `ghim_lai_chi_dau_hang_gop` hay `may_phu`, bộ đọc
báo «khoá lạ» và hook **chặn lệnh** (mã 2). Lịch 30′ gọi `han-muc`, `danh-thuc`, `tiep-tuc` theo đường dẫn 3.6.0 cũng vướng
như vậy. Giám sát Mac Studio tìm ra điều này trên #243 (18:33 10/12), bằng cách đọc mã của gói 3.6.0. Vì vậy hai khoá sau
chỉ thêm khi không còn phiên hay lịch nào chạy trên gói cũ.

Người áp: **phiên giám sát đợt studio**, trên Mac Studio (luật 29: giám sát tự quyết việc vận hành đợt; máy này không với
tới sổ của máy kia, luật 17). Thứ tự:

1. Thêm `gop_khong_chay_lai_ci` vào bản sống lúc nào cũng được: lõi và hook 3.6.0 đều biết khoá này.
2. `claude plugin list` trên Mac Studio cho `dispatch@delivery-loop` 3.7.0. Trên mini, cùng bản ở phạm vi người dùng (sổ
   tay `docs/van-hanh/mac-mini.md`, mục «Kit delivery-loop ở phạm vi người dùng»; việc của máy, qua phiên `Mini M6`).
3. Chờ lúc không dãy nào giữ khoá `s4`, `ghim-lai` hay `merge` (luật 15), và không dãy nào đang giữa lượt chấm hay ghim.
4. Dừng bộ phát lịch đúng tiến trình của nó: `kill $(cat <thư mục đợt>/phat-lich.pid)` (luật 6).
5. `node <gói dispatch 3.7.0>/scripts/dieu-phoi.mjs chay` từ checkout chính: chép lõi 3.7.0 rồi chạy bộ phát lịch.
6. Mở lại mọi phiên dãy trên gói 3.7.0 và dựng lại lịch 30′ theo đường dẫn của gói ấy. Dãy nào đang dở lượt chấm thì chờ
   nó xong rồi mới đổi phiên.
7. Khi bước 6 xong hết: THÊM `ghim_lai_chi_dau_hang_gop` và `may_phu` vào bản sống, giữ nguyên mọi khoá khác. Không chép gói
   đè lên bản sống. Giá trị: như ở gói cạnh tệp này.
8. `chan-doan`: mục `ban-goi` phải «đủ». Ghi giờ xong bước 7 làm `TU` của mục 4 dưới.
9. Lượt ghim đầu tiên giao cho mini: ghim cùng commit ấy một lần trên Mac Studio và so kết quả (thử `MP7` của bản phạm vi).
10. Sửa luật 34 của đợt cho hai đường dùng mini không chạy chồng: từ lúc này bộ phát lịch giao lượt `ghim-lai` và
    `duong-nen` cho mini qua khe phụ của gói, còn luật 34 cho dãy tự chạy việc nặng trên mini bằng tay, ngoài khoá ấy.

Khoá đầu áp ngay cũng không hại: gặp `main` đỏ thì lệnh gộp đi lối cũ như hôm nay, kèm một dòng lý do đếm được.

Đường đảo: xoá khoá khỏi bản sống (lõi 3.7.0 nhận cả khi vắng). Không dữ liệu nào đổi dạng.

Đợt macbook (MacBook Pro, gói `docs/plan/dot-macbook/`): bật cùng hai khoá `gop_khong_chay_lai_ci` và
`ghim_lai_chi_dau_hang_gop`, không `may_phu` (mini là máy chấm của đợt studio, quyết định 0073). Lý do: một máy gộp nhanh
còn máy kia vẫn gộp `main` vào rồi chờ CI thì máy kia chịu thêm lần `main` dời; và sổ của đợt macbook nằm trên máy có
phiên đọc được, nên số trước và sau của nó đo được tại chỗ. Người áp: phiên giám sát đợt macbook, cùng bước 1–8 ở trên,
bỏ phần nói về mini và `may_phu`.

## 3. Thước trước

| Số                                                                   | Giá trị                                                                                 | Nguồn, ai đo                                                                                       |
| -------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Lượt ghim sau chữ ký, đợt studio 06–08/12                            | 13 lượt, 693 phút, năm hàng (`lich-su-muc-thue-phi` 5 lượt, 251 phút)                   | Hạt giống `docs/plans/2026-12-08-hat-giong-ghim-ngay-truoc-gop.md` của kho kit, đo trên Mac Studio |
| Phần phút chạy lại do `main` dời, đợt studio                         | 46 % (922 / 2 000 phút)                                                                 | Quyết định 0073, chẩn đoán S4 ngày 08/12                                                           |
| PR gộp khi sáu ô bắt buộc xanh và chỉ ô không bắt buộc đỏ            | 13 / 212 PR từ 10/11 (2 · 1 · 6 · 4 qua bốn cửa sổ), cả 13 ở họ `e2e-db`                | Bản phạm vi, mục 2c                                                                                |
| Đợt macbook 07–10/12: lượt ghim                                      | 6 lượt, 332 phút, năm hàng; 3 lượt sau chữ ký, 100 phút                                 | Đoạn đọc ở mục 4 trên MacBook Pro, `TU=2026-12-07`                                                 |
| Đợt macbook: lối của lệnh gộp                                        | 18 lần gọi: 15 «nhánh đã chứa đỉnh», 1 «khoá tắt» (#244), 1 chờ CI, 1 chặn vì PR nháp   | Như trên                                                                                           |
| Đợt macbook: lượt ghim cuối của hàng bị một lần gộp ngoài đợt làm cũ | 1 (`loi-dua-ban-noi-dung-loi-goc`, #250 gộp chen giữa)                                  | Như trên                                                                                           |
| Hồ sơ có phép đo phủ cả kho trên `main`                              | 1 (`nang-kit-3-7-0`, khai `vung_toan_kho`), 0 lượt ghim ở đợt macbook                   | Như trên. Số «khoảng 65 phút mỗi lần» là của issue 114 kho kit, chưa đo lại                        |
| Lượt ghim đầu hàng bị máy kia làm cũ, đợt studio                     | Chưa có: trước khi bật không có «đầu hàng». Ca gần nhất: #208 ghim năm lần trong 18 giờ | Bản phạm vi, mục 2b                                                                                |

## 4. Thước sau: đọc khi một đợt có khoá chạy xong

Mỗi máy có sổ riêng: `~/.claude/dieu-phoi/may/do-lan.jsonl` (lượt nặng) và `<thư mục đợt>/su-kien.jsonl`. Số của đợt
studio vì vậy chỉ đọc được trên Mac Studio, do phiên giám sát đợt studio đọc; số của đợt macbook đọc trên MacBook Pro.
Đoạn dưới chỉ đọc; chạy từ checkout chính đã `git fetch origin`:

```bash
DOT=<gốc kho>/.acceptance-runs/dieu-phoi-studio TU=<giờ xong bước 7 của mục 2, UTC ISO> GOC=<gốc kho> python3 -I - <<'PY'
import json, os, subprocess, collections
from datetime import datetime
from pathlib import Path

DOT = Path(os.environ["DOT"])  # thư mục đợt, vd <gốc kho>/.acceptance-runs/dieu-phoi-studio
TU = os.environ["TU"]  # giờ bật khoá, ISO UTC, vd 2026-12-11T02:00
DEN = os.environ.get("DEN", "9999")  # giờ đóng đợt hay giờ đọc
GOC = os.environ.get("GOC", ".")  # gốc kho (checkout chính, đã fetch origin)
SO_MAY = Path(os.path.expanduser("~/.claude/dieu-phoi/may/do-lan.jsonl"))


def doc(p):
    out = []
    for l in open(p, encoding="utf8"):
        try:
            out.append(json.loads(l))
        except ValueError:
            pass
    return out


def t(s):
    return datetime.fromisoformat(s.replace("Z", "+00:00"))


def git(*a):
    return subprocess.run(["git", "-C", GOC, *a], capture_output=True, text=True).stdout


trong = lambda s: s and TU <= s < DEN
ev = [e for e in doc(DOT / "su-kien.jsonl") if trong(e.get("luc", ""))]
kho = os.path.realpath(GOC)
lan = [r for r in doc(SO_MAY) if os.path.realpath(r.get("kho", "")) == kho and trong(r.get("cap_luc", ""))]
ghim = [r for r in lan if r.get("loai") == "ghim-lai" and r.get("xong_luc")]
phut = lambda r: round((t(r["xong_luc"]) - t(r["cap_luc"])).total_seconds() / 60)

# (a) Lối gộp của lệnh gop, và lý do mỗi lần lối nhanh bị trả về lối cũ
gop = [e for e in ev if e.get("loai") == "gop"]
print("(a) lối gộp:", dict(collections.Counter(e.get("duong") for e in gop)))
for e in gop:
    if e.get("duong") == "cu":
        ly = e.get("ly_do", "")
        loai = "khoá tắt" if "khoá gop_khong_chay_lai_ci tắt" in ly else "trùng tệp" if ly.startswith("trùng") else "main đỏ" if "CI nhánh chính đỏ" in ly else "khác"
        print(f"    cu · {loai} · #{e.get('pr')} · {ly[:140]}")

# (b) Lượt ghim sau chữ ký Cổng Bằng chứng, mỗi hàng
def gio_ky(slug):
    s = git("log", "--all", "--format=%cI", f"--grep=Gate 2 signoff: {slug}", "-n", "1").strip()
    return s or None


theo = collections.defaultdict(list)
for r in ghim:
    theo[r["slug"]].append(r)
print("(b) ghim lại sau ký:")
tong_l = tong_p = 0
for slug, rs in sorted(theo.items()):
    ky = gio_ky(slug)
    sau = [r for r in rs if ky and t(r["cap_luc"]) > t(ky)]
    tong_l += len(sau)
    tong_p += sum(phut(r) for r in sau)
    print(f"    {slug}: {len(sau)} lượt sau ký ({' · '.join(str(phut(r)) for r in sau)} phút); {len(rs)} lượt tất cả; ký {ky or 'chưa thấy'}")
print(f"    cộng: {tong_l} lượt, {tong_p} phút")

# (c) Phút ghim lại theo khe (chính / phụ) — trường khe, may chỉ có khi đợt khai may_phu
kh = collections.Counter()
for r in ghim:
    kh[r.get("khe", "chinh")] += phut(r)
print("(c) phút ghim theo khe:", dict(kh), "· máy phụ:", dict(collections.Counter(e["loai"] for e in ev if e.get("loai", "").startswith("may-phu"))))

# (d) Lượt ghim đầu hàng bị làm cũ: giữa lúc lượt ghim cuối của hàng bắt đầu và lúc hàng gộp, nhánh chính nhận
#     một commit gộp mà đợt này không gộp (máy kia, hay gộp ngoài đợt)
pr_dot = {e.get("pr") for e in gop if e.get("da_gop")}
print("(d) ghim đầu hàng bị làm cũ:")
cu_n = 0
for e in gop:
    if not e.get("da_gop") or not e.get("hang"):
        continue
    rs = [r for r in theo.get(e["hang"], []) if r["cap_luc"] < e["luc"]]
    if not rs:
        continue
    bat = max(rs, key=lambda r: r["cap_luc"])["cap_luc"]
    lan_gop = git("log", "origin/main", "--first-parent", "--merges", f"--since={bat}", f"--until={e['luc']}", "--format=%H %s").splitlines()
    la = [l for l in lan_gop if not any(f"pull request #{n} " in l for n in pr_dot)]
    if la:
        cu_n += 1
        print(f"    {e['hang']} (#{e.get('pr')}): {len(la)} lần gộp chen giữa — {'; '.join(x[41:100] for x in la[:3])}")
print(f"    cộng: {cu_n}")

# (e) Hồ sơ có phép đo phủ cả kho: lượt ghim lại của chúng (thước của PK1)
phu = {Path(p).parent.name for p in git("grep", "-l", "vung_toan_kho", "origin/main", "--", "_acceptance/*/evals.yaml").split() for p in [p.split(":", 1)[-1]]}
print("(e) hồ sơ phủ cả kho:", {s: len(theo.get(s, [])) for s in sorted(phu)})
PY
```

| Dòng in | Số sau                                                                                                         | Kỳ vọng                                                               |
| ------- | -------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| (a)     | Số lần gộp theo lối: `khong-trung` (gộp ngay), `moi-nhat`, `cu` kèm lý do (`khoá tắt`, `trùng tệp`, `main đỏ`) | `khoá tắt` = 0. `main đỏ` còn khác 0 thì mục 1 chưa xong              |
| (b)     | Lượt ghim sau ký mỗi hàng, phút từng lượt                                                                      | ≤ 1 mỗi hàng; cận trên phần tiết kiệm của đợt studio là 382 phút      |
| (c)     | Phút ghim theo khe `chinh` và `phu`, sự kiện `may-phu-*`                                                       | Phút ở khe chính về gần 0 khi mini sống; `may-phu-hong` đếm được      |
| (d)     | Hàng có lượt ghim cuối bị một lần gộp không thuộc đợt chen giữa                                                | Thước trước của `NM2` và ngưỡng của hàng một làn (bản phạm vi, mục 4) |
| (e)     | Lượt ghim của hồ sơ có phép đo phủ cả kho                                                                      | Ngưỡng mở lại `PK1`: một hồ sơ ấy còn ghim từ hai lần sau ký          |

Đoạn đọc đã chạy thử trên đợt macbook ngày 10/12 (số ở mục 3). Một lần gộp mà dãy hay giám sát bấm tay ngoài lệnh `gop`
(luật 38) không sinh sự kiện `gop`: dòng (a) không đếm nó, dòng (d) đếm nó như một lần gộp chen giữa.
