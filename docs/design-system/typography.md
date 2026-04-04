# Typography

## Font Stack

| Role | Font | Weight | CSS Variable |
|------|------|--------|--------------|
| Body / UI | **DM Sans** | 400, 500, 600, 700 | `--font-geist-sans` |
| Code / Mono | **JetBrains Mono** | 400, 500 | `--font-geist-mono` |

Fonts are loaded via `next/font/google` in `src/app/layout.tsx` and applied via CSS variables that map to the existing `--font-geist-sans` and `--font-geist-mono` conventions.

### Why DM Sans?

- Geometric sans-serif with warm, approachable character
- Excellent readability at small sizes (data tables, labels)
- Distinctive enough to avoid "generic AI" feel while staying professional
- Good number rendering — important for financial data

### Why JetBrains Mono?

- Clean monospace for amounts, IDs, and code snippets
- Ligature support for better readability
- Distinct from body text, creating clear visual hierarchy

## Type Scale

Use Tailwind's built-in text sizes. These are the recommended combinations for BizTrack:

### Page Headlines

```tsx
// Hero / landing page
<h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight leading-[1.1]">

// Section headers
<h2 className="text-3xl md:text-4xl font-bold tracking-tight">

// Sub-section headers
<h3 className="text-2xl font-semibold">
```

### Dashboard & App UI

```tsx
// Page title
<h1 className="text-2xl font-bold tracking-tight">

// Card title
<h3 className="font-semibold">

// Stat value (large number)
<p className="text-xl font-bold tracking-tight">

// Stat label
<p className="text-xs text-muted-foreground font-medium">

// Table cell
<td className="text-sm">

// Helper / description text
<p className="text-sm text-muted-foreground leading-relaxed">
```

### Monospace / Financial Data

```tsx
// Transaction amount
<span className="font-mono text-sm font-medium">$1,234.56</span>

// ID / reference
<code className="text-xs font-mono text-muted-foreground">TXN-2026-0042</code>

// Code block
<pre className="font-mono text-sm bg-muted p-3 rounded-lg">
```

## Text Colors

| Class | Usage |
|-------|-------|
| `text-foreground` | Primary text (headings, body) |
| `text-muted-foreground` | Secondary text (descriptions, labels, timestamps) |
| `text-primary` | Brand accent text (links, highlighted values) |
| `text-destructive` | Error text, negative values |
| `text-gradient-brand` | Gradient headline text (custom utility) |

## Tracking & Leading

| Context | Tracking | Leading |
|---------|----------|---------|
| Large headlines (3xl+) | `tracking-tight` | `leading-[1.1]` |
| Section headers | `tracking-tight` | default |
| Body text | default | `leading-relaxed` |
| Small labels | default or `tracking-wider` | default |
| Uppercase labels | `tracking-wider` | default |

## Conventions

1. **Use `font-bold` for headings**, `font-semibold` for card titles, `font-medium` for labels
2. **Use `tracking-tight`** on any text `text-2xl` or larger
3. **Use `leading-relaxed`** on paragraph text for readability
4. **Use `text-muted-foreground`** for all secondary/helper text — never raw gray classes
5. **Use `font-mono`** for financial amounts, dates in tables, and IDs
6. **Uppercase labels** use `text-xs uppercase tracking-wider font-semibold`

```tsx
// Badge / section label pattern
<span className="text-xs font-mono text-primary font-semibold tracking-wider">
  STEP 01
</span>

// Uppercase category label
<h4 className="font-semibold text-xs uppercase tracking-wider">
  Product
</h4>
```
