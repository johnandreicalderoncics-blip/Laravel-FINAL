# Apple Design – Ordering System

> Created with `/apple-design init` on 2026-11-14. Source of rules: Human Interface Guidelines (mirror `~/.apple-design/hig`, synced 2026-11-14).

**Scope note.** This is a web app (Laravel 13 + React 19 + Tailwind 4, in `laravel-react-app/`), not a native Apple app. The HIG is used here as a design reference for the web UI. Rules that depend on native APIs (Liquid Glass materials, SF Symbols, Dynamic Type text styles, system components) are translated to web equivalents below or left out. Where a `hig:` rule is cited, it is applied in spirit; the HIG itself does not cover websites.

## Product
- Purpose in one sentence: customers browse products, fill a cart and place orders; staff manage products, stock and orders.
- Primary users & usage context: customers on phones and laptops, in any browser. Admin and employee screens come later.
- Mode: Experience for the storefront (products and imagery lead, few controls on screen). The back office will be Operate (dense tables and forms) and gets its own section when it is designed.
- First surface: **customer storefront** (browse, product detail, cart, checkout, order history).

## Platforms & tech
| Surface | Target | Stack | Role |
|---|---|---|---|
| Phone browser | current Safari, Chrome | React 19, Tailwind 4, Vite | Primary storefront experience |
| Tablet / desktop browser | current Safari, Chrome, Edge, Firefox | same | Wider layouts of the same storefront |
| Native iOS / iPadOS / macOS / watchOS | not planned | – | – |

Liquid Glass: not available (native only). Do not imitate it with heavy blur on content. A light translucent background on the sticky header or bottom bar is acceptable because those are the functional layer (hig:materials).

## Navigation skeleton
- Phone width: bottom bar with 3–4 peer sections (Shop, Cart, Orders, Account). It is for navigation only, never for actions, and stays visible in every section (hig:tab-bars#Best-practices). Checkout is a focused flow that covers it.
- Tablet / desktop width: the same sections move to a top header; product grid gains columns. No hamburger menu while the sections fit.
- Category switching inside Shop: a horizontal filter row or segmented control, not extra bottom-bar items.
- Back office (later): sidebar plus content area.

## Brand within the system
- Palette: Temu's colors (changed on 2026-11-18, replacing Apple system orange). Only the colors are borrowed; no Temu name, logo or artwork.

  | Token | Use | Light | Dark |
  |---|---|---|---|
  | `accent` | Header band, buttons, selected chip outline | `#FB7701` | `#FB7701` |
  | `on-accent` | Text and icons on the orange | `#222222` | `#1A1A1A` |
  | `accent-ink` | Prices, links, low-stock note | `#B94A00` | `#FF9A4D` |
  | `accent-tint` | Selected chip background | `#FFF1E6` | `#3A2414` |
  | `page` / `card` | Grey canvas / white cards | `#F5F5F5` / `#FFFFFF` | `#121212` / `#1C1C1C` |
  | `success` | "In stock", "Added to cart" | `#0A8800` | `#5CCB68` |
  | `danger` | Errors | `#D91C1C` | `#FF6B6B` |

  Text on the orange is dark, not white: white on `#FB7701` measures 2.7:1 and fails the 4.5:1 minimum; `#222222` measures 5.9:1. Bright orange text on white also fails (2.7:1), so prices and links use `accent-ink`, which passes on white (5.2:1), grey (4.8:1) and the tint (4.7:1). Contrast for every pair is listed in `resources/css/app.css`.
- Errors use `danger` and always carry text, never color alone (hig:accessibility#Vision). Don't use orange for warnings, since it already means "interactive".
- One accent only. Don't tint several controls in the same view; the primary action gets the fill, the rest stay neutral.
- Typography: system font stack (`system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`), which renders San Francisco on Apple devices. Replace the `Instrument Sans` entry in `resources/css/app.css`. SF fonts are not shipped as web fonts (Apple's license limits them to designing for Apple platforms).
- Text sizing: sizes in `rem` so the browser's text-size setting scales the UI, the web counterpart of Dynamic Type (hig:typography). Body text is never below the browser default size.
- Iconography: SF Symbols can't be used on the web. Use one open-source outline set throughout (Lucide is the default choice; change here if another is preferred), at one stroke weight.
- App icon: not applicable. Favicon and touch icon to be designed separately.

## Color and appearance
- Light and dark, following the device setting (`prefers-color-scheme`). Every color is a token with a light and a dark value; no raw hex values in components (hig:dark-mode).
- Neutral backgrounds and text come from a small semantic set (page background, raised surface, primary text, secondary text, separator), defined once in the Tailwind theme.
- Product photography carries the color. Surfaces stay neutral.

## Accessibility
- Goal: baseline.
- Contrast: at least 4.5:1 for text up to 17 px-equivalent, 3:1 for text 18 px and above or bold, in both light and dark (hig:accessibility#Vision).
- Touch targets: at least 44×44 px for anything tappable (hig:buttons).
- Keyboard: every control reachable and operable, with a visible focus ring.
- Labels: icon-only buttons (cart, close, quantity steppers) have an accessible name.
- Motion: respect `prefers-reduced-motion`; no information conveyed only by animation (hig:motion).
- Specifics: prices, stock status and order status are always text, not color-only badges.

## System integration
Not applicable to the web app (widgets, Live Activities, complications, App Intents, Sign in with Apple and Apple Pay are not planned). Payment methods in the schema are cash on delivery, GCash, bank transfer and card.

## Resources
- UI kit for reference and mock-ups: iOS and iPadOS UI Kit (Figma), see `resources.py show "ios ui kit"`.
- Icon template: not needed.
- Bezels for marketing or presentation screenshots: iPhone 18 / iPhone 17 (`resources.py download bezels-iphone --accept-license`; DMG files, which need a Mac to open).

## HIG references to load
The platform references (`reference/platforms/*.md`) are mostly native-specific. For this project load the foundations instead: `typography`, `color-and-dark-mode`, `layout-and-spacing`, `accessibility`, `writing-and-privacy`, and `reference/platforms/ios.md` only for navigation patterns.

## Open points
- Exact neutral palette (backgrounds, text, separators) for light and dark.
- Contrast check of text on the orange fill, in both appearances.
- Back-office design context (navigation, density, tables).
- Icon set confirmation (Lucide assumed).

## Decisions (log)
| Date | Decision | Source |
|---|---|---|
| 2026-11-14 | HIG used as guidance for a web UI; no native app planned | init interview |
| 2026-11-14 | Storefront designed first, back office later | init interview |
| 2026-11-14 | Accent = system orange; darker variant for text and links | init interview, hig:color#Specifications |
| 2026-11-18 | Palette changed to Temu's colors; dark text on orange to keep 4.5:1 contrast | user request |
| 2026-11-14 | System font stack instead of Instrument Sans or a web font | init interview |
| 2026-11-14 | Light and dark appearance, following the device | init interview, hig:dark-mode |
| 2026-11-14 | Accessibility goal: baseline | init interview |
