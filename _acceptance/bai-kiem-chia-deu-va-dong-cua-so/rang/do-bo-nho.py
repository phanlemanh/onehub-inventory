# One line every few seconds while <root pid> lives: memory of the run's own process tree by group, resident (rss) and
# physical footprint (top MEM: compressed and swapped pages count too), and what the machine has left.
# Usage: do2.py <root pid> <out.tsv>
import os, re, subprocess, sys, time

root, out = int(sys.argv[1]), open(sys.argv[2], "w")
COT = ["trinh_duyet", "next", "playwright"]
out.write("\t".join(["luc", "giay"] + [f"{c}_{k}" for c in COT for k in ("that", "rss", "n")] + ["trong_%", "swap_mb"]) + "\n")


def doc(*lenh):
    return subprocess.run(lenh, capture_output=True, text=True).stdout


t0 = time.time()
while True:
    try:
        os.kill(root, 0)
    except OSError:
        break
    ps = [p for p in (l.split(None, 3) for l in doc("ps", "-axo", "pid=,ppid=,rss=,command=").splitlines()) if len(p) > 3]
    info = {int(p[0]): (int(p[2]) / 1024, p[3]) for p in ps}
    con = {}
    for p in ps:
        con.setdefault(int(p[1]), []).append(int(p[0]))
    that = {}
    for l in doc("top", "-l", "1", "-stats", "pid,mem").splitlines():
        m = re.match(r"\s*(\d+)\*?\s+(\d+)([BKMG])", l)
        if m:
            that[int(m[1])] = float(m[2]) * {"B": 0, "K": 1 / 1024, "M": 1, "G": 1024}[m[3]]
    g, thay = {c: [0, 0, 0] for c in COT}, set()

    def di(pid, nhom):
        if pid in thay:
            return
        thay.add(pid)
        c = info.get(pid, (0, ""))[1]
        if "headless" in c:
            nhom = "trinh_duyet"
        elif "next" in c and ("dev" in c or "dist" in c or "next-server" in c):
            nhom = "next"
        a = g[nhom]
        a[0] += that.get(pid, 0)
        a[1] += info.get(pid, (0, ""))[0]
        a[2] += 1
        for x in con.get(pid, []):
            di(x, nhom)

    di(root, "playwright")
    trong = re.search(r"percentage: (\d+)", doc("memory_pressure"))
    swap = re.search(r"used = ([\d.]+)M", doc("sysctl", "-n", "vm.swapusage"))
    so = [f"{v:.0f}" for c in COT for v in g[c]]
    out.write("\t".join([time.strftime("%T"), f"{time.time() - t0:.0f}", *so, trong[1] if trong else "", swap[1] if swap else ""]) + "\n")
    out.flush()
    time.sleep(3)
