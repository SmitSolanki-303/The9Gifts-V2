---
version: 2.0
name: The9Gifts-design-system
description: A premium, boutique design language for The9Gifts — an elegant e-commerce platform built for high-end customization and corporate gifting. The design aesthetic is heavily inspired by minimalist, modern boutique themes (e.g., Commerza). It relies on clean white canvases, generous whitespace, sharp grid structures, and a highly refined typographic pairing of geometric sans-serif (Inter/Jost) and elegant italic serif (Playfair Display). The layout is airy, letting high-quality product photography take center stage while minimizing heavy UI elements like thick borders, dark gradients, or aggressive drop shadows.

colors:
  primary: '#1A1A1A' # Charcoal Black/Soft Black
  primary-foreground: '#FFFFFF' # White text on Black
  ink: '#1A1A1A'
  on-primary: '#ffffff'
  on-dark: '#ffffff'
  canvas-night: '#1A1A1A'
  canvas-night-elevated: '#2C2C2C'
  canvas-light: '#FFFFFF'
  canvas-cream: '#F7F7F7'
  shade-30: '#d4d4d8'
  shade-40: '#a1a1aa'
  shade-50: '#71717a'
  shade-60: '#52525b'
  shade-70: '#3f3f46'
  hairline-light: '#EAEAEA'
  hairline-dark: '#333333'

typography:
  display-xxl:
    fontFamily: 'Playfair Display, Georgia, serif'
    fontStyle: 'italic'
    fontSize: 96px
    fontWeight: 400
    lineHeight: 1.0
    letterSpacing: -1px
  display-xl:
    fontFamily: 'Playfair Display, Georgia, serif'
    fontStyle: 'italic'
    fontSize: 70px
    fontWeight: 400
    lineHeight: 1.0
    letterSpacing: 0
  display-lg:
    fontFamily: 'Playfair Display, Georgia, serif'
    fontSize: 55px
    fontWeight: 400
    lineHeight: 1.16
    letterSpacing: 0
  heading-xl:
    fontFamily: 'Playfair Display, Georgia, serif'
    fontSize: 28px
    fontWeight: 500
    lineHeight: 1.28
    letterSpacing: 0.42px
  heading-lg:
    fontFamily: 'Inter, Helvetica, Arial, sans-serif'
    fontSize: 24px
    fontWeight: 400
    lineHeight: 1.14
    letterSpacing: 0.36px
  heading-md:
    fontFamily: 'Inter, Helvetica, Arial, sans-serif'
    fontSize: 20px
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: 0.3px
  heading-sm:
    fontFamily: 'Inter, Helvetica, Arial, sans-serif'
    fontSize: 18px
    fontWeight: 500
    lineHeight: 1.25
    letterSpacing: 0.72px
  body-lg:
    fontFamily: 'Inter, Helvetica, Arial, sans-serif'
    fontSize: 18px
    fontWeight: 400
    lineHeight: 1.56
    letterSpacing: 0
  body-md:
    fontFamily: 'Inter, Helvetica, Arial, sans-serif'
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0
  body-strong:
    fontFamily: 'Inter, Helvetica, Arial, sans-serif'
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.5
    letterSpacing: 0
  caption:
    fontFamily: 'Inter, Helvetica, Arial, sans-serif'
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.49
    letterSpacing: 0.28px
  micro:
    fontFamily: 'Inter, Helvetica, Arial, sans-serif'
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.5
    letterSpacing: -0.13px
  eyebrow-cap:
    fontFamily: 'Inter, Helvetica, Arial, sans-serif'
    fontSize: 12px
    fontWeight: 600
    textTransform: 'uppercase'
    lineHeight: 1.2
    letterSpacing: 2px
  code:
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0

rounded:
  xs: 0px
  sm: 4px
  md: 8px
  lg: 12px
  xl: 16px
  pill: 0px # Pill buttons removed in favor of modern rectangles

spacing:
  xxs: 2px
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  xxl: 32px
  huge: 64px
  massive: 120px

components:
  button-primary:
    backgroundColor: '{colors.primary}'
    textColor: '{colors.primary-foreground}'
    typography: '{typography.body-strong}'
    textTransform: 'uppercase'
    letterSpacing: '2px'
    rounded: '{rounded.xs}'
    padding: 14px 32px
  button-outline:
    backgroundColor: 'transparent'
    textColor: '{colors.primary}'
    border: '1px solid {colors.primary}'
    typography: '{typography.body-strong}'
    textTransform: 'uppercase'
    letterSpacing: '2px'
    rounded: '{rounded.xs}'
    padding: 14px 32px
  nav-bar:
    backgroundColor: '{colors.canvas-light}'
    textColor: '{colors.ink}'
    typography: '{typography.body-md}'
    borderBottom: '1px solid {colors.hairline-light}'
    rounded: '{rounded.xs}'
    padding: 20px 32px
  footer:
    backgroundColor: '{colors.canvas-cream}'
    textColor: '{colors.shade-60}'
    typography: '{typography.caption}'
    rounded: '{rounded.xs}'
    padding: 80px 24px
