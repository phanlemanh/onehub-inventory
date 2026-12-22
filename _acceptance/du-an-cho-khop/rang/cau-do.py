#!/usr/bin/env python3
"""Every red sentence the record du-an-cho-khop pins has a break that says it (rule L3 of decision 0056, round 3).

Reads the sentences each eval of evals.yaml pins (the quoted text after «Chiều đỏ»), the cases of pha-do.py and their
proofs in evidence/pha/. Red when a pinned sentence has no case of its eval whose proof says it, when a proof is missing,
not red, or was made for another pattern, or when the text a case breaks is no longer in the tree exactly once (a break
that no longer applies proves nothing). E16 reads the run of E2 and E3, so their cases prove its sentences. A sentence
of the isolation suite is proven by the suite's own break file, which every run of db/scripts/cach-ly.sh checks.
Prints the table, one line per sentence. Usage: python3 cau-do.py [--bang]. Exit 0 green, 1 red, 2 cannot run.
"""
import importlib.util
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[2]
EVALS = HERE.parent / "evals.yaml"
PROOFS = HERE.parent / "evidence" / "pha"
# An eval whose sentences another eval's run says (evals.yaml, E16: «ở E2», and the add's own sentence of E3).
READS = {"E16": ("E2", "E3")}
SUITE = "HỎNG moi-bang-cong-ty-ep-luat-theo-dong: "


def pinned() -> list[tuple[str, str]]:
    """(eval, sentence) for every red sentence of evals.yaml, in its order."""
    out, at = [], None
    for line in EVALS.read_text(encoding="utf-8").splitlines():
        m = re.match(r"\s*- id: (E\d+)\s*$", line)
        if m:
            at = m.group(1)
        m = re.match(r"\s*expected: \"(.*)\"\s*$", line)
        if m and at and "Chiều đỏ" in m.group(1):
            red = m.group(1).split("Chiều đỏ", 1)[1]
            out += [(at, s) for s in re.findall(r"'([^']+)'", red)]
    return out


def as_pattern(sentence: str) -> re.Pattern:
    """The sentence with its placeholders (<tên>, <mã>…) and its numbers as wildcards; the rest letter for letter."""
    parts = re.split(r"(<[^>]+>|\d+)", sentence)
    return re.compile("".join(".+?" if re.fullmatch(r"<[^>]+>|\d+", p) else re.escape(p) for p in parts if p))


def main() -> int:
    spec = importlib.util.spec_from_file_location("pha_do", HERE / "pha-do.py")
    if spec is None or spec.loader is None:
        print("cau-do: cannot read pha-do.py", file=sys.stderr)
        return 2
    pha = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(pha)
    sentences = pinned()
    if not sentences:
        print("cau-do: evals.yaml pins no sentence", file=sys.stderr)
        return 2
    red, rows, said = [], [], {}
    for name, (_, edits, _, pattern) in pha.CASES.items():
        for file, old, _ in edits:
            n = (ROOT / file).read_text(encoding="utf-8").count(old)
            if n != 1:
                red.append(f"break {name} no longer applies: its text is in {file} {n} times")
        proof = PROOFS / f"{name}.txt"
        if not proof.exists():
            red.append(f"break {name} has no proof in evidence/pha/")
            continue
        text = proof.read_text(encoding="utf-8")
        fields = {k: v.strip() for k, v in (line.split(": ", 1) for line in text.splitlines() if ": " in line)}
        if fields.get("result") != "red as pinned" or fields.get("pinned") != pattern.strip():
            red.append(f"proof of {name} is not red for its pattern")
            continue
        said[name] = fields.get("said", "")
    for ev, sentence in sentences:
        if sentence.startswith(SUITE):
            table = sentence[len(SUITE):]
            runner = (ROOT / "db/scripts/cach-ly.sh").read_text(encoding="utf-8")
            ok = f'"{sentence}"' in runner
            rows.append(f"{ev}\t{sentence}\t{'db/scripts/cach-ly.sh' if ok else '—'}")
            if not ok:
                red.append(f"no break of the isolation suite says «{sentence}» ({table})")
            continue
        want = as_pattern(sentence)
        evs = (ev, *READS.get(ev, ()))
        by = [n for n, s in said.items() if n.split("-", 1)[0] in evs and want.search(s)]
        rows.append(f"{ev}\t{sentence}\t{', '.join(by) or '—'}")
        if not by:
            red.append(f"no break of {ev} says «{sentence}»")
    if "--bang" in sys.argv:
        print("eval\tcâu đỏ ghim\tca phá nói ra nó")
        print("\n".join(rows))
    if red:
        print("\n".join(red))
        return 1
    print(f"cau-do: {len(sentences)} câu đỏ, câu nào cũng có ca phá nói ra nó; {len(pha.CASES)} ca phá còn áp được")
    return 0


if __name__ == "__main__":
    sys.exit(main())
