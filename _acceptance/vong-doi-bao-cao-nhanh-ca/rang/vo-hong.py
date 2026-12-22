"""Run buttons.py or lifecycle.py of a tools/ folder with used_files broken from outside: it keeps only the first file
it would return, as a cache keyed wrong would. The source text of the tool is not touched.

Usage: python3 -I vo-hong.py <tools dir> <buttons.py|lifecycle.py> [args…]
Exit 9 when the break never ran; otherwise the tool's own exit code.
"""

import importlib.util
import sys
from pathlib import Path

tools = Path(sys.argv[1]).resolve() / "coverage_matrix"
script = sys.argv[2]
sys.path.insert(0, str(tools))
sys.path.insert(0, str(tools.parent))
import buttons  # noqa: E402

real = buttons.used_files
hits = 0


def broken(root, start):  # type: ignore[no-untyped-def]
    global hits
    hits += 1
    return list(real(root, start))[:1]


buttons.used_files = broken
if script == "buttons.py":
    code = buttons.main(sys.argv[3:])
else:
    spec = importlib.util.spec_from_file_location("lifecycle", tools / "lifecycle.py")
    assert spec and spec.loader
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    code = mod.main(sys.argv[3:])
sys.exit(code if hits else 9)
