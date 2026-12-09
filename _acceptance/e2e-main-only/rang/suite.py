"""E5: every grading round on this machine still runs the whole browser suite. The kit's
feature_loop.suite_keys lists executors.script.e2e, that key runs `make e2e`, and the make target
e2e runs Playwright over the browser tests with no filter, and playwright.config.ts picks no
tests by the environment (so the suite here is the one CI ran).

  python3 suite.py [--config FILE] [--pwconfig FILE]
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

import yaml

sys.path.insert(0, str(Path(__file__).resolve().parent))
import lib  # noqa: E402


def make_target(name: str) -> tuple[str, str] | None:
    files = [lib.ROOT / "Makefile", *sorted((lib.ROOT / "mk").glob("*.mk"))]
    for f in files:
        lines = f.read_text().split("\n")
        for i, line in enumerate(lines):
            if re.match(rf"^{re.escape(name)}\s*:(?!=)", line):
                recipe = []
                for nxt in lines[i + 1 :]:
                    if nxt.startswith("\t"):
                        recipe.append(nxt.strip())
                    elif nxt.strip() == "" or nxt.startswith("#"):
                        if recipe:
                            break
                    else:
                        break
                return str(f.relative_to(lib.ROOT)), "\n".join(recipe)
    return None


def main(argv: list[str]) -> int:
    path = Path(argv[argv.index("--config") + 1]) if "--config" in argv else lib.ROOT / "_acceptance/config.yaml"
    cfg = yaml.safe_load(path.read_text())
    keys = (cfg.get("feature_loop") or {}).get("suite_keys") or []
    cmd = ((cfg.get("executors") or {}).get("script") or {}).get("e2e")
    print(f"suite: suite_keys {keys}; executors.script.e2e = {cmd!r}")
    problems = []
    if "executors.script.e2e" not in keys:
        problems.append("suite_keys khong con executors.script.e2e")
    if not cmd or not re.search(r"\bmake e2e\b", cmd):
        problems.append("executors.script.e2e khong chay make e2e")
    found = make_target("e2e")
    if not found:
        problems.append("khong thay dich make e2e")
    else:
        where, recipe = found
        print(f"suite: make e2e in {where}:\n  " + recipe.replace("\n", "\n  "))
        m = re.fullmatch(r"npm run (\S+)", recipe.strip())
        if m:
            script = (json.loads((lib.ROOT / "package.json").read_text()).get("scripts") or {}).get(m.group(1), "")
            print(f"suite: npm run {m.group(1)} = {script!r}")
            recipe = script
        if "playwright test" not in recipe:
            problems.append("dich make e2e khong chay playwright test")
        if re.search(r"--grep|--project|--shard|--last-failed|--only-changed", recipe):
            problems.append("dich make e2e loc bai")
    pw = Path(argv[argv.index("--pwconfig") + 1]) if "--pwconfig" in argv else lib.ROOT / "playwright.config.ts"
    pw_text = pw.read_text()
    # The suite this machine runs is the one CI ran only if the config picks no tests by the
    # environment: no grep, no ignore list, no shard, nothing read from CI.
    hits = [w for w in ("grep", "testIgnore", "shard", 'env["CI"]', "env.CI", "onlyChanged") if w in pw_text]
    print(f"suite: playwright.config.ts filters: {hits or 'none'}")
    if hits:
        problems.append(f"playwright.config.ts loc bai: {', '.join(hits)}")
    if problems:
        for p in problems:
            print(f"E5 HONG: {p}")
        return 1
    print("E5 ok: each grading round runs executors.script.e2e (make e2e: the whole Playwright suite, no filter)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
