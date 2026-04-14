import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  FileText,
  Landmark,
  Receipt,
  Search,
  Shield,
  TrendingUp,
  Upload,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-mesh-hero bg-noise">
      <div className="absolute inset-0 bg-grid-pattern" aria-hidden="true" />
      <div
        className="absolute -top-32 right-[-20%] h-[520px] w-[min(90vw,640px)] rounded-[40%] opacity-30 blur-3xl"
        style={{
          background:
            "radial-gradient(ellipse at center, oklch(0.42 0.11 168 / 45%), transparent 68%)",
        }}
        aria-hidden="true"
      />

      <div className="relative container mx-auto px-4 pt-16 pb-20 md:pt-24 md:pb-28">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-16">
          <div className="space-y-8">
            <div className="flex flex-wrap items-center gap-3">
              <div className="accent-rule" aria-hidden="true" />
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-background/70 px-3 py-1.5 text-sm shadow-sm backdrop-blur-md animate-in fade-in slide-in-from-bottom-3 duration-700">
                <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
                <span className="text-muted-foreground">
                  Ledger-grade clarity for growing teams
                </span>
              </div>
            </div>

            <h1 className="font-display max-w-xl text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl md:text-[3.25rem] animate-in fade-in slide-in-from-bottom-4 duration-700 stagger-1">
              Track every dollar.
              <span className="mt-2 block text-gradient-brand">
                Own your numbers.
              </span>
            </h1>

            <p className="max-w-lg text-lg leading-relaxed text-muted-foreground md:text-xl animate-in fade-in slide-in-from-bottom-4 duration-700 stagger-2">
              One calm workspace for income, expenses, receipts, and
              tax-ready reports—built for owners who want clarity without the
              spreadsheet chaos.
            </p>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center animate-in fade-in slide-in-from-bottom-4 duration-700 stagger-3">
              <Button
                asChild
                size="lg"
                className="glow-primary w-full gap-2 sm:w-auto"
              >
                <Link href="/register">
                  Get started free
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="w-full border-primary/20 bg-background/50 backdrop-blur-sm sm:w-auto"
              >
                <Link href="/login">Sign in</Link>
              </Button>
            </div>

            <dl className="grid max-w-md grid-cols-3 gap-6 border-t border-border/80 pt-8 text-sm animate-in fade-in duration-1000 stagger-4">
              <div>
                <dt className="font-mono text-[0.65rem] uppercase tracking-widest text-muted-foreground">
                  Reports
                </dt>
                <dd className="mt-1 font-display text-lg font-semibold tabular-nums">
                  PDF · CSV
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[0.65rem] uppercase tracking-widest text-muted-foreground">
                  Attachments
                </dt>
                <dd className="mt-1 font-display text-lg font-semibold">
                  Inline preview
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[0.65rem] uppercase tracking-widest text-muted-foreground">
                  Search
                </dt>
                <dd className="mt-1 font-display text-lg font-semibold">
                  Full-text
                </dd>
              </div>
            </dl>
          </div>

          {/* Dashboard preview */}
          <div className="animate-in fade-in slide-in-from-bottom-6 duration-1000 stagger-4">
            <div className="relative">
              <div
                className="pointer-events-none absolute -inset-1 rounded-2xl bg-gradient-to-br from-primary/20 via-transparent to-chart-3/15 opacity-80 blur-xl"
                aria-hidden="true"
              />
              <div className="relative overflow-hidden rounded-2xl border border-primary/10 bg-card/95 shadow-2xl shadow-primary/5 backdrop-blur-sm dark:shadow-black/40">
                <div className="flex items-center gap-2 border-b border-border/80 bg-muted/30 px-4 py-3">
                  <div className="flex gap-1.5">
                    <div className="h-3 w-3 rounded-full bg-destructive/70" />
                    <div className="h-3 w-3 rounded-full bg-warning/70" />
                    <div className="h-3 w-3 rounded-full bg-primary/70" />
                  </div>
                  <span className="ml-2 font-mono text-xs text-muted-foreground">
                    biztrack / dashboard
                  </span>
                </div>
                <div className="p-6 md:p-8">
                  <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
                    <StatPreview
                      label="Revenue"
                      value="$24,580"
                      trend="+12.5%"
                      positive
                    />
                    <StatPreview
                      label="Expenses"
                      value="$8,420"
                      trend="+3.2%"
                      positive={false}
                    />
                    <StatPreview
                      label="Net Profit"
                      value="$16,160"
                      trend="+18.7%"
                      positive
                    />
                    <StatPreview
                      label="Receipts"
                      value="142"
                      trend="This month"
                      neutral
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div className="flex h-40 items-end gap-1.5 rounded-xl bg-gradient-to-t from-primary/5 to-muted/40 px-3 pb-3 md:col-span-2">
                      {[40, 65, 45, 80, 55, 90, 70, 85, 60, 95, 75, 88].map(
                        (h, i) => (
                          <div
                            key={i}
                            className="flex flex-1 flex-col items-center gap-1"
                          >
                            <div
                              className="w-full rounded-sm bg-gradient-to-t from-primary to-primary/70"
                              style={{ height: `${h}%` }}
                            />
                          </div>
                        )
                      )}
                    </div>
                    <div className="flex h-40 items-center justify-center rounded-xl bg-muted/40">
                      <div className="relative h-28 w-28">
                        <svg
                          viewBox="0 0 100 100"
                          className="h-full w-full -rotate-90"
                        >
                          <circle
                            cx="50"
                            cy="50"
                            r="40"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="12"
                            className="text-muted/50"
                          />
                          <circle
                            cx="50"
                            cy="50"
                            r="40"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="12"
                            strokeDasharray="180 251"
                            strokeLinecap="round"
                            className="text-primary"
                          />
                          <circle
                            cx="50"
                            cy="50"
                            r="40"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="12"
                            strokeDasharray="60 251"
                            strokeDashoffset="-180"
                            strokeLinecap="round"
                            className="text-chart-3"
                          />
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function StatPreview({
  label,
  value,
  trend,
  positive,
  neutral,
}: {
  label: string;
  value: string;
  trend: string;
  positive?: boolean;
  neutral?: boolean;
}) {
  return (
    <div className="space-y-1 rounded-xl border border-border/80 bg-background/80 p-3 shadow-sm backdrop-blur-sm md:p-4">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="font-mono text-lg font-bold tracking-tight md:text-xl">
        {value}
      </p>
      <p
        className={`text-xs font-medium ${
          neutral
            ? "text-muted-foreground"
            : positive
              ? "text-primary"
              : "text-destructive"
        }`}
      >
        {trend}
      </p>
    </div>
  );
}

