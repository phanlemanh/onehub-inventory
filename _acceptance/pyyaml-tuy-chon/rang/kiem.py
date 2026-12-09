"""Measures of the round pyyaml-tuy-chon. One subcommand per eval: E1 .. E9.

Each measure runs both directions on the same fixture: the thing as it is now must pass, and the
same check against the reader of the base commit (BASE, before the round) or a broken copy must
fail with a pinned message. Paths are derived from this file, never hard-coded.
"""

from __future__ import annotations

import importlib.util
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
SLUG = "pyyaml-tuy-chon"
BASE = "47e7d1d6"  # main before the round: the reader without the fix, the tests with `import yaml`
RUNS = ROOT / ".acceptance-runs" / SLUG
TESTS = ["tests/nhap-excel-ontology.test.ts", "tests/db/nhap-excel.db.test.ts", "tests/design-check.test.ts"]


def fail(msg: str) -> None:
    print(msg)
    sys.exit(1)


def git(*args: str) -> str:
    return subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True, check=True).stdout


def tools_copy(base: bool) -> Path:
    """A copy of tools/ in a temp dir; with base=True its repo_ontology.py is the one of BASE."""
    d = Path(tempfile.mkdtemp(prefix=f"{SLUG}-tools-"))
    shutil.copytree(ROOT / "tools", d / "tools", ignore=shutil.ignore_patterns("__pycache__", "node_modules"))
    if base:
        (d / "tools" / "repo_ontology.py").write_text(git("show", f"{BASE}:tools/repo_ontology.py"), encoding="utf-8")
    return d / "tools"


def parse_without_pyyaml(tools: Path, text: str) -> subprocess.CompletedProcess:
    code = "import json,sys;sys.path.insert(0,sys.argv[1]);from repo_ontology import parse_yaml;print(json.dumps(parse_yaml(sys.argv[2])))"
    return subprocess.run([sys.executable, "-S", "-c", code, str(tools), text], capture_output=True, text=True)


def e1() -> None:
    text = "{ a: 1, b, c }"
    now = parse_without_pyyaml(ROOT / "tools", text)
    if now.returncode != 0 or json.loads(now.stdout) != {"a": 1, "b": None, "c": None}:
        fail(f"AC-1 HONG: HEAD reads {text!r} as {now.stdout.strip() or now.stderr.strip()[-200:]}")
    old = parse_without_pyyaml(tools_copy(base=True), text)
    if old.returncode == 0 or "bad flow map" not in old.stderr:
        fail(f"AC-1 HONG: the base reader did not fail with 'bad flow map' (exit {old.returncode})")
    print(f"AC-1 ok: HEAD {now.stdout.strip()}; base reader fails with 'bad flow map'")


def run_design_check(tools: Path, ledger_root: Path) -> subprocess.CompletedProcess:
    return subprocess.run(
        [sys.executable, "-S", str(tools / "design_check.py"), "--root", str(ledger_root)],
        capture_output=True, text=True,
    )


def e2() -> None:
    root = Path(tempfile.mkdtemp(prefix=f"{SLUG}-ledger-"))
    (root / "design").mkdir()
    (root / "design" / "decisions.yaml").write_text(
        "decisions:\n  - { id: a, layer: x, kind: closed, source: index, server, ui }\n", encoding="utf-8"
    )
    now = run_design_check(ROOT / "tools", root)
    if now.returncode != 1 or "unknown key 'server'" not in now.stdout or now.stderr:
        fail(f"AC-2 HONG: HEAD exit {now.returncode}, stdout {now.stdout.strip()!r}, stderr {now.stderr.strip()[-200:]!r}")
    old = run_design_check(tools_copy(base=True), root)
    if "unknown key" in old.stdout or "bad flow map" not in old.stderr:
        fail(f"AC-2 HONG: the base reader did not die on 'bad flow map' (stdout {old.stdout.strip()!r})")
    print("AC-2 ok: HEAD exit 1 with \"unknown key 'server'\" and empty stderr; base reader dies with 'bad flow map'")


def load(path: Path, name: str):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def compare(new, old) -> tuple[int, int, list[str]]:
    same, base_fails, changed = 0, 0, []
    for f in git("ls-files", "*.yaml", "*.yml").split():
        text = (ROOT / f).read_text(encoding="utf-8")
        try:
            a = json.dumps(old.parse_yaml(text), sort_keys=True, default=str)
        except Exception:
            base_fails += 1
            continue
        try:
            b = json.dumps(new.parse_yaml(text), sort_keys=True, default=str)
        except Exception as exc:
            changed.append(f"{f} (HEAD raises {type(exc).__name__})")
            continue
        if a == b:
            same += 1
        else:
            changed.append(f)
    return same, base_fails, changed


