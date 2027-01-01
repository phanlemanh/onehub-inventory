#!/usr/bin/env python3
"""The faults only a browser can show, one at a time in one copy of the checkout: each must turn its case red with its own
sentence. Exit 0 every fault red as said, 1 not, 2 a fault that no longer fits the code.

    python3 -I _acceptance/hop-hoi-mot-cach-tra-loi/rang/pha_trinh_duyet.py [--fit] <AC-11|AC-12> [part of a name]
"""
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from copy_of_repo import ROOT, copy_of_repo, edited, swap  # noqa: E402

SECOND = "src/components/candidate/second-press.ts"
OWN = "src/components/candidate/own-press.ts"
FOOT = "src/components/candidate/record-footer.ts"
REGIONS = "src/components/templates/notice-regions.tsx"
BANNER = "src/components/templates/screen-banner.tsx"
NOTIFY = "src/components/templates/notify.ts"
TWICE = ["playwright.config.ts", "tests/e2e/mot-khoi-mot-kieu.spec.ts"]
STAND = ["playwright.db.config.ts", "tests/e2e-db/hop-hoi.spec.ts"]
APART = "the page goes by the time of the press"
# A case that runs at one width only; the others are the phone's.
WIDE = {"two quick presses in a menu"}

FAULTS = [
    ("AC-11", "no rule", {SECOND: swap("  useEffect(listen, []);\n", "  useEffect(() => void listen, []);\n")}, TWICE,
     "sửa chủ nhà: neither", "the second press went through the question"),
    ("AC-11", "half a second", {OWN: swap("OWN_PRESS_MS = 600", "OWN_PRESS_MS = 500")}, TWICE, f"{APART}: 590", "the second press went through the question"),
    ("AC-11", "seven tenths of a second", {OWN: swap("OWN_PRESS_MS = 600", "OWN_PRESS_MS = 700")}, TWICE, f"{APART}: 610",
     "a press of its own on «Lưu» is lost"),
    ("AC-11", "any distance", {SECOND: swap("SAME_SPOT_PX = 24", "SAME_SPOT_PX = 4000")}, TWICE,
     "a press at once at another place", "a press of its own is lost"),
    ("AC-11", "every second press is on what was uncovered",
     {SECOND: swap("isSecond && last!.layer !== null && isGone(last!.layer)", "isSecond")}, TWICE,
     "two quick presses in a menu", "the second press in an open menu is lost"),
    ("AC-12", "where the plain notices stand", {REGIONS: lambda t: t.replace("standingBottom(\"", "noticeBottom(\"")}, STAND,
     "one, two, three", "covers the bottom bar"),
    ("AC-12", "over an open box", {REGIONS: swap("_&]:invisible", "_&]:visible")}, STAND, "an open box has none",
     "covers a button of the open box"),
    ("AC-12", "without the ×", {NOTIFY: swap("closeButton: true", "closeButton: false")}, STAND, "one, two, three",
     "no way to dismiss"),
    ("AC-12", "the banner scrolls away with its way back", {BANNER: swap('stays && "sticky top-12 z-10 bg-background"', '""')}, STAND,
     "the way back in the banner", "out of sight at the foot"),
    ("AC-12", "the banner over what the keyboard reaches", {BANNER: swap("    clear();\n    window", "    window")}, STAND,
     "the way back in the banner", "the focus is under the banner"),
]


def main() -> int:
    args = [a for a in sys.argv[1:] if a != "--fit"]
    asked = [f for f in FAULTS if f[0] == args[0] and (len(args) < 2 or args[1] in f[1])] if args else []
    if not asked:
        print(__doc__)
        return 2
    broken = [edited(f[2]) for f in asked]
    print(f"{len(asked)} faults fit the code", flush=True)
    if "--fit" in sys.argv:
        return 0
    good = 0
    with copy_of_repo({}, own_packages=True) as root:
        for (ac, name, _, (config, spec), cases, sentence), texts in zip(asked, broken):
            was = {}
            for path, text in texts.items():
                at = os.path.join(root, path)
                with open(at, encoding="utf-8") as f:
                    was[at] = f.read()
                with open(at, "w", encoding="utf-8") as f:
                    f.write(text)
            done = subprocess.run(
                ["npx", "playwright", "test", "-c", config, spec, f"--project={1440 if cases in WIDE else 360}", "--retries=0", "-g", cases],
                cwd=root, capture_output=True, text=True, env=dict(os.environ, NO_COLOR="1"),
            )
            for at, text in was.items():
                with open(at, "w", encoding="utf-8") as f:
                    f.write(text)
            out = re.sub(r"\x1b\[[0-9;]*m", "", done.stdout + done.stderr)
            count = re.search(r"^\s*(\d+) failed", out, re.M)
            # What the red cases say themselves: neither their names nor the source printed around the line that failed.
            ok = bool(count) and sentence in "\n".join(re.findall(r"^\s*\w*Error: .*", out, re.M))
            good += ok
            print(f"{'RED ' if ok else 'BAD '} | {ac} | {name} | {count[1] if count else 0} red | {sentence}", flush=True)
            if not ok:
                print(out[-2500:], flush=True)
    print(f"{good} of {len(asked)} faults red with their own sentence")
    return 0 if good == len(asked) else 1


if __name__ == "__main__":
    sys.exit(main())
