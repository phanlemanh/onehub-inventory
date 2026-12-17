#!/usr/bin/env python3
"""The content half of E9 (row NT-G): what `make ontology` does not read. Exit 0 green, 1 red with one line per miss."""

import sys
from pathlib import Path

import yaml


def misses(root: Path) -> list[str]:
    def load(name: str) -> dict:
        return yaml.safe_load((root / "ontology" / name).read_text(encoding="utf-8"))

    out: list[str] = []
    pending = load("entities/PendingUnit.yaml")
    key = pending["properties"].get("subdivisionKey")
    if not key or key.get("type") != "ref" or key.get("target") != "Subdivision" or key.get("required"):
        out.append("PendingUnit.subdivisionKey is not an optional ref to Subdivision")
    if load("entities/Listing.yaml")["properties"].get("complexName", {}).get("reso") != "ComplexName":
        out.append("Listing.complexName does not carry the RESO name ComplexName")
    # The roles of an action are the keys of its `scope`, each with how far it reaches.
    roles = {a["name"]: a.get("scope") for a in load("actions.yaml")["actions"]}
    if "assignPendingUnitProject" not in roles:
        out.append("no action assignPendingUnitProject")
    elif not roles["matchPendingUnits"] or roles["assignPendingUnitProject"] != roles["matchPendingUnits"]:
        out.append("assignPendingUnitProject and matchPendingUnits have different roles")
    rule = next((r["description"] for r in pending["rules"] if r["id"] == "pending-unit-matches-once"), "")
    if "only inside the pending unit's project" not in " ".join(rule.split()):
        out.append("rule pending-unit-matches-once does not keep a low-rise match inside the project")
    # The sentence of the rule on each page, not two words near each other: building.md had both before row NT-G.
    says = {
        "pending-unit.md": "căn chờ thấp tầng chỉ khớp trong dự án của nó",
        "building.md": "mã dãy-số chỉ tra ra căn khi đã biết dự án",
    }
    for page, sentence in says.items():
        text = (root / "wiki" / "entities" / page).read_text(encoding="utf-8")
        if sentence not in " ".join(text.split()):
            out.append(f"wiki/entities/{page} does not tie a low-rise unit to its project")
    return out


if __name__ == "__main__":
    found = misses(Path(sys.argv[1] if len(sys.argv) > 1 else "."))
    for line in found:
        print(f"RED: {line}")
    print("ontology content: ok" if not found else f"ontology content: {len(found)} miss(es)")
    sys.exit(1 if found else 0)
