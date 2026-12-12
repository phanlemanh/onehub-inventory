---
nhom: app-frame
don_vi: phan-tu
doi_tuong: "The frame drawn once around every screen: the one region a person moves between screens from."
khuon:
  ten: app-shell
  nhap: "@/components/templates/app-shell"
  source:
    kind: "running"
    need: "application-frame"
    file: "src/components/templates/app-shell.tsx"
nhan_dien:
  - "src/components/templates/app-shell.tsx"
mau_dang_chay:
  tep: src/components/templates/app-shell.tsx
khe_bat_buoc: [screens]
cam_ngoai_khuon: []
ngoai_le: []
nhan_viec: Move between the screens of the application
---

The repository's own frame, already running in src/components/templates/app-shell.tsx: read as the foundation's source, as it is.

## How a screen uses it

The app draws `AppFrame` once, with the list of screens. Moving between screens is the frame's:
a screen never links to another screen, and never draws a navigation of its own.
