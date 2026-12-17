---
nhom: app-frame
don_vi: phan-tu
doi_tuong: "The frame drawn once around every screen under src/app/(app): the navigation, the top bar and the region the screen fills."
khuon:
  ten: AppShell
  nhap: "@/components/templates/app-shell"
  source:
    kind: "running"
    need: "application-frame"
    file: "src/components/templates/app-shell.tsx"
nhan_dien:
  - "src/components/templates/app-shell.tsx"
  - "src/app/(app)/layout.tsx"
mau_dang_chay:
  tep: src/components/templates/app-shell.tsx
khe_bat_buoc: [nav]
cam_ngoai_khuon: []
ngoai_le: []
nhan_viec: Move between the screens of the application
---

The repository's own frame, already running in src/components/templates/app-shell.tsx: read as the foundation's source, as it is.

## How a screen uses it

`src/app/(app)/layout.tsx` draws `AppShell` once and gives it `nav`, the entries a person moves between.
The frame draws those entries: the icon rail and the second column, and on a phone the sheet and the bottom bar.
A screen stands inside the frame and draws none of these. Its own content may link to another screen, as
`src/app/(app)/sent/page.tsx` and `src/modules/workspace/ui/today-screen.tsx` do today.
