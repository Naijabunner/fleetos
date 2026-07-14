# Color Scheme

**Version:** 2.0 (working draft)
**Last updated:** July 2026

FleetOS uses a dark-first, earthy neutral palette. Light cream/sage tones carry primary actions and elevated surfaces against near-black canvases.

Canonical tokens live in `apps/frontend/src/app/globals.css`.

---

## 1. Brand palette

| Name | Hex | RGB | Role |
|---|---|---|---|
| Healing Springs | `#E3E2C3` | 227, 226, 195 | Primary accent / CTA / soft highlights |
| Swing Sage | `#C1C1A9` | 193, 193, 169 | Secondary surfaces, soft cards, success tint |
| Heavy Rain | `#8B8A87` | 139, 138, 135 | Muted text, icons, pending / warning |
| Iron-ic | `#6A6A67` | 106, 106, 103 | Borders, inputs, subdued chrome |
| Dire Wolf | `#272727` | 39, 39, 39 | Elevated surfaces (cards, sidebar, popovers) |
| Distinctive Lack of Hue | `#141413` | 20, 20, 19 | App background / ink |

### Application pattern (dark UI)

| Surface | Token | Hex |
|---|---|---|
| Page background | `background` | `#141413` |
| Card / sheet | `card` | `#272727` |
| Primary button / active control | `primary` | `#E3E2C3` |
| Text on primary | `primary-foreground` | `#141413` |
| Soft content panels | `secondary` | `#C1C1A9` |
| Muted labels on dark | `muted-foreground` | `#8B8A87` |
| Borders / inputs | `border` / `input` | `#6A6A67` |

Primary actions always use **dark ink on light cream** (`#141413` on `#E3E2C3`). Do not put white text on Healing Springs or Swing Sage.

---

## 2. Semantic mapping

Settlement lifecycle colors stay inside the brand six so status chrome matches the rest of the product.

| Semantic role | Color | Used for |
|---|---|---|
| **Primary / CTA** | Healing Springs `#E3E2C3` | Login, submit, confirm, active toggles, FAB-style emphasis |
| **Secondary surface** | Swing Sage `#C1C1A9` | Soft summary bars, secondary cards, success backgrounds |
| **Warning / Pending** | Heavy Rain `#8B8A87` | Draft / submitted badges, pending remittance indicators |
| **Success / Positive** | Swing Sage `#C1C1A9` | Collected / paid / completed fills |
| **Success — highlight** | Healing Springs `#E3E2C3` | Strong positive callouts, completed emphasis |
| **Destructive / Void** | Distinctive Lack of Hue `#141413` + Healing Springs border/text | Void, delete — always pair with a text label |

### Settlement status badge mapping

| Status | Background | Text |
|---|---|---|
| Draft | `#8B8A87` (Heavy Rain) | `#141413` |
| Submitted | `#6A6A67` (Iron-ic) | `#E3E2C3` |
| Collected | `#C1C1A9` (Swing Sage) | `#141413` |
| Paid | `#C1C1A9` (Swing Sage) | `#141413` |
| Completed | `#E3E2C3` (Healing Springs) | `#141413` |
| Void | `#141413` + `1px` `#E3E2C3` border | `#E3E2C3` |

---

## 3. Contrast & accessibility

| Combination | Guidance |
|---|---|
| `#141413` text on `#E3E2C3` / `#C1C1A9` | Preferred for CTAs and badges on light fills |
| `#E3E2C3` text on `#141413` / `#272727` | Preferred for titles and body on dark canvases |
| `#8B8A87` on `#141413` | Secondary/meta text only |
| White on Healing Springs / Swing Sage | **Do not use** — fails contrast |
| Color alone for status | **Do not rely on** — always include a text label |

---

## 4. Do / Don't

- **Do** treat dark (`#141413` / `#272727`) as the default canvas; cream and sage are the accents.
- **Do** put ink (`#141413`) on Healing Springs / Swing Sage for buttons and badges.
- **Do** keep the palette to these six brand colors for chrome, CTAs, and status.
- **Don't** reintroduce warm orange / bright green brand accents.
- **Don't** use Healing Springs as large page background in the default (dark) theme — reserve it for actions and highlights.
- **Don't** invent a seventh accent without updating this doc and `globals.css` together.

---

## 5. CSS variables

Implemented in `apps/frontend/src/app/globals.css` (dark-first `:root`; inverted `.light`).

```css
:root {
  /* Brand */
  --healing-springs: #e3e2c3;
  --swing-sage: #c1c1a9;
  --heavy-rain: #8b8a87;
  --iron-ic: #6a6a67;
  --dire-wolf: #272727;
  --ink: #141413;

  /* Semantic UI */
  --background: var(--ink);
  --foreground: var(--healing-springs);
  --card: var(--dire-wolf);
  --card-foreground: var(--healing-springs);
  --primary: var(--healing-springs);
  --primary-foreground: var(--ink);
  --secondary: var(--swing-sage);
  --secondary-foreground: var(--ink);
  --muted: var(--dire-wolf);
  --muted-foreground: var(--heavy-rain);
  --accent: var(--swing-sage);
  --accent-foreground: var(--ink);
  --destructive: var(--ink);
  --destructive-foreground: var(--healing-springs);
  --warning: var(--heavy-rain);
  --warning-foreground: var(--ink);
  --success: var(--swing-sage);
  --success-foreground: var(--ink);
  --success-tint: var(--healing-springs);
  --success-tint-foreground: var(--ink);
  --border: var(--iron-ic);
  --input: var(--iron-ic);
  --ring: var(--healing-springs);
}
```

### Tailwind

Colors are exposed via `@theme inline` in `globals.css` (`bg-primary`, `text-muted-foreground`, `bg-success`, etc.). Prefer those utilities over raw hex in components.

---

## 6. Light theme

`.light` inverts the canvas (Healing Springs / white-leaning surfaces, ink text, Dire Wolf primary). Use only when an explicit light mode is required; **dark remains the product default**.
