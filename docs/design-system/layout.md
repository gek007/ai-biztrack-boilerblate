# Layout & Spacing

## Page Structure

### Public Pages (landing, auth)

```
┌─────────────────────────────────────────┐
│ SiteHeader (sticky, backdrop-blur)      │
├─────────────────────────────────────────┤
│                                         │
│ main#main-content                       │
│   └─ Page content                       │
│                                         │
├─────────────────────────────────────────┤
│ SiteFooter                              │
└─────────────────────────────────────────┘
```

### App Pages (authenticated, under `(app)` route group)

```
┌─────────────────────────────────────────┐
│ App Header (branding + user)            │
├─────────┬───────────────────────────────┤
│         │                               │
│ Sidebar │  Page Content                 │
│  (nav)  │   └─ container mx-auto       │
│         │                               │
│         │                               │
├─────────┴───────────────────────────────┤
│ (no footer in app layout)              │
└─────────────────────────────────────────┘
```

## Container

All page content uses Tailwind's `container mx-auto px-4`.

- Max-width is controlled by Tailwind defaults (responsive breakpoints)
- Padding: `px-4` on all sides (16px)
- Centered: `mx-auto`

## Spacing Scale

Use Tailwind spacing utilities consistently:

| Token | Size | Usage |
|-------|------|-------|
| `gap-1.5` | 6px | Tight groupings (icon + text inline) |
| `gap-2` | 8px | Button icon spacing |
| `gap-2.5` | 10px | Logo icon + text |
| `gap-3` | 12px | Form field groups, button groups |
| `gap-4` | 16px | Card grid gaps, section inner spacing |
| `gap-5` | 20px | Feature card grid |
| `gap-6` | 24px | Major section inner spacing |
| `gap-8` | 32px | Footer columns, large groupings |

## Section Spacing

| Context | Padding |
|---------|---------|
| Landing page sections | `py-20 md:py-28` |
| App page top | `pt-6 pb-8` or `py-6` |
| Card content | `p-4` to `p-6` |
| Header height | `h-16` (64px) |
| Footer | `py-10` |

## Border Radius

Defined in globals.css as `--radius: 0.5rem` (8px).

| Token | Size | Usage |
|-------|------|-------|
| `rounded-sm` | 4px | Small chips, inline badges |
| `rounded-md` | 6px | Inputs, small buttons |
| `rounded-lg` | 8px | Cards, dropdowns (default) |
| `rounded-xl` | 12px | Feature cards, modals |
| `rounded-2xl` | 16px | CTA sections, large containers |
| `rounded-full` | 50% | Avatars, dot indicators |

## Responsive Breakpoints

BizTrack is mobile-first. Key breakpoints:

| Breakpoint | Width | Usage |
|------------|-------|-------|
| Default | < 640px | Single column, stacked layout |
| `sm` | 640px | Side-by-side buttons |
| `md` | 768px | 2-column grids, tablet layout |
| `lg` | 1024px | 3-column feature grid, sidebar visible |
| `xl` | 1280px | Max content width |

### Common Responsive Patterns

```tsx
// Grid: 1 col → 2 col → 3 col
className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"

// Grid: 1 col → 2 col → 4 col (stat cards)
className="grid grid-cols-2 md:grid-cols-4 gap-4"

// Stack → row (buttons, filters)
className="flex flex-col sm:flex-row gap-3"

// Text size scale
className="text-4xl sm:text-5xl md:text-6xl"
```

## Z-Index Layers

| Layer | Z-Index | Usage |
|-------|---------|-------|
| Base content | `z-0` | Page content |
| Sticky header | `z-40` | Site header |
| Dropdown/popover | `z-50` | Menus, popovers (handled by Radix) |
| Dialog overlay | `z-50` | Modal backdrops (handled by Radix) |
| Skip link | `z-50` | Accessibility skip-to-content |
| Toast | `z-[100]` | Notifications (handled by Sonner) |

## Shadows

| Class | Usage |
|-------|-------|
| `shadow-xl shadow-black/5` | Dashboard preview, elevated cards (light) |
| `dark:shadow-black/20` | Same cards in dark mode |
| `hover:shadow-lg hover:shadow-black/5` | Card hover states |
| `.glow-primary` | CTA button glow effect |

## Background Patterns

| Class | Description |
|-------|-------------|
| `.bg-grid-pattern` | Subtle 40px grid lines using primary color at 4% opacity. Used behind hero sections. |
| `bg-muted/30` | Subtle section background differentiation |
| `bg-background/80 backdrop-blur-lg` | Sticky header with transparency |

## Accessibility

- **Skip link**: `<a href="#main-content">` hidden by default, visible on focus
- **Focus rings**: `--ring` variable matches primary color
- **Color contrast**: All text combinations meet WCAG 2.1 AA
- **Semantic HTML**: `<header>`, `<main>`, `<footer>`, `<nav>` with ARIA labels
- **Keyboard nav**: All interactive elements are tabbable via Radix UI primitives