def e3() -> None:
    if "yaml" in sys.modules or importlib.util.find_spec("yaml"):
        fail("AC-3 HONG: run me with python3 -S: PyYAML is importable, so the fallback reader would not be measured")
    new = load(ROOT / "tools" / "repo_ontology.py", "ro_new")
    old = load(tools_copy(base=True) / "repo_ontology.py", "ro_old")
    same, base_fails, changed = compare(new, old)
    if changed or same == 0:
        fail(f"AC-3 HONG: {len(changed)} file(s) read differently: {changed[:5]}")
    broken = load(ROOT / "tools" / "repo_ontology.py", "ro_broken")
    broken._scalar = lambda s: s.strip()  # every scalar a string: a reader that changed meaning
    _, _, changed_broken = compare(broken, old)
    if not changed_broken:
        fail("AC-3 HONG: a reader that reads every scalar as a string was not caught")
    print(f"AC-3 ok: {same} files read the same as the base reader, {base_fails} the base reader cannot read; "
          f"a broken copy differs on {len(changed_broken)} files")


PYYAML_USE = re.compile(
    r"\bimport\s+(?:[\w.]+\s*,\s*)*yaml\b|\bfrom\s+yaml\b"
    r"|\byaml\.(?:safe_load|load|safe_load_all|load_all|full_load|unsafe_load|dump|safe_dump|dump_all|safe_dump_all)\s*\("
)


def pyyaml_users(text_by_file: dict[str, str]) -> list[str]:
    """Files that import PyYAML anywhere in an import list, `from yaml`, or call a PyYAML load/dump function."""
    return sorted(f for f, t in text_by_file.items() if PYYAML_USE.search(t))


def e4() -> None:
    files = [f for f in git("ls-files", "tests").split() if f.endswith((".ts", ".tsx", ".py", ".mjs"))]
    now = pyyaml_users({f: (ROOT / f).read_text(encoding="utf-8") for f in files})
    if now:
        fail(f"AC-4 HONG: tests that still need PyYAML: {now}")
    base_files = [f for f in git("ls-tree", "-r", "--name-only", BASE, "tests").split() if f.endswith((".ts", ".tsx", ".py", ".mjs"))]
    base = pyyaml_users({f: git("show", f"{BASE}:{f}") for f in base_files})
    if set(base) != {"tests/nhap-excel-ontology.test.ts", "tests/db/nhap-excel.db.test.ts"}:
        fail(f"AC-4 HONG: the scan at the base found {base}, expected the two import tests")
    planted = {"x.ts": 'execFileSync("python3", ["-c", "import json,sys,yaml; print(yaml.load(open(sys.argv[1])))"])'}
    if pyyaml_users(planted) != ["x.ts"]:
        fail("AC-4 HONG: a planted `import json,sys,yaml; yaml.load(` was not caught")
    print(f"AC-4 ok: {len(files)} test files, none imports PyYAML; at the base the scan finds {base}; a planted yaml.load is caught")


def removed_assertions(before: str, after: str) -> list[str]:
    import difflib
    gone = []
    for line in difflib.unified_diff(before.splitlines(), after.splitlines(), lineterm="", n=0):
        if line.startswith("-") and not line.startswith("---") and any(k in line for k in ("expect(", "it(", "toBe", "toEqual", "toContain")):
            gone.append(line.strip())
    return gone


def e5() -> None:
    gone = {f: removed_assertions(git("show", f"{BASE}:{f}"), (ROOT / f).read_text(encoding="utf-8")) for f in TESTS}
    gone = {f: g for f, g in gone.items() if g}
    if gone:
        fail(f"AC-5 HONG: assertions removed or changed: {gone}")
    after = (ROOT / TESTS[2]).read_text(encoding="utf-8")
    weakened = after.replace('expect(result.stdout).toContain("unknown key");', "", 1)
    if not removed_assertions(after, weakened):
        fail("AC-5 HONG: removing an expect line from a copy was not caught")
    print(f"AC-5 ok: no assertion removed or changed in {len(TESTS)} test files since {BASE}; a copy with one expect removed is caught")


def venv_without_pyyaml() -> Path:
    venv = RUNS / "khong-pyyaml"
    if not (venv / "bin" / "python3").exists():
        RUNS.mkdir(parents=True, exist_ok=True)
        subprocess.run([sys.executable, "-m", "venv", str(venv)], check=True)
    probe = subprocess.run([str(venv / "bin" / "python3"), "-c", "import yaml"], capture_output=True, text=True)
    if probe.returncode == 0 or "No module named 'yaml'" not in probe.stderr:
        fail("HONG: the venv python3 can import yaml, so this run would not measure a machine without PyYAML")
    return venv / "bin"


