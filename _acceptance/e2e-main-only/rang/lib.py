"""Shared helpers of the e2e-main-only measures: read a workflow, evaluate a job's `if`, decide which
jobs of a run start for one event, and feed the summary job's `needs` to the repository's own
tools/ci_verdict.py. Paths come from this file's place, never from a fixed root."""

from __future__ import annotations

import json
import os
import re
import subprocess
from pathlib import Path

import yaml

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
WORKFLOW = ROOT / ".github/workflows/ci.yml"

# The events the measures walk: a pull request ready for review, a draft, and a push to main.
EVENTS = {
    "pr": {"event_name": "pull_request", "ref": "refs/pull/156/merge", "draft": False},
    "pr-draft": {"event_name": "pull_request", "ref": "refs/pull/156/merge", "draft": True},
    "push-main": {"event_name": "push", "ref": "refs/heads/main", "draft": None},
}


def load(text: str) -> dict:
    doc = yaml.safe_load(text)
    if not isinstance(doc, dict) or "jobs" not in doc:
        raise SystemExit("workflow has no jobs")
    # PyYAML reads the bare key `on` as the boolean True.
    if "on" not in doc and True in doc:
        doc["on"] = doc.pop(True)
    return doc


def git(*args: str) -> str:
    return subprocess.run(["git", *args], cwd=ROOT, check=True, capture_output=True, text=True).stdout


def base_ref() -> str:
    return git("merge-base", "origin/main", "HEAD").strip()


def base_workflow() -> str:
    return git("show", f"{base_ref()}:.github/workflows/ci.yml")


# --- a small evaluator for the expressions this workflow uses ---------------------------------

TOKEN = re.compile(r"\s*(\|\||&&|==|!=|!|\(|\)|'[^']*'|[A-Za-z_][A-Za-z0-9_.\-]*)")


def tokens(expr: str) -> list[str]:
    out, pos = [], 0
    expr = expr.strip()
    if expr.startswith("${{") and expr.endswith("}}"):
        expr = expr[3:-2]
    while pos < len(expr):
        m = TOKEN.match(expr, pos)
        if not m:
            if expr[pos:].strip() == "":
                break
            raise SystemExit(f"cannot read expression at: {expr[pos:]!r}")
        out.append(m.group(1))
        pos = m.end()
    return out


def evaluate(expr: str, ctx: dict) -> tuple[object, bool]:
    """(value, uses_status_function). Unknown names stop the measure instead of reading as empty."""
    toks = tokens(expr)
    i = 0
    status = False

    def peek():
        return toks[i] if i < len(toks) else None

    def take():
        nonlocal i
        i += 1
        return toks[i - 1]

    def atom():
        nonlocal status
        t = take()
        if t == "(":
            v = orexpr()
            if take() != ")":
                raise SystemExit("unbalanced parenthesis")
            return v
        if t == "!":
            return not atom()
        if t.startswith("'"):
            return t[1:-1]
        if t in ("always", "success", "failure", "cancelled") and peek() == "(":
            take(), take()
            status = True
            return {"always": True, "success": ctx["needs_ok"], "failure": not ctx["needs_ok"], "cancelled": False}[t]
        if t == "true":
            return True
        if t == "false":
            return False
        names = {
            "github.event_name": ctx["event_name"],
            "github.ref": ctx["ref"],
            "github.event.pull_request.draft": ctx["draft"],
        }
        if t not in names:
            raise SystemExit(f"unknown name in expression: {t}")
        return names[t]

    def cmp():
        left = atom()
        while peek() in ("==", "!="):
            op = take()
            right = atom()
            left = (left == right) if op == "==" else (left != right)
        return left

    def andexpr():
        v = cmp()
        while peek() == "&&":
            take()
            r = cmp()
            v = v and r
        return v

    def orexpr():
        v = andexpr()
        while peek() == "||":
            take()
            r = andexpr()
            v = v or r
        return v

    value = orexpr()
    if i != len(toks):
        raise SystemExit(f"trailing tokens in expression: {toks[i:]}")
    return value, status


def needs_of(job: dict) -> list[str]:
    n = job.get("needs", [])
    return [n] if isinstance(n, str) else list(n)


def simulate(doc: dict, event: str, quick: str = "success") -> dict[str, str]:
    """Result of every job for one event: success, failure (quick only, as asked) or skipped.
    A job that starts is taken as green, so the summary reads only what the event decides."""
    ev = EVENTS[event]
    jobs = doc["jobs"]
    results: dict[str, str] = {}

    def result(name: str) -> str:
        if name in results:
            return results[name]
        job = jobs[name]
        deps = needs_of(job)
        needs_ok = all(result(d) == "success" for d in deps)
        ctx = {**ev, "needs_ok": needs_ok}
        if "if" in job:
            value, status = evaluate(str(job["if"]), ctx)
            runs = bool(value) and (status or needs_ok)
        else:
            runs = needs_ok
        if not runs:
            results[name] = "skipped"
        elif name == "quick":
            results[name] = quick
        else:
            results[name] = "success"
        return results[name]

    for name in jobs:
        result(name)
    return results


def verdict(doc: dict, results: dict[str, str]) -> tuple[int, str]:
    """Run the repository's tools/ci_verdict.py on the summary job's needs, as CI does."""
    needs = {n: {"result": results[n], "outputs": {}} for n in needs_of(doc["jobs"]["check"])}
    env = {**os.environ, "NEEDS_JSON": json.dumps(needs)}
    p = subprocess.run(
        ["python3", str(ROOT / "tools/ci_verdict.py")], env=env, capture_output=True, text=True, cwd=ROOT
    )
    return p.returncode, (p.stdout + p.stderr).strip()
