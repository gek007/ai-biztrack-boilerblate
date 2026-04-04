# Color Palette

BizTrack uses oklch color space for perceptually uniform colors. All tokens are defined as CSS variables in `src/app/globals.css`.

## Brand Colors

The primary palette is **emerald-teal** — evoking trust, money, and growth.

### Light Mode

| Token | Value | Usage |
|-------|-------|-------|
| `--primary` | `oklch(0.42 0.1 168)` | Buttons, links, active states, brand accent |
| `--primary-foreground` | `oklch(0.99 0.002 168)` | Text on primary backgrounds |
| `--accent` | `oklch(0.93 0.04 170)` | Hover backgrounds, subtle highlights |
| `--accent-foreground` | `oklch(0.24 0.06 168)` | Text on accent backgrounds |

### Dark Mode

| Token | Value | Usage |
|-------|-------|-------|
| `--primary` | `oklch(0.62 0.14 168)` | Brighter emerald for dark surfaces |
| `--primary-foreground` | `oklch(0.13 0.03 168)` | Text on primary backgrounds |
| `--accent` | `oklch(0.24 0.04 170)` | Subtle highlight on dark surfaces |
| `--accent-foreground` | `oklch(0.85 0.08 168)` | Text on accent backgrounds |

## Surface Colors

### Light Mode

| Token | Value | Usage |
|-------|-------|-------|
| `--background` | `oklch(0.985 0.002 250)` | Page background (cool off-white) |
| `--foreground` | `oklch(0.145 0.014 256)` | Primary text |
| `--card` | `oklch(1 0 0)` | Card surfaces (pure white) |
| `--card-foreground` | `oklch(0.145 0.014 256)` | Card text |
| `--muted` | `oklch(0.96 0.005 250)` | Disabled backgrounds, subtle fills |
| `--muted-foreground` | `oklch(0.50 0.015 256)` | Secondary/helper text |
| `--secondary` | `oklch(0.955 0.008 75)` | Warm stone for secondary buttons |
| `--secondary-foreground` | `oklch(0.28 0.02 60)` | Text on secondary |

### Dark Mode

| Token | Value | Usage |
|-------|-------|-------|
| `--background` | `oklch(0.13 0.012 256)` | Deep slate background |
| `--foreground` | `oklch(0.96 0.005 250)` | Primary text |
| `--card` | `oklch(0.17 0.014 256)` | Elevated card surfaces |
| `--muted` | `oklch(0.22 0.012 256)` | Subtle fills |
| `--muted-foreground` | `oklch(0.65 0.015 256)` | Secondary text |

## Semantic Colors

| Token | Light | Dark | Usage |
|-------|-------|------|-------|
| `--destructive` | `oklch(0.58 0.22 25)` | `oklch(0.65 0.22 22)` | Errors, delete actions |
| `--success` | `oklch(0.55 0.16 155)` | `oklch(0.62 0.14 168)` | Positive trends, income |
| `--warning` | `oklch(0.75 0.16 75)` | `oklch(0.78 0.14 75)` | Caution states |

## Chrome Colors

| Token | Light | Dark | Usage |
|-------|-------|------|-------|
| `--border` | `oklch(0.91 0.006 250)` | `oklch(1 0 0 / 8%)` | Borders, dividers |
| `--input` | `oklch(0.91 0.006 250)` | `oklch(1 0 0 / 12%)` | Input borders |
| `--ring` | `oklch(0.42 0.1 168)` | `oklch(0.62 0.14 168)` | Focus rings |

## Chart Palette

Used by Recharts via shadcn `chart` component. CSS variables `--chart-1` through `--chart-5`.

### Light Mode
| Token | Value | Suggested Use |
|-------|-------|---------------|
| `--chart-1` | `oklch(0.42 0.1 168)` | Primary series (emerald) |
| `--chart-2` | `oklch(0.60 0.14 230)` | Secondary series (blue) |
| `--chart-3` | `oklch(0.70 0.14 75)` | Tertiary series (amber) |
| `--chart-4` | `oklch(0.55 0.20 320)` | Quaternary series (purple) |
| `--chart-5` | `oklch(0.58 0.22 25)` | Quinary series (red) |

### Dark Mode
| Token | Value | Suggested Use |
|-------|-------|---------------|
| `--chart-1` | `oklch(0.62 0.14 168)` | Primary series |
| `--chart-2` | `oklch(0.55 0.18 260)` | Secondary series |
| `--chart-3` | `oklch(0.78 0.14 75)` | Tertiary series |
| `--chart-4` | `oklch(0.65 0.22 310)` | Quaternary series |
| `--chart-5` | `oklch(0.65 0.22 22)` | Quinary series |

## Usage in Code

```tsx
// Tailwind classes (preferred)
<div className="bg-primary text-primary-foreground" />
<div className="bg-card border" />
<p className="text-muted-foreground" />

// CSS variables (when needed in JS)
style={{ color: 'var(--primary)' }}

// Semantic colors
<Badge className="bg-success text-success-foreground">+12.5%</Badge>
<Badge className="bg-destructive text-white">-3.2%</Badge>
```

## Custom Utility Classes

Defined in `globals.css`:

| Class | Description |
|-------|-------------|
| `.text-gradient-brand` | Emerald gradient text for headlines |
| `.bg-grid-pattern` | Subtle grid background for hero sections |
| `.glow-primary` | Box-shadow glow effect for CTAs |
| `.stagger-1` through `.stagger-6` | Animation delay classes (100ms increments) |
