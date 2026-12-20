#!/usr/bin/env python3
"""E10 of the record du-an-cho-khop: one rule for project names, one search door, one field in its places.

Reads src/ (or the folder given). A line that folds, lowers or compares a project's name anywhere but the rule's own files
is a second rule. Exit 0 green, 1 red with every place named, 2 cannot run.
Usage: python3 mot-luat-ten.py [--fields <n>] [src folder]
"""
import pathlib
import re
import sys

RULE = "modules/company-config/project-names.ts"
DOOR = "/api/v1/catalog/projects"
ASKS = "modules/company-config/ui/project-search.ts"
NAME = r"(?:subdivision_?name|project_?name|projects?\.name|subdivisions?\.name)"
CALL = r"(?:\bfold|\bfoldCode|\bnearCodes|\bunaccent|\blower|\bnormalize|\.to(?:Locale)?LowerCase)"
SECOND = re.compile(
    rf"{CALL}\([^;]*\b{NAME}\b"  # fold(x.projectName)
    rf"|\b{NAME}\b[^;,]*\.(?:to(?:Locale)?LowerCase|normalize)\("  # x.projectName.toLowerCase()
    rf"|\b{NAME}\b\S*\s+(?:i?like|similar to)\s",  # sql
    re.IGNORECASE,
)


def main() -> int:
    args = sys.argv[1:]
    fields = int(args[args.index("--fields") + 1]) if "--fields" in args else 3
    rest = [a for i, a in enumerate(args) if a != "--fields" and (i == 0 or args[i - 1] != "--fields")]
    root = pathlib.Path(rest[0] if rest else "src")
    files = [p for p in sorted(root.rglob("*.ts*")) if ".test." not in p.name and "generated" not in p.parts]
    if not (root / RULE).is_file() or not files:
        print(f"mot-luat-ten: {root} has no {RULE}", file=sys.stderr)
        return 2
    red, asks, places = [], [], []
    for path in files:
        name = path.relative_to(root).as_posix()
        text = path.read_text(encoding="utf-8")
        if f"`{DOOR}?" in text or f'"{DOOR}' in text:
            asks.append(name)
        if "<ProjectField" in text:
            places.append(name)
        for number, line in enumerate(text.split("\n"), 1):
            code = line.split("//")[0]
            if code.lstrip().startswith("*") or name == RULE:
                continue
            if SECOND.search(code):
                red.append(f"second project name rule at {path.as_posix()}:{number}")
    if asks != [ASKS]:
        red.append(f"the search door is asked by {asks}, expected only {ASKS}")
    if len(places) != fields:
        red.append(f"the project field stands in {len(places)} places, expected {fields}: {places}")
    if red:
        print("\n".join(red))
        return 1
    print(f"mot-luat-ten: {len(files)} files, one rule, one door, the field in {', '.join(places)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
