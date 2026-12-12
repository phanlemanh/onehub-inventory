---
version: alpha
name: "onehub-inventory"
description: "The design system of onehub-inventory, written from the design ledgers at 093da68edde2. Do not change it here: change a ledger, then write it again with make design-exports."
colors:
  accent: "#ebf2ff"
  accent-foreground: "#0d0f13"
  background: "#ffffff"
  border: "#d9dbdf"
  card: "#ffffff"
  card-foreground: "#0d0f13"
  chart-1: "#0246ff"
  chart-2: "#823b00"
  chart-3: "#004356"
  chart-4: "#e54abb"
  chart-5: "#a5795f"
  destructive: "#df2622"
  destructive-foreground: "#a61e1a"
  foreground: "#0d0f13"
  info: "#c800de"
  info-foreground: "#a800b7"
  input: "#d9dbdf"
  invert: "#171717"
  invert-foreground: "#fafafa"
  muted: "#f4f5f7"
  muted-foreground: "#656970"
  popover: "#ffffff"
  popover-foreground: "#0d0f13"
  primary: "#0246ff"
  primary-foreground: "#ffffff"
  ring: "#0246ff"
  row-open: "#eef4ff"
  secondary: "#e2ecff"
  secondary-foreground: "#171717"
  sidebar: "#f9fafb"
  sidebar-accent: "#ebf2ff"
  sidebar-accent-foreground: "#0d0f13"
  sidebar-border: "#d9dbdf"
  sidebar-foreground: "#0d0f13"
  sidebar-primary: "#0246ff"
  sidebar-primary-foreground: "#ffffff"
  sidebar-ring: "#0246ff"
  success: "#028858"
  success-foreground: "#03633f"
  warning: "#be5a02"
  warning-foreground: "#823b00"
  dark:
    accent: "#262626"
    accent-foreground: "#ffffff"
    background: "#0d0f13"
    border: "#ffffff1a"
    card: "#171717"
    card-foreground: "#ffffff"
    chart-1: "#75a2fe"
    chart-2: "#ffb992"
    chart-3: "#ade7f1"
    chart-4: "#e54abb"
    chart-5: "#bc9c89"
    destructive: "#ff6467"
    destructive-foreground: "#ffb7ad"
    foreground: "#ffffff"
    info: "#ed6aff"
    info-foreground: "#c800de"
    input: "#ffffff26"
    invert: "#3f3f46"
    invert-foreground: "#fafafa"
    muted: "#262626"
    muted-foreground: "#c1c4c9"
    popover: "#1e1e1e"
    popover-foreground: "#ffffff"
    primary: "#6a9cff"
    primary-foreground: "#0a0a0a"
    ring: "#6a9cff"
    row-open: "#0a1c47"
    secondary: "#05216d"
    secondary-foreground: "#fafafa"
    sidebar: "#0d0f13"
    sidebar-accent: "#262626"
    sidebar-accent-foreground: "#ffffff"
    sidebar-border: "#ffffff1a"
    sidebar-foreground: "#ffffff"
    sidebar-primary: "#6a9cff"
    sidebar-primary-foreground: "#0a0a0a"
    sidebar-ring: "#6a9cff"
    success: "#3dc085"
    success-foreground: "#6fdca5"
    warning: "#ff7a00"
    warning-foreground: "#ffcfb4"
typography:
  xs:
    fontFamily: "Inter"
    fontSize: 12px
  sm:
    fontFamily: "Inter"
    fontSize: 14px
  base:
    fontFamily: "Inter"
    fontSize: 16px
  lg:
    fontFamily: "Inter"
    fontSize: 18px
  xl:
    fontFamily: "Inter"
    fontSize: 20px
  2xl:
    fontFamily: "Inter"
    fontSize: 24px
  3xl:
    fontFamily: "Inter"
    fontSize: 30px
  4xl:
    fontFamily: "Inter"
    fontSize: 36px
  5xl:
    fontFamily: "Inter"
    fontSize: 48px
rounded:
  base: 10px
  sm: 4.8px
  md: 6.4px
  lg: 8px
  xl: 11.2px
  2xl: 14.4px
  3xl: 17.6px
  4xl: 20.8px
spacing:
  unit: "4px"
---

## Overview

The design system of onehub-inventory, as its design ledgers hold it at 093da68edde2. Product type: not decided; conformance level: not decided.

## Colors

Each role is written light at the top and dark under `dark`. A role that follows another is written as a reference to it, so a change to the one reaches the other.

## Typography

Running text is set in Inter, headings in Inter. The scale is standard.

## Layout

Every distance is a multiple of the spacing unit, 4px.

## Shapes

The base corner radius is 10px; the other steps derive from it.

## Do's and Don'ts

- Do take every colour, size and corner from these tokens.
- Don't write a value these tokens do not hold: ask the owner of the ledgers for a decision.