def env_without_pyyaml(tag: str) -> tuple[dict[str, str], Path]:
    """PATH with a python3 shim first: it runs the venv python3 (no PyYAML) and counts its calls in a log."""
    venv_bin = venv_without_pyyaml()
    shim = RUNS / f"shim-{tag}"
    shim.mkdir(parents=True, exist_ok=True)
    log = shim / "calls.log"
    log.write_text("", encoding="utf-8")
    script = f'#!/bin/sh\necho x >> "{log}"\nexec "{venv_bin}/python3" "$@"\n'
    for name in ("python3", "python"):
        (shim / name).write_text(script, encoding="utf-8")
        (shim / name).chmod(0o755)
    env = dict(os.environ)
    env["PATH"] = f"{shim}{os.pathsep}{env['PATH']}"
    return env, log


def calls(log: Path) -> int:
    return len(log.read_text(encoding="utf-8").splitlines())


def e6() -> None:
    env, log = env_without_pyyaml("e6")
    run = subprocess.run(
        ["npx", "vitest", "run", TESTS[0], TESTS[2], "--coverage.enabled=false"],
        cwd=ROOT, env=env, capture_output=True, text=True,
    )
    tail = "\n".join(run.stdout.splitlines()[-6:])
    if run.returncode != 0:
        fail(f"AC-6 HONG: vitest without PyYAML exit {run.returncode}\n{tail}")
    if calls(log) == 0:
        fail("AC-6 HONG: the python3 without PyYAML was never called, so the run measured another python")
    print(f"AC-6 ok: python3 on PATH cannot import yaml and was called {calls(log)} times; vitest {TESTS[0]} {TESTS[2]} exit 0\n{tail}")


def e7() -> None:
    env, log = env_without_pyyaml("e7")
    run = subprocess.run(["make", "check"], cwd=ROOT, env=env, capture_output=True, text=True)
    tail = "\n".join((run.stdout + run.stderr).splitlines()[-4:])
    if run.returncode != 0:
        fail(f"AC-7 HONG: make check without PyYAML exit {run.returncode}\n{tail}")
    if calls(log) == 0:
        fail("AC-7 HONG: the python3 without PyYAML was never called, so the run measured another python")
    print(f"AC-7 ok: python3 on PATH cannot import yaml and was called {calls(log)} times; make check exit 0\n{tail}")


def files_read_by_import_tests() -> list[str]:
    """The YAML files the two import tests read, taken from their source, not typed here."""
    a = (ROOT / TESTS[0]).read_text(encoding="utf-8")
    b = (ROOT / TESTS[1]).read_text(encoding="utf-8")
    files = set(re.findall(r'yamlOf\("([^"]+\.yaml)"\)', a))
    for parts in re.findall(r'"\.\.",\s*"\.\.",\s*((?:"[^"]+",\s*)*"[^"]+\.yaml")', b):
        files.add("/".join(re.findall(r'"([^"]+)"', parts)))
    return sorted(files)


def fallback_json(tools: Path, path: Path) -> str:
    code = "import json,sys;from pathlib import Path;sys.path.insert(0,sys.argv[1]);from repo_ontology import load_yaml_file;print(json.dumps(load_yaml_file(Path(sys.argv[2])),sort_keys=True))"
    run = subprocess.run([sys.executable, "-S", "-c", code, str(tools), str(path)], capture_output=True, text=True)
    return run.stdout.strip() if run.returncode == 0 else f"ERROR {run.stderr.strip()[-200:]}"


def e8() -> None:
    try:
        import yaml  # noqa: PLC0415 - this measure needs PyYAML as the reference
    except ImportError:
        fail("AC-8 HONG: run me with a python3 that has PyYAML: it is the reference")
    files = files_read_by_import_tests()
    if len(files) < 4:
        fail(f"AC-8 HONG: found only {files} in the import tests")
    differ = [f for f in files if fallback_json(ROOT / "tools", ROOT / f) != json.dumps(yaml.safe_load((ROOT / f).read_text(encoding="utf-8")), sort_keys=True)]
    if differ:
        fail(f"AC-8 HONG: the fallback reader differs from PyYAML on {differ}")
    broken = tools_copy(base=False)
    src = (broken / "repo_ontology.py").read_text(encoding="utf-8")
    (broken / "repo_ontology.py").write_text(src.replace("def _scalar(s: str) -> Any:\n", "def _scalar(s: str) -> Any:\n    return s.strip()\n", 1), encoding="utf-8")
    caught = [f for f in files if fallback_json(broken, ROOT / f) != json.dumps(yaml.safe_load((ROOT / f).read_text(encoding="utf-8")), sort_keys=True)]
    if not caught:
        fail("AC-8 HONG: a broken copy of the reader was not caught")
    print(f"AC-8 ok: on {files} the fallback reader under python3 -S equals PyYAML {yaml.__version__}; a broken copy differs on {len(caught)}")