---

## Overview

The9Gifts utilizes a highly refined, premium boutique design system. The core philosophy is **editorial minimalism**. The canvas should feel like a high-end fashion magazine spread. It avoids heavy UI elements, dark gradients, floating pill shapes, and aggressive drop shadows.

Typography is the star of the UI. The interface relies on a strong contrast between the utilitarian, clean **Inter** sans-serif font (used for all body text, UI elements, navigation, and tiny uppercase eyebrows) and the highly elegant, italicized **Playfair Display** serif font (used exclusively for massive hero headlines, section titles, and promotional quotes).

**Key Characteristics:**

- **Monochrome Foundation:** The baseline is pure white and very soft grays. Deep charcoal acts as the primary accent.
- **Rectangular Geometry:** Buttons, inputs, and layout blocks should utilize sharp corners or very subtle rounding (`4px`). The era of the "pill" button is over for this aesthetic.
- **Editorial Typography:** Massive, italicized serif fonts paired with highly tracked, tiny uppercase sans-serifs (e.g., `text-xs uppercase tracking-widest`).
- **Subtle Depth:** Drop shadows are practically non-existent. If depth is needed, use a `1px` border or an extremely soft, diffused `rgba(0,0,0,0.05)` shadow.
- **Micro-interactions:** Hover states should involve subtle opacity fades, slow scaling of background images (`scale-105 duration-700`), or simple underline reveals. Avoid 3D rotations or chaotic bouncing.

## Colors

### Surface

- **Canvas Light** (`{colors.canvas-light}` — `#FFFFFF`): The absolute baseline for 90% of the site.
- **Canvas Cream / Muted** (`{colors.canvas-cream}` — `#F7F7F7`): Used for secondary sections, footer backgrounds, or image placeholders to provide gentle contrast against white.
- **Hairline Light** (`{colors.hairline-light}` — `#EAEAEA`): 1px borders for dividers and grid separators.

### Text & Accents

- **Charcoal / Primary** (`{colors.primary}` — `#1A1A1A`): The main brand color for buttons, active states, and dark sections. It is slightly softer than pure `#000000` to reduce eye strain while maintaining a premium feel.

## Typography

S

### Font Family

- **Serif (Display):** `Playfair Display`. Used for `.font-serif`. Ideal in `.italic`.
- **Sans-Serif (Body & UI):** `Inter`. Used for `.font-sans` and `.font-body`.

### Hierarchy

| Token         | Use                                      | Example Tailwind                                  |
| ------------- | ---------------------------------------- | ------------------------------------------------- |
| Hero Headline | Massive, elegant, italicized hooks       | `font-serif italic text-6xl md:text-8xl`          |
| Section Title | Standard block titles                    | `font-serif italic text-4xl`                      |
| Eyebrow       | Tiny, highly tracked, uppercase lead-ins | `text-xs uppercase tracking-widest font-semibold` |
| Body          | Standard readable body                   | `font-sans text-base text-muted-foreground`       |
| Buttons       | Uppercase, wide tracking                 | `text-xs uppercase tracking-widest font-bold`     |

## Layout & Spacing

### Whitespace Philosophy

Whitespace is the ultimate indicator of luxury. Hero sections, promotional blocks, and product grids should have massive padding (`py-16`, `py-24`). Do not cramp elements together. Let the products breathe.

### Grid Systems

Use clean CSS grids. Tabbed interfaces, split 50/50 promo blocks, and 4-column product displays should be perfectly aligned without borders between them, or with very thin 1px dividers.

## Components

### Buttons

Buttons should be sharp (`rounded-none` or `rounded-sm`).
Primary buttons should be solid Charcoal (`bg-foreground text-background`).
Secondary buttons should be transparent with a thin border (`border border-foreground text-foreground`).

### Images

Images should be edge-to-edge within their containers. Never use thick borders around images. Use aspect ratios (e.g., `aspect-[4/5]`, `aspect-square`) to enforce perfect alignment in grids. Ensure `sizes` props are always present on Next.js `<Image fill />` components.

## Theme Strategy

While dark mode is supported natively, the default and preferred aesthetic for The9Gifts is **Light Mode**. If dark mode is utilized, it should invert the Charcoal and White strictly, without introducing harsh neons or aggressive gradients.

## Do's and Don'ts

### Do

- Use sharp rectangles or very small border radii.
- Mix italic Serifs with uppercase tracked Sans-Serifs.
- Use massive amounts of padding and whitespace.
- Rely on high-quality product photography with subtle zoom-on-hover effects.

### Don't

- Don't use heavy drop shadows.
- Don't use "pill" shaped buttons (`rounded-full` or `rounded-pill`).
- Don't use chaotic 3D animations or layout jumps.
- Don't use thick borders or heavy gradient backgrounds.
