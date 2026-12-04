"""E8: every measure of this record is green on the real thing and red, with its pinned message, on
a copy broken from the real thing (the base's workflow from git, the live rulesets, the real config,
the real CI run). Fixtures are written to a temporary folder outside the repository.

  python3 two_way.py
"""

from __future__ import annotations

import json
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import lib  # noqa: E402

HERE = Path(__file__).resolve().parent
results: list[tuple[str, bool, str]] = []


def run(args: list[str]) -> tuple[int, str]:
    p = subprocess.run(["python3", *args], capture_output=True, text=True, cwd=HERE)
    return p.returncode, p.stdout + p.stderr


def case(name: str, args: list[str], want_code: int, want_text: str) -> None:
    code, out = run(args)
    ok = code == want_code and want_text in out
    results.append((name, ok, "" if ok else f"exit {code}, want {want_code} and {want_text!r}; got:\n{out}"))


def main() -> int:
    head = lib.WORKFLOW.read_text()
    base = lib.base_workflow()
    tmp = Path(tempfile.mkdtemp(prefix="e2e-main-only-"))

    def put(name: str, text: str, src: str | None = None) -> str:
        # A broken copy that equals its source would test nothing: stop instead of passing.
        if src is not None and text == src:
            raise SystemExit(f"two-way: fixture {name} is not broken (replacement matched nothing)")
        p = tmp / name
        p.write_text(text)
        return str(p)

    head_if = "    if: github.event_name == 'push'\n"
    base_if = "    if: github.event_name != 'pull_request' || !github.event.pull_request.draft\n"
    assert head.count(head_if) == 1, "HEAD e2e if line not found once"
    # The base's workflow, as the base wrote it: e2e runs on a ready pull request.
    w_base = put("ci-base.yml", base)
    # HEAD's e2e `if` with the base's check needs: the summary would go red on every pull request.
    w_mixed = put("ci-mixed.yml", head.replace("    needs: [quick]\n", "    needs: [quick, e2e]\n", 1), head)
    # e2e on every event, as before draft handling existed.
    w_always = put("ci-always.yml", head.replace(head_if, "    if: always()\n"), head)
    # a push on any branch.
    w_anybranch = put("ci-anybranch.yml", head.replace("  push:\n    branches: [main]\n", "  push:\n", 1), head)
    # e2e-db changed by one key.
    w_db = put("ci-db.yml", head.replace("    timeout-minutes: 60\n", "    timeout-minutes: 61\n", 1), head)
    # check without always(): skipped behind a red quick, never red.
    w_noalways = put("ci-noalways.yml", head.replace("  check:\n    needs: [quick]\n    if: always()\n", "  check:\n    needs: [quick]\n", 1), head)

    case("E1 green on HEAD", ["sim.py", "e1"], 0, "E1 ok:")
    case("E1 red on the base", ["sim.py", "e1", "--workflow", w_base], 1, "E1 HONG: e2e chay tren pull_request (pr)")
    case("E1 red when e2e runs always", ["sim.py", "e1", "--workflow", w_always], 1, "E1 HONG: e2e chay tren pull_request (pr, pr-draft)")
    case("E1 red when push is any branch", ["sim.py", "e1", "--workflow", w_anybranch], 1, "E1 HONG: push chay tren nhanh None, khong chi main")
    case("E2 green on HEAD", ["sim.py", "e2"], 0, "E2 ok:")
    case("E2 red when check still waits for e2e", ["sim.py", "e2", "--workflow", w_mixed], 1, "E2 HONG: check do tren pr khi quick xanh: e2e: skipped")
    case("E2 red without always()", ["sim.py", "e2", "--workflow", w_noalways], 1, "E2 HONG: check khong mang if: always()")
    case("E3 green on HEAD", ["same.py"], 0, "E3 ok:")
    case("E3 red when e2e-db changes", ["same.py", "--workflow", w_db], 1, "E3 HONG: job e2e-db: khoa timeout-minutes doi")
    case("E3 red on the mixed file", ["same.py", "--workflow", w_mixed], 1, "E3 HONG: so dong ma doi khac 2/2 (1/1)")

    code, out = run(["rules.py"])
    results.append(("E4 green live", code == 0 and "E4 ok:" in out, out if code else ""))
    # The live rulesets, one of them requiring e2e again.
    sets = []
    for line in subprocess.run(["gh", "api", "repos/phanlemanh/onehub-inventory/rulesets", "--jq", ".[].id"], capture_output=True, text=True).stdout.split():
        sets.append(json.loads(subprocess.run(["gh", "api", f"repos/phanlemanh/onehub-inventory/rulesets/{line}"], capture_output=True, text=True).stdout))
    bad = json.loads(json.dumps(sets))
    for s in bad:
        if s["name"] == "main":
            for r in s["rules"]:
                if r["type"] == "required_status_checks":
                    r["parameters"]["required_status_checks"].append({"context": "e2e"})
    case("E4 red when main requires e2e", ["rules.py", "--from", put("rules-e2e.json", json.dumps(bad), json.dumps(sets))], 1, "E4 HONG: ruleset main con bat e2e")
    case("E4 green on the live copy", ["rules.py", "--from", put("rules-live.json", json.dumps(sets))], 0, "E4 ok:")

    cfg = (lib.ROOT / "_acceptance/config.yaml").read_text()
    case("E5 green on HEAD", ["suite.py"], 0, "E5 ok:")
    case("E5 red without the e2e suite key", ["suite.py", "--config", put("config-no-e2e.yaml", cfg.replace("    - executors.script.e2e\n", "", 1), cfg)], 1, "E5 HONG: suite_keys khong con executors.script.e2e")

    pw = (lib.ROOT / "playwright.config.ts").read_text()
    case("E5 red when the config skips tests on CI", ["suite.py", "--pwconfig", put("pw-ci.ts", pw.replace("  projects:", "  grepInvert: process.env.CI ? /@slow/ : undefined,\n  projects:", 1), pw)], 1, "E5 HONG: playwright.config.ts loc bai: grep, env.CI")

    run_data = None
    sha = lib.git("rev-parse", "HEAD").strip()
    sys.path.insert(0, str(HERE))
    import ci_run  # noqa: E402

    # Wait for the finished run, as E7 does: a fixture taken while quick still runs has no e2e job to break.
    run_data = ci_run.fetch_done(sha, 25)
    if run_data:
        live = put("run-live.json", json.dumps(run_data))
        broken = json.loads(json.dumps(run_data))
        for j in broken["jobs"]:
            if j["name"] == "e2e":
                j["conclusion"] = "success"
        case("E7 green on the live run", ["ci_run.py", "--from", live], 0, "E7 ok:")
        case("E7 red when e2e ran on the PR", ["ci_run.py", "--from", put("run-e2e.json", json.dumps(broken), json.dumps(run_data))], 1, "E7 HONG: job e2e ket thuc success, can skipped")
    else:
        results.append(("E7 fixtures from the live run", False, f"no finished CI run for {sha[:8]} after 25 minutes"))

    failed = [r for r in results if not r[1]]
    for name, ok, why in results:
        print(f"{'ok  ' if ok else 'FAIL'} {name}" + (f"\n{why}" if why else ""))
    print(f"two-way: {len(results) - len(failed)}/{len(results)} cases as expected")
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
