"""A copy of the checkout for one broken version of it: the tracked files and the new ones git would take, the packages by a
link. The checkout itself is never edited. An edit that finds nothing to change stops the run with exit code 2."""
import contextlib
import os
import shutil
import subprocess
import sys
import tempfile
from typing import Callable, Iterator

ROOT = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True, check=True).stdout.strip()
RUNS = os.path.join(ROOT, ".acceptance-runs/hop-hoi-mot-cach-tra-loi")
# No test the runners start reads these; the records alone are most of the files.
LEFT_OUT = ("_acceptance/", "docs/", "wiki/")
OURS = "_acceptance/hop-hoi-mot-cach-tra-loi/rang/"
Edits = dict[str, Callable[[str], str]]


def swap(old: str, new: str) -> Callable[[str], str]:
    """One replacement that must find its text exactly once."""

    def edit(text: str) -> str:
        if text.count(old) != 1:
            raise ValueError(f"found {text.count(old)} times, not once: {old[:90]}")
        return text.replace(old, new)

    return edit


def edited(edits: Edits) -> dict[str, str]:
    out = {}
    for path, edit in edits.items():
        with open(os.path.join(ROOT, path), encoding="utf-8") as f:
            was = f.read()
        try:
            now = edit(was)
        except ValueError as e:
            print(f"NOFIT | {path} | {e}", flush=True)
            os._exit(2)
        if now == was:
            print(f"NOFIT | {path} | the edit changed nothing", flush=True)
            os._exit(2)
        out[path] = now
    return out


@contextlib.contextmanager
def copy_of_repo(edits: Edits, own_packages: bool = False) -> Iterator[str]:
    changed = edited(edits)
    os.makedirs(RUNS, exist_ok=True)
    # A server of the framework takes the outermost lockfile for its root: inside the checkout it hangs on the first page.
    root = os.path.realpath(tempfile.mkdtemp(prefix="copy-", dir=None if own_packages else RUNS))
    try:
        listed = subprocess.run(
            ["git", "ls-files", "-z", "--cached", "--others", "--exclude-standard"],
            cwd=ROOT, capture_output=True, text=True, check=True,
        ).stdout.split("\0")
        for path in filter(None, listed):
            source = os.path.join(ROOT, path)
            if path.startswith(LEFT_OUT) and not path.startswith(OURS) or not os.path.isfile(source):
                continue
            target = os.path.join(root, path)
            os.makedirs(os.path.dirname(target), exist_ok=True)
            shutil.copyfile(source, target)
        for path, text in changed.items():
            with open(os.path.join(root, path), "w", encoding="utf-8") as f:
                f.write(text)
        packages = os.path.join(root, "node_modules")
        if own_packages:
            # A server of the framework takes no packages from outside its own folder. The copy shares the disk's blocks.
            os.mkdir(packages)
            share = ["-cR"] if sys.platform == "darwin" else ["-R", "--reflink=auto"]
            held = [e.path for e in os.scandir(os.path.join(ROOT, "node_modules")) if e.name != ".cache"]
            subprocess.run(["cp", *share, *held, packages], check=True)
            # The signed-in tests ask git whether they wrote into the records.
            subprocess.run(["git", "init", "-q", root], check=True)
        else:
            os.symlink(os.path.join(ROOT, "node_modules"), packages)
        yield root
    finally:
        shutil.rmtree(root, ignore_errors=True)


if __name__ == "__main__":
    sys.exit("a part of the runners beside it")
