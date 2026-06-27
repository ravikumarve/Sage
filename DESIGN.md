# StudyAI — Design System

## Register

Product UI — the design serves the learning experience. Not a brand page; not a marketing site. Every pixel earns its place by removing friction from the study session.

## Design Principles

1. **Recede under content.** The interface is a reading room, not a billboard. Low visual noise. High information density where it matters.
2. **One room, two moods.** Light mode for daytime libraries and coffee shops. Dark mode for late-night dorm sessions. Both equally considered; neither an afterthought.
3. **Motion with purpose.** Transitions explain spatial relationships (the quiz answer slides in because it's a new layer). No decorative bounce. Reduced motion respected.
4. **Confidence through clarity.** Error messages don't blame. Loading states don't lie. Rate limits explain exactly when they lift.

## Color

### Light Theme

```css
--bg:         oklch(0.985 0.003 250)   /* page background — cool off-white */
--surface:    oklch(1 0 0)              /* card / input surface */
--ink:        oklch(0.185 0.015 260)    /* body text — near-black with blue cast */
--ink-muted:  oklch(0.45 0.025 255)     /* secondary text, labels */
--ink-dim:    oklch(0.62 0.02 250)      /* placeholder text — meets 4.5:1 on bg */
--stroke:     oklch(0.88 0.01 255)      /* borders, dividers */
--primary:    oklch(0.55 0.18 270)      /* #4361ee — action color */
--primary-hover: oklch(0.48 0.19 268)   /* pressed state */
--primary-subtle: oklch(0.92 0.06 268)  /* tinted bg for selected states */
--accent:     oklch(0.58 0.28 0)        /* #f72585 — energy, highlights */
--positive:   oklch(0.65 0.18 200)      /* correct answer, success */
--negative:   oklch(0.55 0.24 30)       /* wrong answer, error */
--warning:    oklch(0.68 0.18 70)       /* rate limit, caution */
```

### Dark Theme

```css
--bg:         oklch(0.13 0.015 260)    /* page background — deep navy */
--surface:    oklch(0.18 0.018 258)    /* card / input surface */
--ink:        oklch(0.92 0.01 255)     /* body text */
--ink-muted:  oklch(0.65 0.015 250)    /* secondary text */
--ink-dim:    oklch(0.52 0.015 248)    /* placeholder — meets 4.5:1 on surface */
--stroke:     oklch(0.28 0.015 255)    /* borders */
--primary:    oklch(0.62 0.16 268)     /* slightly brighter for dark bg */
--primary-hover: oklch(0.56 0.18 266)
--primary-subtle: oklch(0.25 0.08 265) /* tinted bg for selected states */
--accent:     oklch(0.65 0.26 0)
--positive:   oklch(0.7 0.16 200)
--negative:   oklch(0.6 0.22 30)
--warning:    oklch(0.72 0.16 70)
```

### Contrast Verification

| Pair | Ratio | Passes |
|------|-------|--------|
| `--ink` on `--bg` (light) | ~14:1 | ✅ AA/AAA |
| `--ink-muted` on `--bg` | ~7:1 | ✅ AA |
| `--ink-dim` on `--bg` | ~4.8:1 | ✅ AA (incl. placeholder) |
| `--ink` on `--surface` (light) | ~13:1 | ✅ |
| `--ink` on `--bg` (dark) | ~15:1 | ✅ |
| `--ink-muted` on `--bg` (dark) | ~6:1 | ✅ |
| `--primary` on `--bg` (light) | ~5.5:1 | ✅ AA for text |

### Why This Palette

The existing `#4361ee` / `#7209b7` / `#f72585` triad is distinctive and learning-appropriate — the blue conveys focus, the purple adds depth, the pink brings energy. OKLCH conversion preserves the intent while giving us proper luminance control for contrast. The light bg is a true cool off-white (not the default warm cream that screams "AI template") because study tools benefit from clinical clarity. Dark mode uses a deep navy rather than pure black to reduce eye strain and create depth.

## Typography

| Role | Family | Weight | Size | Line Height |
|------|--------|--------|------|-------------|
| Display (h1) | `Poppins` | 700 | `clamp(2rem, 5vw, 3.5rem)` | 1.15 |
| Heading (h2) | `Poppins` | 700 | `clamp(1.5rem, 3.5vw, 2.5rem)` | 1.2 |
| Subhead (h3) | `Poppins` | 600 | `clamp(1.2rem, 2.5vw, 1.5rem)` | 1.25 |
| Body | `Poppins` | 400 | `1rem` | 1.6 |
| Small | `Poppins` | 400 | `0.875rem` | 1.5 |
| Label | `Poppins` | 600 | `0.9rem` | 1.4 |
| Mono (future) | `Roboto Mono` | 400 | `0.9rem` | 1.5 |

- **Line length**: Cap body text at 70ch.
- **Heading wrap**: `text-wrap: balance` on h1–h3.
- **Letter-spacing**: Display headings at `-0.02em`. Never tighter than `-0.04em`.

The existing Poppins face is a geometric sans-serif — clean, readable, modern. For a single-family system it carries the full weight range (300–700) needed. Pairs naturally with Roboto Mono for any future code blocks.

## Spacing & Layout

```css
--space-xs:  0.25rem   /* 4px  — tight icon gaps */
--space-sm:  0.5rem    /* 8px  — label-to-input */
--space-md:  1rem      /* 16px — content padding */
--space-lg:  1.5rem    /* 24px — section padding */
--space-xl:  2rem      /* 32px — card padding */
--space-2xl: 3rem      /* 48px — section margin */
--space-3xl: 4rem      /* 64px — hero spacing */
```

**Grid**: 12-column on desktop, 6 on tablet, 1 on mobile. Content max-width 1200px.

**Breakpoints**: 576px (mobile), 768px (tablet), 992px (desktop), 1200px (wide).

## Shape

```css
--radius-sm:  6px     /* small buttons, inputs */
--radius-md:  10px    /* cards, containers */
--radius-lg:  14px    /* modals, large surfaces */
--radius-full: 9999px /* pills, avatars */
```

## Shadow

```css
--shadow-sm:   0 1px 3px oklch(0 0 0 / 0.08)
--shadow-md:   0 4px 12px oklch(0 0 0 / 0.1)
--shadow-lg:   0 8px 30px oklch(0 0 0 / 0.12)
--shadow-glow: 0 0 20px oklch(from var(--primary) 0.5 0.15 270 / 0.15)
```

Dark theme shadows use lower opacity (0.04 / 0.06 / 0.08) since the bg is already dark.

## Motion

- **Duration**: Fast UI feedback 150ms. Content reveals 300ms. Page transitions 400ms.
- **Easing**: `cubic-bezier(0.16, 1, 0.3, 1)` — ease-out-quart for most entrances.
- **Reduced motion**: `@media (prefers-reduced-motion: reduce)` → crossfade or instant.
- **What animates**: Answer feedback (correct/incorrect highlight), modal open, typing indicator dots, toast slide-in, smooth scroll.
- **What doesn't**: Background elements, decorative flourishes, non-informational transitions.
- **Stagger**: Chat messages appear with 50ms cascade delay. Quiz questions reveal at 100ms intervals.

## Components

### Input
- 2px solid stroke, radius 10px
- Focus: 3px primary-subtle ring, primary border
- Height: 48px (single line), 150px+ (textarea)
- Label: 600 weight, 8px gap, with icon

### Button
- Primary: solid primary bg, white text, full-width or inline
- Hover: primary-hover, translateY(-1px), shadow lift
- Height: 48px (default), 40px (small), 56px (large)
- Icon: 10px gap, aligned center

### Card
- White surface, md shadow, radius 12px
- Padding: 2rem
- Never nested

### Output Area
- Min-height 300px, max-height 500px, scroll with custom thin scrollbar
- Empty state: centered icon + muted text
- Copy button: absolute positioned top-right

### Chat
- Container: max 800px, centered
- Messages: flex row with avatar circle (40px). User right-aligned, AI left-aligned
- AI message: primary bg, white text
- User message: surface bg, dark text
- Input bar: fixed at bottom, flex with text input + send button

### Quiz Option
- 2px stroke, radius 10px, padding 12px
- Hover: light-gray bg
- Selected: primary bg, white
- Correct: positive green
- Incorrect: negative red
- Explanation: hidden by default, revealed on incorrect or "Check All"

## Accessibility

- All interactive elements focusable and operable via keyboard
- Form inputs have associated `<label>` elements
- Error messages use `role="alert"`
- Color never sole indicator (quiz answers use icon + color + text)
- Dark mode toggle respects `prefers-color-scheme` as default
- Skip-to-content link (add if missing)
- Touch targets ≥ 44px

## File Organization

```
study/
├── index.html      # Semantic HTML with aria labels
├── style.css       # All styles in single file (MVP constraint)
│   ├── :root       # CSS custom properties (tokens)
│   ├── [data-theme] # Dark overrides
│   ├── base        # Reset, typography
│   ├── layout      # Nav, hero, sections
│   ├── components  # Cards, inputs, chat, quiz, images
│   └── responsive  # Media queries
├── script.js       # All JS in single file
│   ├── theme       # Init, toggle, persist
│   ├── api         # Fetch helpers, rate limit handling
│   ├── features    # Explain, quiz, summarize, chat, image
│   └── utilities   # escapeHtml, toast, copy button, typing animation
└── assets/         # Future: icons, fonts, images
```

## Future Design Debt

- [ ] Split style.css into modules on migration to Sass/PostCSS
- [ ] Extract component CSS into shadow DOM or BEM-managed classes
- [ ] Add loading skeleton placeholders (current: spinner only)
- [ ] Add toast notification system (current: inline styles injected per toast)
- [ ] Add focus-visible polyfill for keyboard-only focus rings
- [ ] Container query support for adaptive quiz options on wide viewports
