---
name: ARTMARD
description: Dark professional tool — emerald accent on near-black, warm paper content surfaces, DM Mono for numbers.

colors:
  emerald: "#10b981"
  emerald-dark: "#0d9266"
  orange-accent: "#ea6c0a"
  bg-dark: "#1a1a18"
  bg-content: "#f5f4f0"
  surface: "#ffffff"
  surface-2: "#faf9f7"
  border: "#f0ede8"
  text-primary: "#1a1a18"
  text-secondary: "#666666"
  text-muted: "#888888"

typography:
  display: "Syne"
  mono: "DM Mono"
  base-size: "14px"
  nav-size: "13px"
  label-size: "11px"

# Category badge colors
badges:
  plomberie:   { bg: "#bfdbfe", text: "#1e40af" }
  electricite: { bg: "#fef08a", text: "#713f12" }
  peinture:    { bg: "#fde68a", text: "#92400e" }
  carrelage:   { bg: "#bbf7d0", text: "#14532d" }
  menuiserie:  { bg: "#fed7aa", text: "#7c2d12" }
  maçonnerie:  { bg: "#e5e7eb", text: "#374151" }
  isolation:   { bg: "#a5f3fc", text: "#0e7490" }
  chauffage:   { bg: "#fdba74", text: "#9a3412" }
  toiture:     { bg: "#cbd5e1", text: "#334155" }
  mo:          { bg: "#c4b5fd", text: "#4c1d95" }

---

# Design System — ARTMARD

## Registers

The app operates in two registers:

**Shell (nav + sidebar):** Dark `#1a1a18` background, emerald `#10b981` accent for active states and brand. Compact, dense, zero decoration.

**Content (cards + tables):** Warm paper `#f5f4f0` background with white cards. Clean, scannable, data-forward. Numbers always in DM Mono.

## Core principles

1. **Data density over whitespace** — This is a working tool. Tables are compact. Labels are small-caps, uppercase. No hero sections.
2. **Emerald as the single action color** — Only CTAs and active states use `#10b981`. Hover shifts to orange `#ea6c0a` for energy.
3. **DM Mono for all numbers** — Prices, quantities, percentages. Never in Syne.
4. **Badges communicate trade category at a glance** — Each of the 10 BTP categories has a distinct color pair. Never grey for active categories.
5. **No decoration** — No gradients, no shadows heavier than `0 2px 8px rgba(0,0,0,0.06)`, no rounded corners above `8px`.

## Spacing

- Card padding: `20px`
- Form row gap: `12px`
- Section gap: `16px`
- Table cell padding: `8px 12px`

## Component patterns

- **Buttons:** Filled emerald for primary, ghost with `1.5px` border for secondary, small `btn-sm` for table actions.
- **Tables:** Light alternating rows (`#faf9f7`), no heavy grid lines, sticky header.
- **Cards:** `border-radius: 10px`, `border: 1.5px solid #f0ede8`, white background.
- **Dropdowns/combobox:** Emerald border on open, `border-radius: 8px`, `z-index: 200`.
- **Totals bar:** Inline flex, right-aligned amounts in DM Mono, TTC highlighted in orange.

## Anti-patterns to avoid

- Purple/blue gradients
- Glassmorphism
- Cards inside cards
- Heavy drop shadows
- Generic sans-serif for numbers
- Low-contrast text on dark backgrounds
- Decorative icons that don't add meaning
