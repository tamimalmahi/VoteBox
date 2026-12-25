---
name: "VoteBox — Civic Trust Design System"
description: "Minimal, high-trust civic-tech design system for VoteBox, an anonymous mobile-first voting and polling platform with Light and Dark modes."
---

## Overview

VoteBox is an instant, zero-sign-up anonymous voting and polling platform built for high-trust group decisions—from university class elections and tour planning to team polls. The interface embodies a **Minimalist & Technical** aesthetic inspired by Linear, Vercel, and Notion: crisp typography, generous whitespace, hairline borders, and calm surfaces that keep focus on the ballot.

Every design decision reinforces the core privacy promise: **who voted** can be visible, while **who voted for what** is always strictly anonymous and encrypted. Touch targets are large and comfortable for mobile users opening shared links from WhatsApp or Messenger, with seamless Light Mode and Dark Mode support and bilingual (`EN | বাংলা`) navigation.

## Colors

The palette pairs a high-trust **Cobalt Blue** primary with cool slate neutrals and explicit semantic status colors. Surfaces step subtly from pure white (`surface-container-lowest`) to cool tinted containers in Light Mode, and from deep obsidian (`#0C0E16`) to slate charcoal in Dark Mode—never pure `#000000`.

- **Primary:** Cobalt Blue (`#0037B0` in Light, `#B7C4FF` in Dark) anchors primary actions, selected ballot states, and active navigation.
- **Status & Trust:** Emerald Green (`success` / `success-container`) communicates verified receipts and live active polls; Amber (`warning` / `warning-container`) highlights secret admin link warnings; Crimson (`error`) marks destructive actions and blocked states.
- **Neutrals & Borders:** Subtle hairline borders (`outline-variant`) define card boundaries without heavy drop shadows.

```yaml
colors:
  success: "#15803D"
  on-success: "#FFFFFF"
  success-container: "#DCFCE7"
  on-success-container: "#14532D"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#78350F"
  light:
    primary: "#0037B0"
    on-primary: "#FFFFFF"
    primary-container: "#1D4ED8"
    on-primary-container: "#FFFFFF"
    secondary: "#4D5B94"
    on-secondary: "#FFFFFF"
    secondary-container: "#E0E7FF"
    on-secondary-container: "#1E293B"
    tertiary: "#7F2500"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FFDBCF"
    on-tertiary-container: "#5C1900"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FAF8FF"
    on-background: "#1A1B23"
    surface: "#FAF8FF"
    surface-dim: "#D9D9E5"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F3F2FE"
    surface-container: "#EDEDF9"
    surface-container-high: "#E8E7F3"
    surface-container-highest: "#E2E1ED"
    on-surface: "#1A1B23"
    surface-variant: "#E0E1F4"
    on-surface-variant: "#434655"
    outline: "#747686"
    outline-variant: "#C4C5D7"
    inverse-surface: "#2E3039"
    inverse-on-surface: "#F0F0FB"
    inverse-primary: "#B7C4FF"
  dark:
    primary: "#B7C4FF"
    on-primary: "#002682"
    primary-container: "#1D4ED8"
    on-primary-container: "#FFFFFF"
    secondary: "#B7C4FF"
    on-secondary: "#1D2C63"
    secondary-container: "#35437B"
    on-secondary-container: "#E0E7FF"
    tertiary: "#FFB59C"
    on-tertiary: "#5C1900"
    tertiary-container: "#832700"
    on-tertiary-container: "#FFDBCF"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#11131B"
    on-background: "#E2E1ED"
    surface: "#11131B"
    surface-dim: "#11131B"
    surface-bright: "#282932"
    surface-container-lowest: "#0C0E16"
    surface-container-low: "#1A1B23"
    surface-container: "#1E1F27"
    surface-container-high: "#282932"
    surface-container-highest: "#33343D"
    on-surface: "#E2E1ED"
    surface-variant: "#434655"
    on-surface-variant: "#C4C5D7"
    outline: "#8E90A0"
    outline-variant: "#434655"
    inverse-surface: "#E2E1ED"
    inverse-on-surface: "#2E3039"
    inverse-primary: "#2151DA"
```

## Typography

VoteBox uses **Alata** for crisp geometric headings, **Instrument Sans** for highly legible UI copy and ballot options, and **Source Code Pro** for verification receipt hashes (`#VB-9F4A-2026`), room PINs, and countdown timers (`tabular-nums`).

```yaml
typography:
  display-lg:
    fontFamily: "Alata"
    fontSize: 40px
    fontWeight: 400
    lineHeight: 48px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Alata"
    fontSize: 28px
    fontWeight: 400
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Alata"
    fontSize: 24px
    fontWeight: 400
    lineHeight: 30px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "Alata"
    fontSize: 20px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  title-sm:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.3px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
```

## Layout & Spacing

Mobile-first **390px Fluid Grid** with `16px` page margins (`page-margin`), `12px`–`16px` vertical rhythm between cards, and generous `48px`+ touch targets on all buttons, radio/checkbox rows, and toggles. On wider viewports (`md:` / `lg:`), content centers cleanly within a max-width container (`720px` for focused ballot flows, `1080px` for landing and creator dashboard).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 16px
```

## Elevation & Depth

VoteBox uses **Low-Contrast Outlines & Tonal Layers** rather than heavy drop shadows. Primary cards sit on `surface-container-lowest` (`#FFFFFF` in Light, `#0C0E16` in Dark) with a `1px` `outline-variant` border. Secondary/recessed banners (such as the Privacy Assurance strip or QR container) use `surface-container-low`. Sticky bottom action bars use a crisp top hairline border (`outline-variant`) without blur or glassmorphism.

## Shapes

Rounded, approachable geometry with crisp precision: cards use `16px` (`rounded-lg`), interactive ballot option rows and inputs use `12px` (`rounded-md`), buttons and segmented controls use `10px`–`12px` (`rounded-md`), and status pills/badges use `full` (`9999px`).

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, tactile, and understated. Interactive state changes (selecting a ballot option, toggling Dark Mode or language, copying a receipt hash) respond in `100ms` with `ease-out`. Accordions, tabs, and confirmation sheets enter over `200ms`. Nothing loops or pulses decoratively except live status indicators tied to real-time vote counts.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Calm, transparent, and reassuring. Never hype-driven or jargon-heavy. Explicitly state privacy guarantees in plain language (*"Your identity is never linked to your choice."*).
- **Capitalisation:** Sentence case for headings, form labels, and descriptions; Title Case for primary action buttons (*"Create Voting Room"*, *"Submit Anonymous Vote"*).
- **Terminology:** Always use **Room** (for a poll/election), **Ballot** (for the voting options), **Receipt Code** (for the `#VB-...` verification hash), and **Admin Control Link** (for the secret creator URL).
- **Numbers & Timestamps:** Always apply `tabular-nums` to vote counts, percentages, countdown timers, and receipt hashes.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
