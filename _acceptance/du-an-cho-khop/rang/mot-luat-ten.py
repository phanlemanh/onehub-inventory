#!/usr/bin/env python3
"""E10 of the record du-an-cho-khop: one rule for project names, one search door, one field in its places.

Reads src/ (or the folder given). In every file that handles projects, a line that folds, lowers or compares a name
anywhere but the rule's own file is a second rule, unless KNOWN says what it is. Calling the rule (projectNameKey) is not.
It first proves on SEEN and QUIET that it tells the two apart. Exit 0 green, 1 red with every place named, 2 cannot run.
Usage: python3 mot-luat-ten.py [--fields <n>] [src folder]
"""
import pathlib
import re
import sys

RULE = "modules/company-config/project-names.ts"
DOOR = "/api/v1/catalog/projects"
ASKS = "modules/company-config/ui/project-search.ts"
# A file that handles projects: it reads their tables, their types, or a field that carries a project's name.
SUBJECT = re.compile(
    r"catalog_nodes|company_pending_subdivisions|Project(?:Option|Choice|Search)\b|project-names"
    r"|(?:subdivision|project)_?name",
    re.IGNORECASE,
)
NAME = r"(?:\bname|\w*(?:subdivision|project)_?name)\b"
FOLD = r"\b(?:fold|foldCode|nearCodes|unaccent|lower|upper|normalize)"
METHOD = r"(?:to(?:Locale)?(?:Lower|Upper)Case|normalize|localeCompare|includes|startsWith|endsWith|match)"
NOT_A_NAME = r"(?!\s*(?:null|undefined|true|false|[\"'`]))"
SECOND = re.compile(
    rf"{FOLD}\((?:[^;()]|\([^()]*\))*?{NAME}"  # fold(p.name)
    rf"|{NAME}[!?]*\.(?:trim\(\)\.)?{METHOD}\("  # p.name.toLowerCase(), p.name.trim().normalize(…)
    rf"|[.?]{NAME}[!?\"'\]]*(?:\.trim\(\))?\s*[=!]==?(?!=){NOT_A_NAME}"  # x.subdivisionName.trim() === y.trim()
    rf"|[=!]==?(?!=)\s*[\w.?!\[\]]*[.?]{NAME}"  # typed === p.name
    rf"|\.(?:has|get|includes|indexOf)\([\w.?!\[\]]*\.{NAME}"  # names.includes(p.name)
    rf"|(?<!set )(?<!, )(?<![?&]){NAME}\)?\s*(?:=|<>|!=|~\*?|i?like|similar to)\s*(?:lower|unaccent|any|\$)"  # sql
    rf"|\b(?:on|where|and|or)\s+\(?\w+\.{NAME}\)?\s*(?:=|<>|i?like)\s*\w+\.{NAME}",
    re.IGNORECASE,
)
# Lines that compare a name and decide nothing about two spellings of a project: file, the line, what it is.
ASKED = "whether an answer belongs to the text asked for"
SHOWN = "groups rows under the very name the screen shows"
KNOWN = {
    ("modules/company-config/store.ts", "let base = fold(name)"): "the code of a company's own field, from the field's name",
    ("modules/company-config/ui/project-search.ts", "a !== null && a.name === b.name && a.attempt === b.attempt;"): ASKED,
    ("modules/listings/sample.ts", 'if (!company.id.startsWith(SAMPLE_ID_PREFIX) || !company.name.startsWith("[MAU]"))'):
        "a company's name",
    ("modules/listings/ui/geo-tree.ts", "const found = projects.find((x) => x.name === name);"): SHOWN,
    ("modules/listings/ui/geo-tree.ts",
     'let complex = project.children.find((x) => x.kind === "complex" && x.name === place.complex);'): "a complex's name",
    ("modules/listings/ui/inventory-rows.ts", '? found.filter((r) => r["Listing.subdivisionName"] === project)'): SHOWN,
}
# The scanner's own proof: spellings of a second rule it must see, and lines of today it must leave alone.
SEEN = [
    "if (fold(p.name) === fold(typed)) return p;",
    "projects.find((p) => p.name.toLowerCase() === typed.toLowerCase())",
    "projects.find((p) => typed === p.name)",
    "projects.find((p) => p.name == typed)",
    "const same = x.subdivisionName.trim() === y.trim();",
    "const key = projectName.trim().toLowerCase();",
    "rows.filter((r) => r.projectName?.includes(typed))",
    "p.name.localeCompare(typed, \"vi\", { sensitivity: \"base\" }) === 0",
    "p.name.normalize(\"NFD\") === typed.normalize(\"NFD\")",
    "taken.has(p.name)",
    "`select n.slug from catalog_nodes n where lower(n.name) = lower($1)`",
    "where n.name ilike $1",
    "where unaccent(n.name) = unaccent($1)",
    "where s.name = any($1::text[])",
    "on n.name = s.name",
    "found.filter((r) => r[\"Listing.subdivisionName\"] === typed)",
]
QUIET = [
    "const same = all.filter((p) => projectNameKey(p.name) === key);",
    "...(b.name !== undefined ? { name: b.name } : {}),",
    "typeof p.name === \"string\" &&",
    "if (name === null) return { problem: \"project-name\" };",
    "\"update company_fields set name = $2, options = $3::jsonb where code = $1\"",
    "insert into company_pending_subdivisions (company_id, name, name_key) values ($1, $2, $3)",
    "name: p.name.trim(),",
    "order by s.name, s.id",
    "const name = input.name.trim();",
    "if (unit?.subdivisionName) out.subdivisionName = unit.subdivisionName;",
    "fetch(`/api/v1/catalog/projects?name=${encodeURIComponent(name)}`)",
]


def main() -> int:
    args = sys.argv[1:]
    fields = int(args[args.index("--fields") + 1]) if "--fields" in args else 3
    rest = [a for i, a in enumerate(args) if a != "--fields" and (i == 0 or args[i - 1] != "--fields")]
    root = pathlib.Path(rest[0] if rest else "src")
    files = [p for p in sorted(root.rglob("*.ts*")) if ".test." not in p.name and "generated" not in p.parts]
    if not (root / RULE).is_file() or not files:
        print(f"mot-luat-ten: {root} has no {RULE}", file=sys.stderr)
        return 2
    wrong = [f"does not see: {s}" for s in SEEN if not SECOND.search(s)]
    wrong += [f"calls a second rule: {s}" for s in QUIET if SECOND.search(s)]
    if wrong:
        print("\n".join(f"mot-luat-ten: the scanner {w}" for w in wrong), file=sys.stderr)
        return 2
    red, asks, places, known = [], [], [], set()
    for path in files:
        name = path.relative_to(root).as_posix()
        text = path.read_text(encoding="utf-8")
        if f"`{DOOR}?" in text or f'"{DOOR}' in text:
            asks.append(name)
        if "<ProjectField" in text:
            places.append(name)
        if name == RULE or not SUBJECT.search(text):
            continue
        for number, line in enumerate(text.split("\n"), 1):
            code = line.split("//")[0]
            if code.lstrip().startswith(("*", "/*")) or not SECOND.search(code):
                continue
            if (name, code.strip()) in KNOWN:
                known.add((name, code.strip()))
            else:
                red.append(f"second project name rule at {path.as_posix()}:{number}")
    red += [f"KNOWN names a line that is gone: {f}: {line}" for f, line in KNOWN if (f, line) not in known]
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
