# Brand — Softgurl

_Status: active. Derived from the `SOFTGURL_logo.png` wordmark and verified for WCAG AA._

Softgurl sells premium period-care boxes and a monthly period-care plan in Port
Harcourt, serving South-East and South-South Nigeria. Ordering happens on WhatsApp.

## Audience

Nigerian women, roughly 18–35, overwhelmingly on mobile and often on metered data.
Mobile-first is not a nice-to-have here — it is the primary experience. Keep the
page light, keep tap targets generous, and never hide a primary action behind hover.

## Logo

`assets/logo.png` (640×253, transparent) — a soft rounded script wordmark with a
heart in place of the "o", running pink on the left to purple on the right. Because
the artwork is coloured-on-transparent it sits correctly on both light and dark
surfaces with no variant needed. Never place it on a mid-tone or busy background.

`assets/icon-*.png` — the SG monogram, square-padded, same gradient.

## Colour — official brand book

Five colours, and the contrast maths decides each one's job. These are measured,
not guessed:

| Name | Hex | RGB | On white | Role |
|---|---|---|---|---|
| Deep Femme | `#B01560` | 176, 21, 96 | **6.7:1** | The ink. All accent text, eyebrows, focus ring. |
| Lavender Muse | `#9F61FD` | 159, 97, 253 | 3.8:1 | Large/bold text only. Safe behind white. |
| Blush Pop | `#FF579D` | 255, 87, 157 | **2.96:1** | **Decorative only.** Never text, never behind white. |
| Soft Cloud | `#ABE3FF` | 171, 227, 255 | — | Light tint. Takes dark ink only, never white. |
| Soft Blush | `#FFF7FB` | 255, 247, 251 | — | Page ground. |

Blush Pop is the brand's signature colour and it fails AA in both directions, so
it lives in gradients, orbs, borders, and list markers — never under a word.

Two gradients, both built only from official colours:

- `--grad-cta` — Deep Femme → Lavender Muse. Every button. White passes on both ends.
- `--grad-decor` — Blush Pop → Lavender Muse. Orbs, hairline borders, dots. No text, ever.

Soft Cloud is the release valve. Used on the coverage tags and the insight panel,
it stops the page reading as relentlessly pink and is what makes it feel premium
rather than sugary.

### Themes

**Light is the default and the brand's primary look.** There is deliberately no
`prefers-color-scheme` rule — the site ships light unless the visitor asks for
dark via the header toggle. Their choice is saved to `localStorage` under
`softgurl-theme` and re-applied by a small script in `<head>` before first
paint, so there is never a flash of the wrong theme.

Dark is an explicit `:root[data-theme="dark"]` override. Every translucent
surface is a token (`--panel-1`, `--card-1`, `--edge`, `--glass`, `--solid`…)
precisely so the theme is a single switch rather than a second stylesheet.

Dark values, each checked against its own surface:

| Token | Value | Contrast |
|---|---|---|
| `--bg` / `--surface` | `#151020` / `#221936` | surfaces lighten as they elevate |
| `--text` | `#F4ECFA` | 14.5:1 — softened white, never pure `#FFF` |
| `--muted` | `#C3B2D2` | 8.4:1 |
| `--accent-ink` | `#FF8FBF` | 7.9:1 |
| `--price-ink` | `#C7A6FF` | 8.2:1 |

Shadows switch from warm to pure black on dark — a warm shadow over a dark
ground just reads as mud. The CTA gradient is unchanged in both themes.

One happy consequence of a dark ground: **Blush Pop clears AA there** (5.6:1 on
the card), so the signature colour can carry text in dark mode even though it
never can on white.

If you'd rather the site follow the visitor's system setting instead of
defaulting to light, that's one addition to `styles.css` — copy the
`[data-theme="dark"]` token block into a `@media (prefers-color-scheme: dark)`
rule guarded with `:root:not([data-theme="light"])`.

## Typography

- **Lilita One** — primary. All major headings and product names. Bold, soft,
  instantly recognisable.
- **Agrandir** — secondary, the functional anchor: body copy, sub-headers, and
  navigation. It is a licensed Pangram Pangram face with no free web source, so
  the CSS stack lists it first and falls back to **Outfit** (a geometric sans with
  the closest available match). Drop the licensed `.woff2` files into
  `assets/fonts/` and uncomment the `@font-face` block at the bottom of
  `styles.css` — Agrandir then takes over with no other change.

Fluid display type via `clamp()`; fixed body sizes. Never below 12px.

## Shape and depth

Radii: `28px` sections, `20px` cards, `14px` inner elements, `999px` pills. One
radius per element class — do not mix. Cards use a border *or* a shadow, not both:
raised cards get the shadow, inline cards get the border. Shadows are warm-tinted
(`rgba(79,44,104,…)`), never neutral black on light.

## Motion and depth

The page should read as layered panels floating over a soft ground, never as a
flat document. Four systems create that, and all four are opt-in — they require
BOTH the `js` class and `prefers-reduced-motion: no-preference`:

1. **Parallax ground** — four blurred orbs and a fine grid plane, `position:
   fixed`, driven by one rAF loop and one passive scroll listener. Speeds run
   `0.10 / 0.30 / -0.22 / 0.42 / -0.16`; mixing signs is what sells the depth.
   Transform only, so it never triggers layout.
2. **3D section reveal** — sections rise from `translateZ(-80px) rotateX(5deg)`
   rather than sliding flat, on an expo-out curve.
3. **Child stagger** — cards trail their section by 65ms each, which reads as
   depth rather than as a list animating.
4. **Pointer tilt** — cards lean up to 5° toward the cursor. Past ~6° it stops
   reading as depth and starts reading as a novelty. Desktop pointers only.

Depth is carried by the `--d1`…`--d4` shadow ramp: each level pairs a tight
contact shadow with a wider ambient one. Shadows are warm (`rgba(88,24,69,…)`),
never neutral black.

**Performance guardrails.** The audience is largely on mid-range Android over
metered data, so: `backdrop-filter` is dropped entirely below 1000px (eight
full-width blurred panels is the most expensive thing on the page and is nearly
invisible at these opacities), orb blur eases from 90px to 70px, and the whole
critical path stays around 128KB.

With JavaScript off or reduced motion on, the page renders complete and static —
verified byte-identical to the animated render.

## Voice

Warm, direct, second person. Speak to her, not about her. Short sentences.

- Say "Your period is predictable. Being ready isn't." — not "Poor preparedness."
- Say "We'll get it to you before you need it" — not "Optimised fulfilment."
- Never clinical, never euphemistic, never coy. It's a period, name it.
- Market and revenue language belongs in the deck, not on the page. The one
  exception is the Vision section, which is written for press and partners.
