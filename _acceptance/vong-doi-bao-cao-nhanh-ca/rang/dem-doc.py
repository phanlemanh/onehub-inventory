"""Count how many times one lifecycle.py --report run reads each source file under src/.

Usage: python3 -I dem-doc.py <tools dir> <repository root>
Prints one JSON object: {"tep": <files read>, "lan": <reads>, "nhieu_nhat": [<path>, <reads>]}. Reads are counted on
Python's «open» audit event, which every way of opening a file raises; the report itself goes to a buffer and is not printed.
"""

import contextlib
import importlib.util
import io
import json
import os
import pathlib
import sys
from collections import Counter

tools = pathlib.Path(sys.argv[1]).resolve()
root = pathlib.Path(sys.argv[2]).resolve()
src = root / "src"
reads: Counter[str] = Counter()


def note(p: object) -> None:
    try:
        f = pathlib.Path(str(p)).resolve()
    except (OSError, ValueError):
        return
    if f.is_relative_to(src):
        reads[f.relative_to(root).as_posix()] += 1


def audit(event: str, args: tuple) -> None:  # type: ignore[type-arg]
    # Every way Python opens a file (open, io.open, Path.open, read_text, read_bytes, os.open) raises this event.
    if event == "open" and isinstance(args[0], (str, bytes, pathlib.Path)):
        note(os.fsdecode(args[0]))


sys.addaudithook(audit)

spec = importlib.util.spec_from_file_location("lifecycle", tools / "coverage_matrix" / "lifecycle.py")
assert spec and spec.loader
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)
with contextlib.redirect_stdout(io.StringIO()):
    code = mod.main(["--root", str(root), "--report"])

top = reads.most_common(1)
print(
    json.dumps(
        {"ma": code, "tep": len(reads), "lan": sum(reads.values()), "nhieu_nhat": list(top[0]) if top else None},
        ensure_ascii=False,
    )
)
