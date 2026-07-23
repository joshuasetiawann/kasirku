# Design System: Kasirku

## Configuration
| Dial | Level |
|------|-------|
| Creativity | 5 — Professional, clean, trust-worthy. Balanced between function and polish |
| Density | 7 — Cockpit-dense. POS system requires data visibility — products, cart, transactions, inventory all visible simultaneously |
| Variance | 5 — Balanced offsets for hierarchy. Asymmetric cart vs product grid split |
| Motion Intent | 4 — Subtle hover feedback, entrance cues on list items. Functional, not theatrical |

## 1. Visual Theme & Atmosphere
A professional, data-dense point-of-sale interface designed for daily operational use. The atmosphere is clinical and precise — like a well-organized retail counter. Clean whitespace balanced against information density. Every element serves a function: selling products, tracking inventory, and completing transactions. Trustworthy, efficient, never flashy.

## 2. Color Palette & Roles
- **Canvas White** (#F8FAFC) — Primary background. Cool-neutral, clean retail feel
- **Pure Surface** (#FFFFFF) — Cards, containers, POS product grid items
- **Charcoal Ink** (#0F172A) — Primary text. Slate-900 depth
- **Steel Secondary** (#64748B) — Body text, SKU numbers, metadata
- **Muted Border** (rgba(226,232,240,0.6)) — Card and table borders, 1px structural lines
- **Diffused Shadow** (0 1px 3px rgba(15,23,42,0.08)) — Subtle card elevation for POS grid items
- **Surface Accent** (#F1F5F9) — Secondary surfaces, input backgrounds, table headers
- **Signal Green** (#059669) — Success states, PAID badges, positive indicators
- **Warning Amber** (#D97706) — Low stock warnings, pending states
- **Danger Red** (#DC2626) — OUT OF STOCK, voided transactions, errors

### Banned
- Pure black (#000000)
- Neon/glow effects on any component
- Purple/violet gradients
- Oversaturated accents above 80%

## 3. Typography Rules
- **Display/Headers:** `Inter` (functional, wide language support for Indonesian) — Weight 700–800, track-tight (-0.015em). Not screaming. Hierarchy through weight and size
- **Body:** `Inter` — Weight 400–500, 1rem–0.875rem scale. Clean readability for product names and prices
- **Mono:** `JetBrains Mono` — For receipt numbers, barcodes, transaction IDs, prices in tables
- **Scale:** Page titles at 1.25rem–1.5rem. Card headers at 0.9375rem–1rem. Body at 0.875rem. Small metadata at 0.75rem–0.8125rem
- **Dashboard constraint:** Sans-Serif exclusively. No serif anywhere

## 4. Component Stylings
- **Buttons:** Flat surfaces with rounded corners (0.75rem). Primary: Signal Green fill with white text, hover darkens 10%. Secondary: ghost/outline with Slate border. Active state: scale(0.97) for tactile push. Touch target minimum 44px
- **Cards (POS Product Grid):** White fill, rounded corners (0.75rem), whisper shadow. Internal padding 0.75rem. Used to create a tactile shopping grid. Hover: subtle shadow lift and scale(1.02)
- **Cards (Dashboard):** White fill, rounded corners (0.75rem), 1px border. Used for KPI metrics and chart containers
- **Inputs:** Light Surface Accent background (#F1F5F9), rounded (0.5rem), focus ring in Signal Green (2px). No floating labels. Barcode/scan input: monospace font, prominent border
- **Tables:** Clean header row with Surface Accent background. Row dividers (1px, Muted Border). Hover highlight on rows. Right-aligned numbers for prices/quantities
- **Navigation (Sidebar):** Dark background (#0F172A), active item highlighted with left border accent in Signal Green. Icons in SVG. Clean, professional
- **Modals:** Centered overlay with backdrop blur. Rounded corners (1rem). Maximum height with scroll for long content
- **Badges:** Pill-shaped (full rounded), small text (0.6875rem), bold weight. Green for active/PAID, Amber for LOW, Red for OUT/VOIDED
- **Loaders:** Skeletal shimmer matching card dimensions. No circular spinners
- **Empty States:** Clear "Belum ada data" messaging with contextual icon

## 5. Layout Principles
- **POS Layout:** Left side (2/3) = product grid with search/filter. Right side (1/3) = sticky cart with totals and payment buttons. This asymmetric split maximizes scan efficiency
- **Dashboard:** KPI row (5 metrics) + charts (2-column) + recent transactions + low stock alerts
- **Grid-First:** CSS Grid for product listings and dashboard cards. Responsive collapse on smaller screens
- **Containment:** max-width 1280px centered for dashboard pages. POS is full-width for maximum product visibility
- **No overlapping:** Clean spatial zones for every component. Cart sidebar is separate from product grid
- **Sticky Elements:** Cart sidebar sticks on scroll. Header bar stays fixed at top

## 6. Motion & Interaction
- **Hover Feedback:** Cards lift slightly (translateY(-2px) + shadow deepen). Buttons darken. Rows highlight
- **Button Press:** scale(0.97) active state for tactile feedback
- **Cart Updates:** Brief highlight animation when items are added/removed
- **Page Transitions:** Fade-in on page change. Staggered card reveals in grids
- **Modal:** Fade in with backdrop blur. Scale entrance (0.95→1)
- **Toast Notifications:** Slide in from top-right. Auto-dismiss with fade-out
- **Rules:** Animate only transform and opacity. 200ms–300ms duration with ease-out. Never animate top/left/width/height

## 7. Responsive Rules
- **Mobile (< 768px):** Single column layout. Cart moves below product grid. Full-width buttons. Sidebar collapses to hamburger
- **Tablet (768–1024px):** 2-column product grid. Cart remains sidebar
- **Desktop (> 1024px):** Full layout. 4-column product grid in POS
- **Touch Targets:** Minimum 44px for all interactive elements
- **Typography:** Scales down proportionally. Body never below 0.8125rem on mobile

## 8. Anti-Patterns (Banned)
- No emojis in UI (use SVG icons only)
- No neon glows or box-shadow glow effects
- No pure black (#000000)
- No overlapping elements
- No AI copywriting clichés ("Elevate", "Seamless", "Unleash", "Next-Gen")
- No circular loading spinners
- No generic placeholder text
- No centered hero layouts (this is a dashboard, not a marketing site)
- No 3-column equal card feature rows
- No custom mouse cursors
