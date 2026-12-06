"""Run a Python script and append every path it opens or lists to the file named by TRACE_OUT (doc-that.py).

    TRACE_OUT=<file> python3 pytrace.py <script.py> [args...]
"""

import os
import runpy
import sys

_out = open(os.environ["TRACE_OUT"], "a", encoding="utf-8")  # noqa: SIM115 — open for the life of the process


def _hook(event: str, args: tuple) -> None:
    if event in ("open", "os.listdir", "os.scandir") and args and isinstance(args[0], (str, bytes)):
        path = args[0].decode() if isinstance(args[0], bytes) else args[0]
        _out.write(os.path.abspath(path) + "\n")


sys.addaudithook(_hook)
sys.argv = sys.argv[1:]
runpy.run_path(sys.argv[0], run_name="__main__")
