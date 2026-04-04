# Components & Patterns

## Installed shadcn/ui Components

All components live in `src/components/ui/` and follow the new-york style variant.

### Core UI
| Component | File | Usage |
|-----------|------|-------|
| Button | `button.tsx` | Actions, CTAs, form submits |
| Card | `card.tsx` | Content containers, stat cards |
| Badge | `badge.tsx` | Status indicators, labels, tags |
| Input | `input.tsx` | Text inputs |
| Label | `label.tsx` | Form labels |
| Textarea | `textarea.tsx` | Multi-line input |
| Separator | `separator.tsx` | Visual dividers |

### Forms & Selection
| Component | File | Usage |
|-----------|------|-------|
| Form | `form.tsx` | React Hook Form integration |
| Select | `select.tsx` | Dropdown selection |
| Checkbox | `checkbox.tsx` | Toggle options |
| Switch | `switch.tsx` | On/off toggles |
| Calendar | `calendar.tsx` | Date picker base |
| Popover | `popover.tsx` | Floating content (date picker wrapper) |
| Command | `command.tsx` | Combobox, search-select |

### Feedback & Overlay
| Component | File | Usage |
|-----------|------|-------|
| Dialog | `dialog.tsx` | Modals, confirmations |
| Alert Dialog | `alert-dialog.tsx` | Destructive confirmations |
| Sheet | `sheet.tsx` | Side panels, mobile nav |
| Tooltip | `tooltip.tsx` | Hover hints |
| Sonner/Toast | `sonner.tsx` | Notifications |
| Progress | `progress.tsx` | Upload progress bars |
| Skeleton | `skeleton.tsx` | Loading placeholders |
| Spinner | `spinner.tsx` | Loading indicator |

### Data Display
| Component | File | Usage |
|-----------|------|-------|
| Table | `table.tsx` | Transaction lists, reports |
| Tabs | `tabs.tsx` | View switching |
| Chart | `chart.tsx` | Recharts wrapper (theme-aware) |
| Scroll Area | `scroll-area.tsx` | Scrollable containers |
| Pagination | `pagination.tsx` | List navigation |

### Navigation
| Component | File | Usage |
|-----------|------|-------|
| Dropdown Menu | `dropdown-menu.tsx` | User menu, action menus |
| Avatar | `avatar.tsx` | User profile images |
| Mode Toggle | `mode-toggle.tsx` | Light/dark/system switch |

## BizTrack Component Patterns

### Stat Card

Used on the dashboard to display KPIs.

```tsx
<Card>
  <CardContent className="p-4 space-y-1">
    <p className="text-xs text-muted-foreground font-medium">Revenue</p>
    <p className="text-2xl font-bold tracking-tight">$24,580</p>
    <p className="text-xs font-medium text-primary">+12.5%</p>
  </CardContent>
</Card>
```

### Feature Card (with hover)

Used on the landing page for feature showcases.

```tsx
<div className="group relative rounded-xl border bg-card p-6 transition-all hover:shadow-lg hover:shadow-black/5 dark:hover:shadow-black/20 hover:-translate-y-0.5">
  <div className="mb-4 inline-flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
    <Icon className="h-5 w-5" />
  </div>
  <h3 className="font-semibold mb-2">Title</h3>
  <p className="text-sm text-muted-foreground leading-relaxed">Description</p>
</div>
```

### Empty State

For views with no data.

```tsx
<div className="flex flex-col items-center justify-center py-16 text-center">
  <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mb-4">
    <Icon className="h-6 w-6 text-muted-foreground" />
  </div>
  <h3 className="font-semibold mb-1">No transactions yet</h3>
  <p className="text-sm text-muted-foreground mb-4">
    Start by adding your first income or expense.
  </p>
  <Button>Add transaction</Button>
</div>
```

### Filter Bar

Horizontal bar above data tables.

```tsx
<div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
  <Input placeholder="Search transactions..." className="sm:max-w-xs" />
  <Select>...</Select>
  <Popover>
    <PopoverTrigger asChild>
      <Button variant="outline" size="sm">Date range</Button>
    </PopoverTrigger>
    <PopoverContent><Calendar /></PopoverContent>
  </Popover>
  <Button variant="outline" size="sm">Export</Button>
</div>
```

### Page Header

Standard pattern for app pages.

```tsx
<div className="flex items-center justify-between">
  <div>
    <h1 className="text-2xl font-bold tracking-tight">Transactions</h1>
    <p className="text-sm text-muted-foreground">
      Manage your income and expenses
    </p>
  </div>
  <Button>
    <Plus className="h-4 w-4 mr-2" />
    Add transaction
  </Button>
</div>
```

## Button Variants Usage

| Variant | When to Use |
|---------|-------------|
| `default` | Primary actions (save, create, submit) |
| `outline` | Secondary actions (cancel, filter, export) |
| `ghost` | Tertiary actions, navigation links |
| `destructive` | Delete, remove, dangerous actions |
| `secondary` | Alternative primary actions |
| `link` | Inline text links |

## Icon Conventions

Use **lucide-react** icons. Standard sizes:

| Context | Size |
|---------|------|
| Button inline | `h-4 w-4` |
| Card icon (small) | `h-5 w-5` |
| Feature/step icon | `h-6 w-6` |
| Empty state | `h-6 w-6` to `h-8 w-8` |
| Navigation | `h-4 w-4` to `h-5 w-5` |

### Key Icons for BizTrack

| Concept | Icon |
|---------|------|
| Brand / Logo | `Landmark` |
| Dashboard | `LayoutDashboard` |
| Transactions | `ArrowLeftRight` |
| Income | `TrendingUp` |
| Expense | `TrendingDown` |
| Documents | `FileText` |
| Reports | `BarChart3` |
| Settings | `Settings` |
| Upload | `Upload` |
| Receipt | `Receipt` |
| Search | `Search` |
| Add | `Plus` |
| Delete | `Trash2` |
| Edit | `Pencil` |
| Filter | `Filter` |
| Export | `Download` |
