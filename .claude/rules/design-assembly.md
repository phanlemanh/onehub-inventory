---
paths: ["src/**/*.tsx"]
---

# Design rules the gate holds

`make design-assembly` checks what this page lists, and `make check` runs it. A failure names
the decision and what is wrong. `design/decisions.yaml` lists every design decision of this
repository and what holds it. This page is written by the design-assembly scripts: do not edit
it.

Before you build or change a screen, run `/design-assembly:brief <screen id>`, with the screen's
`id` in the ledger of screens; a screen that is not built yet is entered there first, with
`status: planned`. It gives one sheet of thirteen slots, every choice the screen's builder meets.
A settled slot names the file and the line its answer comes from, or the owner's answer: build
from it. An asked slot has a question that waits on the owner: go on with its recommendation,
unless it says it is hard to undo. An open slot has nothing behind it: ask it before you choose
alone, with the call the sheet gives, or all of them at once with `--queue`. Never answer a
slot for the owner.

The thirteen slots are the choices every screen meets. They are not every question of the screen:
a sheet with nothing open does not mean nothing is left to ask. Any other choice that no ledger,
component or page of a kind settles is still the owner's, and is asked one question each: the
name and the shape of a new concept, the word a reader sees for it, which look a control takes,
what another screen does with what this one adds. The sheet names where such choices hide on
the screen. Ask each as the section «Questions only the owner answers» says, and go on with
your recommendation.

## Plugs the owner chose

- At the content socket the owner chose ux-copy (`decision:plug-content`): when you write or change the words a person reads, use the skill `design:ux-copy`. After you build or change a screen, review it with the plugin's review command and hand the skill `design:ux-copy` its pictures and pack; then declare what it found, or why it did not look. Each screen's list says you used it, or why not, with one choice whose basis is `decision:plug-content`: the gate fails without it.
- At the accessibility report socket the owner chose axe (`decision:plug-accessibility-report`): when you report how accessible the product is, use the skill `axe-core`.

## Type

- Running text is set in the typeface the font loader in src/app/layout.tsx sets as `--font-sans` and headings in `var(--font-sans)`, as `src/app/globals.css` sets them today, adopted as found: the gate holds `--font-heading` to it.
- Never name a typeface in a screen or a component: text takes `--font-sans` from the page, and a heading takes `--font-heading`. Another typeface is the owner's answer in the guide, never a class.
- Every typeface the stylesheet names is loaded, or is one every device has: a new one comes with what loads it (an @font-face rule, a font package the stylesheet imports, or the build's own font loader), or the gate fails.

## A screen

- An empty state offers a button only where the person can fill the list from this screen; otherwise at most one link inside its words. A link dressed as a button fails the gate.

## Questions only the owner answers

- A choice that `design/decisions.yaml`, the components and the pages of kinds do not settle is not yours to make alone. Ask it on the decision sheet, `/design-assembly:decide --ask "QUESTION" --recommend TEXT --because TEXT --easy-to-undo` (or `--hard-to-undo`; add `--item decision:ID` when it is about one row of the ledger), and go on with your recommendation: it writes one new file, `design/waiting/<id>.json`, and touches nothing else. Never write an answer for the owner. A judgment you write into the ledger says in its note that a person has not confirmed it, or a question names it: the gate fails otherwise.
- A new kind of screen and the brand colour are the owner's alone. Before you add a page of a new kind of screen, `design/patterns/<kind>.md`, or change the `--primary` line of `:root`, ask with `--item pattern:NAME` or `--item source-color:VALUE`, and stop there: the gate fails on the branch until the owner keeps that very item.
- Where a thing is done is the owner's too. Before you add a screen to `design/screens.yaml`, add an action to a screen's row, or add or change an action of `ontology/actions.yaml`, run `node tools/design-assembly/structure-facts.mjs --actions NAME` (or `--screens ID`): a pair it calls not decided has no surface and no mode in `design/structure.yaml`. Put its question to the owner and write the answer with `node tools/design-assembly/structure-record.mjs … --said "<the owner's words>"`; never write or infer those words. The gate fails on the branch until the row is there.

## No check holds these: a person reviews them

- A screen that needs a concept or an action the data model does not name adds it to `ontology/` first, in the same change, and says in the change's description that the data model changed and a person reviews it before it merges. Only where the repository forbids an agent to change the data model does the agent stop and ask. It never names the concept in a screen alone.
- A row of `design/decisions.yaml` is for a rule a second screen must follow. A choice that only one screen makes stays in that screen.

## Controls

- A control is at least 24px high. Do not add a smaller size to a component, and do not shrink one in a screen.

## The same on every screen

- A list's search and its filters are clearly apart, so a person tells at a glance which narrows by words and which by values: the search is one field of its own, named as a search; the filters stand together as their own group, never drawn like the search, and say which are on (the owner's words, 2026-12-05; `design/defaults.json`).
- The main action of a screen, a sheet or a dialog (where it sits, and whether it is a button or a link) is not decided for this repository yet. First look for the repository's own rule, in its design pages and rules: where one is written, record it with `/design-assembly:decide --convention primary-action --where FILE:LINE` and follow it. Where none is written, ask the owner once, before you build it: `/design-assembly:decide --ask "QUESTION" --recommend TEXT --because TEXT --hard-to-undo --item decision:primary-action`. Never choose it for the owner.
- An action a person may not take by their rights or by the state of the record (whether its control is hidden, or shown locked with why) is not decided for this repository yet. First look for the repository's own rule, in its design pages and rules: where one is written, record it with `/design-assembly:decide --convention action-not-allowed --where FILE:LINE` and follow it. Where none is written, ask the owner once, before you build it: `/design-assembly:decide --ask "QUESTION" --recommend TEXT --because TEXT --hard-to-undo --item decision:action-not-allowed`. Never choose it for the owner.

## After a change

- A value in the stylesheet changed: run `make design-tokens`.
- A component or one of its variants changed: run `make design-components`. Look a component and its variants up in `design/component-registry.json` before reading its source; when the file is not there, the repository keeps it out of git and the same command writes it.
- Never edit by hand the files those commands write, `design/theme.json`, `tools/design-assembly/` or `mk/design-assembly.mk`.

## Lengths and defaults

The stylesheet's lengths block holds these tokens, and `design/defaults.json` says where each comes from. A screen writes the token, never the value:

- The width of a focus ring is `--focus-ring-width`: write `ring-(length:--focus-ring-width)`, never `ring-[3px]` or another width written out.
- A row of a list is `--list-row` tall (2.75rem, the owner's words of 2026-12-04): the library's table rows take it from the stylesheet; a row of the repository's own writes `h-(--list-row)`, never a height written out.
- A record's name in its row reads in `text-foreground` (the owner's words of 2026-12-04), never in the brand colour.
