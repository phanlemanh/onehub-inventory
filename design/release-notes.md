# Release notes

What changed in this repository's design system, newest first.

## 2026-12-12: answers on the decision sheet

<!-- design-assembly: answers -->

- changed: plug-foundations kept; plug-content kept; plug-accessibility-report kept
- why: the owner's answers on the decision sheet
- answered by: Phan Le Manh
- files: design/decisions.yaml
- plugin: design-assembly 0.140.2

## 2026-12-12: plugs chosen for three sockets, and the app frame kept

- changed: decision:plug-foundations chooses tokens (the plugin's own plug, as before); decision:plug-content chooses ux-copy; decision:plug-accessibility-report chooses axe
- changed: design/patterns/app-frame.md reads the running AppShell (src/components/templates/app-shell.tsx) as the frame's source
- why: the plugs step of adopt 0.140.2 asked the three sockets where a measured outside plug is here; the frame page closes the frame part of P3
- answered by: Phan Le Manh on 2026-12-12, each as recommended (files of design/answers/ of that day)
- screens to bring over: none; from now on a screen built or changed declares whether ux-copy reviewed its words (.claude/rules/design-assembly.md)
- plugin: design-assembly 0.140.2

## 2026-12-11: upgraded to design-assembly 0.140.2

<!-- design-assembly: before-notes 0.1.0 -> 0.112.0 -->
<!-- design-assembly: upgrade 0.112.0 -> 0.140.2 -->

- changed: the tool copy from 0.112.0 to 0.140.2
- why: the installed plugin is newer than the repository's copy of its tool
- screens to bring over: none
- 9 upgrade step(s) came before the release notes
- tool files: 40
- checks added: ledger-shapes gains release-notes
- rows added: none
- left to do: design/book-words.json lacks 2 word(s) of the book: brandLicenceFrom, cell
- plugin: design-assembly 0.140.2
