---
name: CineClub Cinematic
colors:
  background: '#0B0B0C'
  on-background: '#F5F5F7'

  surface: '#111113'
  surface-dim: '#0F1012'
  surface-bright: '#1C1C1F'

  surface-container-lowest: '#09090A'
  surface-container-low: '#131416'
  surface-container: '#1A1B1E'
  surface-container-high: '#222327'
  surface-container-highest: '#2C2D31'

  on-surface: '#F5F5F7'
  on-surface-variant: '#A1A1AA'

  outline: '#303136'
  outline-variant: '#24252A'

  primary: '#F5F5F7'
  on-primary: '#111113'

  primary-container: '#232428'
  on-primary-container: '#F5F5F7'

  secondary: '#A1A1AA'
  on-secondary: '#111113'

  accent: '#7D8CA3'
  on-accent: '#FFFFFF'
  accent-container: '#1E2630'
  on-accent-container: '#D8E2F0'

  error: '#FF6B6B'
  on-error: '#FFFFFF'

  glass: 'rgba(28, 28, 30, 0.72)'

  matte-black: '#0B0B0C'
  graphite: '#1A1B1E'
  titanium: '#7D8CA3'
  soft-white: '#F5F5F7'
  muted-gray: '#8E8E93'

typography:
  display-lg:
    fontFamily: SF Pro Display
    fontSize: 52px
    fontWeight: '600'
    lineHeight: 58px
    letterSpacing: -0.03em

  display-lg-mobile:
    fontFamily: SF Pro Display
    fontSize: 36px
    fontWeight: '600'
    lineHeight: 42px
    letterSpacing: -0.03em

  headline-md:
    fontFamily: SF Pro Display
    fontSize: 30px
    fontWeight: '600'
    lineHeight: 36px

  headline-sm:
    fontFamily: SF Pro Display
    fontSize: 22px
    fontWeight: '600'
    lineHeight: 28px

  title-md:
    fontFamily: SF Pro Text
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px

  body-lg:
    fontFamily: SF Pro Text
    fontSize: 17px
    fontWeight: '400'
    lineHeight: 24px

  body-md:
    fontFamily: SF Pro Text
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 22px

  caption:
    fontFamily: SF Pro Text
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px

  label-sm:
    fontFamily: SF Pro Text
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.01em

rounded:
  sm: 0.5rem
  DEFAULT: 0.875rem
  md: 1rem
  lg: 1.25rem
  xl: 1.75rem
  full: 9999px

spacing:
  unit: 8px
  gutter-mobile: 20px
  gutter-desktop: 32px
  margin-safe: 24px
  section-gap: 48px


```

---

# Brand & Style

This design system is built for a premium movie logging product that feels as if it were designed by Apple for cinephiles.

The personality is:

* precise
* calm
* premium
* modern
* cinematic

The interface should feel invisible, allowing film artwork and metadata to shine while maintaining exceptional usability.

Design language draws inspiration from:

* Apple TV
* Apple Music
* VisionOS
* iOS Settings
* Apple Wallet

The emotional response should be:

**“quiet confidence”**

not

**“editorial nostalgia.”**

---

# Visual Principles

### Minimal Product Design

No decorative flourishes.

No gradients.

No excessive borders.

No visual noise.

Every element should justify its existence.

---

### Depth Through Materials

Depth comes from:

* tonal layering
* translucency
* blur
* spacing

Not:

* heavy shadows
* dramatic contrast
* skeuomorphism

Glass surfaces should feel subtle and dense, similar to Apple navigation bars.

---

# Color Philosophy

This is no longer pure monochrome.

The palette remains restrained but introduces a single premium accent:

**Titanium Blue (#7D8CA3)**

Purpose:

* active states
* progress indicators
* selected chips
* subtle highlights
* interactive feedback

Rules:

* Accent should never dominate posters
* Never use bright saturated blues
* White remains primary for hierarchy

Movie posters are the color.

The UI is the frame.

---

# Typography

Typography should feel product-first, not editorial.

Use:

**SF Pro Display**
for large hierarchy

**SF Pro Text**
for interface content

Fallback:

```css
font-family:
-apple-system,
BlinkMacSystemFont,
"SF Pro Display",
"SF Pro Text",
"Inter",
sans-serif;
```

Rules:

* no serif fonts
* tight hierarchy
* strong spacing consistency
* high readability over stylistic expression

---

# Layout

Layout should feel like Apple system apps.

Desktop:

* centered max width: 1280px
* generous breathing room
* asymmetric poster/detail layouts allowed

Mobile:

* edge-aware
* ergonomic thumb-first interaction
* strong safe-area handling

Grid:

* 8px base system
* strict alignment
* predictable spacing

Whitespace should feel intentional, not empty.

---

# Elevation

Allowed:

* subtle ambient shadow (<6% opacity)
* blur
* tonal separation

Avoid:

* big drop shadows
* glowing borders
* neumorphism

Cards should feel machined, not floating.

---

# Shapes

Soft geometric language.

Cards:
14–18px radius

Buttons:
pill or large rounded rectangle

Posters:
16px radius

Sheets/modals:
22–28px radius

No sharp corners.

No overly bubbly corners.

---

# Components

## Buttons

Primary:

* solid white
* black text
* subtle pressed opacity change

Secondary:

* graphite fill
* white text

Tertiary:

* ghost style

Danger:

* muted red only

---

## Cards

Movie cards should prioritize artwork.

Structure:
poster → title → metadata

Optional hover:

* slight lift
* subtle scale (1.01–1.02)

Never dramatic motion.

---

## Inputs

Style:

* filled dark material
* 1px subtle outline
* soft focus glow OR titanium outline

Apple-like search bars preferred.

---

## Navigation

Bottom nav:

* translucent blurred glass
* floating
* inset from edges
* rounded pill container

Icons:

* thin modern strokes
* SF Symbols style

States:
inactive → muted gray
active → white or titanium

---

## Chips

Genre chips:
default:
dark surface

selected:
titanium background

text:
white

---

## Motion

Motion should feel physical.

Duration:
150–250ms

Curves:
ease-out

Examples:

* smooth sheet transitions
* subtle hover response
* fluid page transitions

No flashy animations.

---

# Product Reference Test

Ask:

**“Would this feel believable next to Apple TV?”**

If no, redesign it.

---

This version will look **10x more premium and modern** than the current one.
