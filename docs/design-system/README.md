# BizTrack Design System

A refined financial editorial design system built on shadcn/ui + Tailwind CSS 4. Emerald-teal accent palette conveying trust, growth, and professionalism.

## Quick Reference

- [Color Palette](./colors.md)
- [Typography](./typography.md)
- [Components & Patterns](./components.md)
- [Layout & Spacing](./layout.md)

## Design Principles

1. **Clarity over decoration** — Financial data must be instantly readable. Every visual element serves a purpose.
2. **Trust through restraint** — Clean surfaces, consistent spacing, and a muted palette with one strong accent color.
3. **Dark and light parity** — Both themes are first-class citizens. Never design for one and adapt the other.
4. **Progressive disclosure** — Show summary first, details on demand. Dashboards lead, drill-downs follow.

## Tech Stack

| Layer | Tool |
|-------|------|
| CSS Framework | Tailwind CSS 4 (`@theme inline` syntax) |
| Component Library | shadcn/ui (new-york style) |
| Icons | lucide-react |
| Charts | Recharts via shadcn `chart` component |
| Dark Mode | next-themes (class strategy) |
| Fonts | DM Sans (body) + JetBrains Mono (code/mono) |

## File Map

| File | Purpose |
|------|---------|
| `src/app/globals.css` | All CSS variables, theme tokens, utility classes |
| `src/app/layout.tsx` | Font loading, metadata, theme provider |
| `src/components/ui/` | shadcn/ui primitives |
| `src/components/biztrack/` | Domain-specific BizTrack components |
| `src/components/site-header.tsx` | Global header with branding |
| `src/components/site-footer.tsx` | Global footer |