ROUND1 = "7a98643b"  # the reader the first scoring round passed: it split a quoted key at a comma
FLOW_KEYS = ["a", "'a'", '"a"', "'a,b'", '"a,b"', "'a}b'", '"a}b"', "'a:b'", '"a:b"', "'a{b'", "'a]b'", "'a#b'", "'it''s'", '"q\\"x"', "'a, b: c'"]
FLOW_TAILS = ["", ": 1", ": 'v,w'", ": { x: 1 }", ": [1, 2]"]


def flow_key_shapes() -> list[tuple[str, str]]:
    """(key, flow map) for every key shape x what follows the key x where the entry stands, built rather than typed."""
    shapes = []
    for key in FLOW_KEYS:
        for tail in FLOW_TAILS:
            entry = key + tail
            shapes += [(key, "{ " + entry + ", z: 2 }"), (key, "{ z: 2, " + entry + " }"), (key, "{ " + entry + " }")]
    return shapes


def tools_at(commit: str) -> Path:
    tools = tools_copy(base=False)
    (tools / "repo_ontology.py").write_text(git("show", f"{commit}:tools/repo_ontology.py"), encoding="utf-8")
    return tools


def fallback_reads(tools: Path, shapes: list[str]) -> list[str]:
    """What the fallback reader under python3 -S makes of each shape: sorted JSON, or ERROR."""
    code = (
        "import json,sys;sys.path.insert(0,sys.argv[1]);from repo_ontology import parse_yaml\n"
        "for s in json.loads(sys.stdin.read()):\n"
        "    try: print(json.dumps(parse_yaml('x: '+s)['x'],sort_keys=True))\n"
        "    except Exception: print('ERROR')"
    )
    run = subprocess.run([sys.executable, "-S", "-c", code, str(tools)], input=json.dumps(shapes), capture_output=True, text=True)
    out = run.stdout.splitlines()
    if run.returncode != 0 or len(out) != len(shapes):
        fail(f"AC-9 HONG: the fallback reader in {tools} did not answer every shape: {run.stderr.strip()[-200:]}")
    return out


def e9() -> None:
    try:
        import yaml  # noqa: PLC0415 - this measure needs PyYAML as the reference
    except ImportError:
        fail("AC-9 HONG: run me with a python3 that has PyYAML: it is the reference")
    keyed = flow_key_shapes()
    shapes = [s for _, s in keyed]
    ref = [json.dumps(yaml.safe_load("x: " + s)["x"], sort_keys=True) for s in shapes]

    def differ(tools: Path) -> list[str]:
        return [s for s, r, f in zip(shapes, ref, fallback_reads(tools, shapes)) if r != f]

    now = differ(ROOT / "tools")
    if now:
        fail(f"AC-9 HONG: {len(now)} of {len(shapes)} key shapes read differently from PyYAML, e.g. {now[:3]}")
    round1 = fallback_reads(tools_at(ROUND1), shapes)
    silent = [s for (key, s), r, f in zip(keyed, ref, round1) if key[0] in "'\"" and "," in key and f not in (r, "ERROR")]
    if not silent:
        fail(f"AC-9 HONG: the reader of {ROUND1} did not silently misread a quoted key with a comma")
    broken = tools_copy(base=False)
    src = (broken / "repo_ontology.py").read_text(encoding="utf-8")
    mutated = src.replace("""return s[1:-1].replace("''", "'")""", "return s[1:-1]", 1)
    if mutated == src:
        fail("AC-9 HONG: could not build the broken copy (the single-quote unescape is gone)")
    (broken / "repo_ontology.py").write_text(mutated, encoding="utf-8")
    caught = differ(broken)
    if not caught:
        fail("AC-9 HONG: a broken copy of the reader was not caught")
    print(
        f"AC-9 ok: {len(shapes)} flow-map key shapes read under python3 -S equal PyYAML {yaml.__version__}; "
        f"the reader of {ROUND1} silently misreads {len(silent)} quoted keys with a comma; a broken copy differs on {len(caught)}"
    )


if __name__ == "__main__":
    measures = {"E1": e1, "E2": e2, "E3": e3, "E4": e4, "E5": e5, "E6": e6, "E7": e7, "E8": e8, "E9": e9}
    if len(sys.argv) != 2 or sys.argv[1] not in measures:
        fail(f"usage: kiem.py {'|'.join(measures)}")
    measures[sys.argv[1]]()