function FeaturesSection() {
  const features = [
    {
      icon: Receipt,
      title: "Transaction Tracking",
      description:
        "Log income and expenses in seconds with categories, tags, and tax status. Never lose track of a dollar.",
      span: "md:col-span-2 md:row-span-1",
    },
    {
      icon: Upload,
      title: "Receipt & Invoice Attach",
      description:
        "Drag-and-drop receipts, invoices, and bank statements. Preview them inline without downloading.",
      span: "",
    },
    {
      icon: BarChart3,
      title: "Real-time Dashboards",
      description:
        "See net profit, expense breakdowns, and monthly trends at a glance. Know your numbers instantly.",
      span: "",
    },
    {
      icon: FileText,
      title: "Tax-ready Reports",
      description:
        "Export CSV, PDF, or Excel reports filtered by date, category, or tax year. Hand them straight to your accountant.",
      span: "",
    },
    {
      icon: Search,
      title: "Powerful Search & Filters",
      description:
        "Full-text search across all transactions. Filter by date, category, amount, tags, or type.",
      span: "md:col-span-2",
    },
    {
      icon: Shield,
      title: "Secure & Private",
      description:
        "Your data is encrypted and never shared. GDPR-compliant with full account deletion support.",
      span: "",
    },
  ];

  return (
    <section className="relative py-20 md:py-28">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      <div className="container mx-auto px-4">
        <div className="mb-14 max-w-2xl space-y-4">
          <Badge
            variant="secondary"
            className="text-xs uppercase tracking-widest"
          >
            Features
          </Badge>
          <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl md:leading-tight">
            Everything you need to stay on top—without the noise.
          </h2>
          <p className="text-lg leading-relaxed text-muted-foreground">
            Stop juggling spreadsheets, email attachments, and paper receipts.
            BizTrack puts it all in one place.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {features.map((feature) => (
            <div
              key={feature.title}
              className={`card-spotlight group border bg-card p-6 ${feature.span}`}
            >
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
                <feature.icon className="h-5 w-5" />
              </div>
              <h3 className="font-display text-lg font-semibold">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorksSection() {
  const steps = [
    {
      number: "01",
      title: "Sign up in seconds",
      description:
        "Create your free account and set up your business profile with currency, tax year, and categories.",
      icon: Zap,
    },
    {
      number: "02",
      title: "Log transactions",
      description:
        "Add income or expenses with a quick form. Attach receipts, assign categories, and tag for easy filtering.",
      icon: Receipt,
    },
    {
      number: "03",
      title: "View your dashboard",
      description:
        "Watch your financial health in real-time with charts, summaries, and trend indicators.",
      icon: TrendingUp,
    },
    {
      number: "04",
      title: "Export for taxes",
      description:
        "Generate tax-ready reports in PDF, CSV, or Excel. Bundle everything your accountant needs in one click.",
      icon: FileText,
    },
  ];

  return (
    <section className="relative overflow-hidden border-y bg-muted/25 py-20 md:py-28">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.4]"
        style={{
          backgroundImage: `radial-gradient(oklch(0.4 0.11 168 / 6%) 1px, transparent 1px)`,
          backgroundSize: "24px 24px",
        }}
        aria-hidden="true"
      />
      <div className="relative container mx-auto px-4">
        <div className="mb-14 text-center">
          <Badge
            variant="secondary"
            className="text-xs uppercase tracking-widest"
          >
            How it works
          </Badge>
          <h2 className="font-display mt-4 text-3xl font-semibold tracking-tight md:text-4xl">
            From receipt to report in minutes
          </h2>
        </div>

        <div className="relative mx-auto grid max-w-5xl grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          <div
            className="pointer-events-none absolute left-0 right-0 top-10 hidden h-0.5 bg-gradient-to-r from-primary/20 via-primary/40 to-primary/20 lg:block"
            aria-hidden="true"
          />
          {steps.map((step, i) => (
            <div
              key={step.number}
              className="relative flex flex-col items-center text-center"
            >
              <div className="relative z-[1] mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-primary/25 bg-background shadow-sm ring-4 ring-background">
                <step.icon className="h-7 w-7 text-primary" />
              </div>
              <span className="font-mono text-xs font-semibold tracking-widest text-primary">
                STEP {step.number}
              </span>
              <h3 className="font-display mt-2 text-lg font-semibold">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {step.description}
              </p>
              {i < steps.length - 1 ? (
                <div
                  className="mx-auto mt-6 h-8 w-px bg-gradient-to-b from-primary/30 to-transparent lg:hidden"
                  aria-hidden="true"
                />
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CtaSection() {
  return (
    <section className="py-20 md:py-28">
      <div className="container mx-auto px-4">
        <div className="relative mx-auto max-w-3xl overflow-hidden rounded-3xl border border-primary/15 bg-card shadow-xl shadow-primary/5">
          <div
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-40 blur-3xl"
            style={{
              background:
                "radial-gradient(circle, oklch(0.42 0.11 168 / 50%), transparent 70%)",
            }}
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full opacity-30 blur-3xl"
            style={{
              background:
                "radial-gradient(circle, oklch(0.65 0.12 75 / 35%), transparent 70%)",
            }}
            aria-hidden="true"
          />

          <div className="relative space-y-6 p-8 text-center md:p-12">
            <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/25">
              <Landmark className="h-7 w-7" />
            </div>
            <h2 className="font-display text-2xl font-semibold tracking-tight md:text-3xl">
              Ready to take control of your finances?
            </h2>
            <p className="mx-auto max-w-md leading-relaxed text-muted-foreground">
              Join owners who use BizTrack to stay organized, save time at tax
              season, and always know where their money is going.
            </p>
            <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
              <Button asChild size="lg" className="glow-primary gap-2">
                <Link href="/register">
                  Start tracking now
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="ghost"
                size="lg"
                className="text-muted-foreground"
              >
                <Link href="/login">Already have an account?</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div className="flex-1">
      <HeroSection />
      <FeaturesSection />
      <HowItWorksSection />
      <CtaSection />
    </div>
  );
}
